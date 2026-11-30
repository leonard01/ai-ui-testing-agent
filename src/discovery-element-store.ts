import { createHash, randomUUID } from "node:crypto";
import { lstat, mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { z } from "zod";
import { discoveryElementActions, discoveryLimits, type scanPageElements } from "./application-discovery.js";

const maxStoredElements = 2000;
const maxStoreBytes = 3 * 1024 * 1024;
const scanLifetime = 15 * 60_000;
const maxScans = 20;
const urlError = "Use an HTTP or HTTPS page URL without sign-in information, a query, or a fragment to save or recall elements.";
const uuid = z.string().uuid();
const revision = z.number().int().nonnegative().safe();
const name = z.string().min(1).max(120).refine(value => value === value.trim() && !/[\u0000-\u001f\u007f]/u.test(value));
const types = Object.keys(discoveryElementActions) as [keyof typeof discoveryElementActions, ...(keyof typeof discoveryElementActions)[]];
const savedElement = z.object({
  id: uuid, name, type: z.enum(types), visible: z.boolean(), disabled: z.boolean(), readOnly: z.boolean(),
  locator: z.object({ strategy: z.literal("css"), matches: z.literal(1), selector: z.string().max(1024)
    .regex(/^html(?: > (?:[a-z][a-z0-9-]*:nth-of-type|:nth-child)\([1-9][0-9]*\))+$/) }).strict(),
  actions: z.array(z.string()).min(1).max(2), observedAt: z.string().datetime(),
}).strict().refine(element => {
  const actions = discoveryElementActions[element.type];
  return actions.length === element.actions.length && actions.every((action, index) => action === element.actions[index]);
});
const collection = z.object({ schemaVersion: z.literal(1), url: z.string(), revision: revision.min(1),
  elements: z.array(savedElement).min(1).max(maxStoredElements) }).strict().refine(saved =>
  new Set(saved.elements.map(element => element.id)).size === saved.elements.length &&
  new Set(saved.elements.map(element => element.locator.selector)).size === saved.elements.length);
type Collection = z.infer<typeof collection>;
type ScanReport = Awaited<ReturnType<typeof scanPageElements>>;
const recallInput = z.object({ url: z.string() }).strict();
const saveInput = recallInput.extend({ scanId: uuid, expectedRevision: revision, confirmNew: z.boolean().optional(),
  selected: z.array(z.object({ id: uuid, name: z.string().trim().pipe(name) }).strict()).min(1).max(discoveryLimits.controls) });
const writes = new Set<string>();

export class DiscoveryElementStoreError extends Error {
  constructor(public readonly status: 400 | 409 | 500, message: string) { super(message); }
}

export function canonicalDiscoveryPageURL(input: string): string | undefined {
  const value = input.trim();
  const authority = /^https?:\/\/([^/?#]+)/i.exec(value)?.[1];
  if (!authority || authority.includes("@") || /[?#\\\s\u0000-\u001f\u007f]/u.test(value) || value.length > discoveryLimits.urlChars) return undefined;
  try {
    const url = new URL(value);
    if (url.href.length <= discoveryLimits.urlChars) return url.href;
  } catch { /* Unsupported input. */ }
}

export function createDiscoveryElementStore(root: string) {
  const directory = join(resolve(root), "discovery-elements");
  const scans = new Map<string, { url: string; expiresAt: number; report: ScanReport }>();
  const fileFor = (url: string) => join(directory, createHash("sha256").update(url).digest("hex") + ".json");

  async function read(url: string): Promise<Collection> {
    const file = fileFor(url);
    try {
      const info = await lstat(file);
      if (!info.isFile() || info.size > maxStoreBytes) throw Error();
      const saved = collection.parse(JSON.parse(await readFile(file, "utf8")));
      if (saved.url !== url) throw Error();
      return saved;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return { schemaVersion: 1, url, revision: 0, elements: [] };
      throw new DiscoveryElementStoreError(500, "Saved elements could not be read. The stored file was left in place.");
    }
  }

  return {
    registerScan(input: string, report: ScanReport) {
      const url = canonicalDiscoveryPageURL(input);
      if (report.status !== "observed" && report.status !== "partial") return {};
      if (!url) return { saveUnavailable: urlError };
      if (!report.requestedPageMatched) return { saveUnavailable: "The page redirected. Scan its final address to save elements for that page." };
      if (!report.elements.length) return {};
      const now = Date.now();
      for (const [id, scan] of scans) if (scan.expiresAt <= now) scans.delete(id);
      if (scans.size >= maxScans) scans.delete(scans.keys().next().value!);
      const scanId = randomUUID();
      scans.set(scanId, { url, report, expiresAt: now + scanLifetime });
      return { scanId, url };
    },

    async recall(input: unknown) {
      const parsed = recallInput.safeParse(input);
      const url = parsed.success ? canonicalDiscoveryPageURL(parsed.data.url) : undefined;
      if (!url) throw new DiscoveryElementStoreError(400, urlError);
      return read(url);
    },

    async save(input: unknown) {
      const parsed = saveInput.safeParse(input);
      if (!parsed.success) throw new DiscoveryElementStoreError(400, "Select scanned elements and give each a valid name.");
      const { url: address, scanId, expectedRevision, selected, confirmNew } = parsed.data;
      const url = canonicalDiscoveryPageURL(address);
      if (!url) throw new DiscoveryElementStoreError(400, urlError);
      const scan = scans.get(scanId);
      if (!scan || scan.url !== url || scan.expiresAt <= Date.now())
        throw new DiscoveryElementStoreError(409, "Scan this page again before saving elements.");

      const selectedById = new Map(selected.map(item => [item.id, item.name]));
      const additions = scan.report.elements.filter(element => selectedById.has(element.id)).map(element =>
        ({ ...element, name: selectedById.get(element.id)!, observedAt: scan.report.observedAt }));
      if (selectedById.size !== selected.length || additions.length !== selected.length)
        throw new DiscoveryElementStoreError(400, "Some selected elements do not belong to this scan.");

      const file = fileFor(url);
      if (writes.has(file)) throw new DiscoveryElementStoreError(409, "Another save is in progress. Recall saved elements before trying again.");
      writes.add(file);
      const temporary = `${file}.${randomUUID()}.tmp`;
      try {
        const current = await read(url);
        if (current.revision !== expectedRevision)
          throw new DiscoveryElementStoreError(409, "Saved elements changed. Recall them before trying again.");
        const positions = new Set(current.elements.map(element => element.locator.selector));
        if (additions.some(element => positions.has(element.locator.selector)))
          throw new DiscoveryElementStoreError(409, "A selected position overlaps a saved element. Review the saved list and select only new elements.");
        if (current.elements.length && !confirmNew)
          throw new DiscoveryElementStoreError(409, "Review the selected controls and confirm each is new before saving.");
        if (current.elements.length + additions.length > maxStoredElements)
          throw new DiscoveryElementStoreError(409, "This page has reached the saved element limit.");

        const next = collection.parse({ ...current, revision: current.revision + 1, elements: [...current.elements, ...additions] });
        const json = JSON.stringify(next, null, 2) + "\n";
        if (Buffer.byteLength(json) > maxStoreBytes) throw new DiscoveryElementStoreError(409, "This page has reached the saved element storage limit.");
        await mkdir(directory, { recursive: true, mode: 0o700 });
        await writeFile(temporary, json, { flag: "wx", mode: 0o600 });
        await rename(temporary, file);
        scans.delete(scanId);
        return next;
      } catch (error) {
        if (error instanceof DiscoveryElementStoreError) throw error;
        throw new DiscoveryElementStoreError(500, "Could not save elements. Recall the saved list before trying again.");
      } finally {
        await unlink(temporary).catch(() => {});
        writes.delete(file);
      }
    },
  };
}
