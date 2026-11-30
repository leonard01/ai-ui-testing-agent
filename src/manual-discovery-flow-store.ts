import { createHash, randomUUID } from "node:crypto";
import { lstat, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { z } from "zod";
import { canonicalDiscoveryPageURL, DiscoveryElementStoreError, savedDiscoveryElementSchema, type createDiscoveryElementStore, type SavedDiscoveryElement } from "./discovery-element-store.js";
import { replaceDiscoveryJSON } from "./discovery-local-json.js";

const maxFlows = 100;
const maxSteps = 50;
const maxStoreBytes = 3 * 1024 * 1024;
const uuid = z.string().uuid();
const name = z.string().min(1).max(120).refine(value => value === value.trim() && !/[\u0000-\u001f\u007f]/u.test(value));
const revision = z.number().int().nonnegative().safe();
const stepIdentity = z.object({ id: uuid, elementId: uuid });
const step = z.discriminatedUnion("action", [
  stepIdentity.extend({ action: z.literal("fill"), value: z.string().max(500).refine(value => !!value.trim()) }).strict(),
  stepIdentity.extend({ action: z.enum(["click", "clear", "check", "uncheck"]) }).strict(),
]);
const steps = z.array(step).min(1).max(maxSteps).refine(items => new Set(items.map(item => item.id)).size === items.length);
const flow = z.object({ id: uuid, name, steps }).strict();
const collection = z.object({
  schemaVersion: z.literal(1), url: z.string(), revision: revision.min(1), flows: z.array(flow).max(maxFlows),
}).strict().refine(({ flows }) => new Set(flows.map(item => item.id)).size === flows.length &&
  new Set(flows.map(item => item.name.toLowerCase())).size === flows.length);
const recallInput = z.object({ url: z.string() }).strict();
const writeInput = recallInput.extend({ expectedRevision: revision });
const saveInput = writeInput.extend({ id: uuid.optional(), name: z.string().trim().pipe(name), steps });
const removeInput = writeInput.extend({ id: uuid, confirmed: z.literal(true) });
const verifyInput = writeInput.extend({ id: uuid, expectedElementRevision: revision });
type Collection = z.infer<typeof collection>;
type Flow = z.infer<typeof flow>;
type Action = z.infer<typeof step>["action"];
type ActionOption = { id: Action; label: string; needsValue: boolean };
const click: ActionOption[] = [{ id: "click", label: "Click", needsValue: false }];
const textEntry: ActionOption[] = [
  { id: "fill", label: "Enter text", needsValue: true }, { id: "clear", label: "Clear text", needsValue: false },
];
const checkbox: ActionOption[] = [
  { id: "check", label: "Check", needsValue: false }, { id: "uncheck", label: "Uncheck", needsValue: false },
];

function actionsFor(element: SavedDiscoveryElement): ActionOption[] {
  // Scan-time state is historical. An earlier authored step can enable or
  // unlock a control. The restricted runner still checks live eligibility
  // immediately before each action; never bypass the text-entry type guard.
  if (element.type === "button" || element.type === "link") return click;
  if (element.type === "checkbox") return checkbox;
  if (element.type === "textbox" && element.flowTextEntry) return textEntry;
  return [];
}

function availabilityNote(element: SavedDiscoveryElement) {
  if (!actionsFor(element).length) return element.type === "textbox"
    ? "Supported non-sensitive text entry not established"
    : "Interaction not supported yet";
  if (element.disabled) return "Disabled when scanned; must be enabled during execution";
  if (element.readOnly && element.type === "textbox") return "Read-only when scanned; must be editable during execution";
  if (!element.visible) return "Hidden when scanned; must be visible during execution";
  return undefined;
}

export const resolvedManualFlowSchema = z.object({
  url: z.string().refine(url => canonicalDiscoveryPageURL(url) === url),
  flowId: uuid, title: name, flowRevision: revision.min(1), elementRevision: revision.min(1),
  steps: z.array(z.object({
    step, element: savedDiscoveryElementSchema, actionLabel: z.string(),
  }).strict().refine(({ step, element, actionLabel }) => step.elementId === element.id &&
    actionsFor(element).some(action => action.id === step.action && action.label === actionLabel))).min(1).max(maxSteps),
}).strict().refine(({ steps: items }) => new Set(items.map(item => item.step.id)).size === items.length);
export type ResolvedManualFlow = z.infer<typeof resolvedManualFlowSchema>;

function resolveSteps(items: z.infer<typeof steps>, elements: SavedDiscoveryElement[]) {
  const byId = new Map(elements.map(element => [element.id, element]));
  return items.map(item => {
    const element = byId.get(item.elementId);
    if (!element) throw new DiscoveryElementStoreError(409, "A step refers to an element that is no longer saved for this page.");
    const action = actionsFor(element).find(action => action.id === item.action);
    if (!action) throw new DiscoveryElementStoreError(400, "A step uses an interaction that is unavailable for its saved element.");
    return { step: item, element, actionLabel: action.label };
  });
}

function pageURL(address: string): string {
  const url = canonicalDiscoveryPageURL(address);
  if (!url) throw new DiscoveryElementStoreError(400, "Use an HTTP or HTTPS flow page URL without sign-in information, a query, or a fragment.");
  return url;
}

export function createManualDiscoveryFlowStore(root: string, elements: ReturnType<typeof createDiscoveryElementStore>) {
  const directory = join(resolve(root), "discovery-manual-flows");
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
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return { schemaVersion: 1, url, revision: 0, flows: [] };
      throw new DiscoveryElementStoreError(500, "Saved flows could not be read. The stored file was left in place.");
    }
  }

  async function update(url: string, expectedRevision: number, change: (flows: Flow[]) => Promise<Flow[]>) {
    return elements.withPageWrite(url, async () => {
      const current = await read(url);
      if (current.revision !== expectedRevision)
        throw new DiscoveryElementStoreError(409, "Saved flows changed. Load saved flows before trying again.");
      const flows = await change(current.flows);
      if (flows.length > maxFlows) throw new DiscoveryElementStoreError(409, "This page has reached the saved flow limit.");
      try {
        const next = collection.parse({ ...current, revision: current.revision + 1, flows });
        const json = JSON.stringify(next, null, 2) + "\n";
        if (Buffer.byteLength(json) > maxStoreBytes) throw new DiscoveryElementStoreError(409, "This page has reached the saved flow storage limit.");
        await replaceDiscoveryJSON(fileFor(url), json);
        return next;
      } catch (error) {
        if (error instanceof DiscoveryElementStoreError) throw error;
        throw new DiscoveryElementStoreError(500, "Could not save changes to the flows. Load saved flows before trying again.");
      }
    });
  }

  return {
    async recall(input: unknown) {
      const { url: address } = recallInput.safeParse(input).data ?? { url: "" };
      const url = pageURL(address);
      return elements.withPageWrite(url, async () => {
        const [saved, available] = await Promise.all([read(url), elements.recall({ url })]);
        return { ...saved, elementRevision: available.revision, elements: available.elements.map(element => ({
          id: element.id, name: element.name, type: element.type, actions: actionsFor(element),
          availabilityNote: availabilityNote(element),
        })) };
      });
    },

    async save(input: unknown) {
      const parsed = saveInput.safeParse(input);
      if (!parsed.success)
        throw new DiscoveryElementStoreError(400, "Give the flow a name and 1 to 50 complete steps. Enter text requires a nonblank value of up to 500 characters.");
      const { url: address, expectedRevision, id, name, steps } = parsed.data;
      const url = pageURL(address);
      return update(url, expectedRevision, async flows => {
        if (id && !flows.some(item => item.id === id)) throw new DiscoveryElementStoreError(409, "This flow is no longer saved for the page.");
        if (flows.some(item => item.id !== id && item.name.toLowerCase() === name.toLowerCase()))
          throw new DiscoveryElementStoreError(409, "A flow already has that name on this page.");
        const available = await elements.recall({ url });
        resolveSteps(steps, available.elements);
        const next = { id: id ?? randomUUID(), name, steps };
        return id ? flows.map(item => item.id === id ? next : item) : [...flows, next];
      });
    },

    async prepareVerification(input: unknown) {
      const parsed = verifyInput.safeParse(input);
      if (!parsed.success) throw new DiscoveryElementStoreError(400, "Select a saved flow and load its saved elements before verifying.");
      const { url: address, id, expectedRevision, expectedElementRevision } = parsed.data;
      const url = pageURL(address);
      return elements.withPageWrite(url, async () => {
        const [saved, available] = await Promise.all([read(url), elements.recall({ url })]);
        if (saved.revision !== expectedRevision || available.revision !== expectedElementRevision)
          throw new DiscoveryElementStoreError(409, "Saved flows or elements changed. Load saved flows before verifying again.");
        const flow = saved.flows.find(item => item.id === id);
        if (!flow) throw new DiscoveryElementStoreError(409, "This flow is no longer saved for the page.");
        return { url, flowId: id, title: flow.name, flowRevision: saved.revision, elementRevision: available.revision,
          steps: resolveSteps(flow.steps, available.elements) };
      });
    },

    async remove(input: unknown) {
      const parsed = removeInput.safeParse(input);
      if (!parsed.success) throw new DiscoveryElementStoreError(400, "Confirm deletion of a saved flow.");
      const { url: address, id, expectedRevision } = parsed.data;
      const url = pageURL(address);
      return update(url, expectedRevision, async flows => {
        if (!flows.some(item => item.id === id)) throw new DiscoveryElementStoreError(409, "This flow is no longer saved for the page.");
        return flows.filter(item => item.id !== id);
      });
    },

    async dependents(url: string, elementId: string) {
      const saved = await read(url);
      return saved.flows.filter(item => item.steps.some(item => item.elementId === elementId)).map(item => item.name);
    },
  };
}
