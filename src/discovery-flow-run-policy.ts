import type { BrowserContext, Locator, Page } from "playwright";
import { flowTextInputTypes, sensitiveFlowAutocomplete } from "./discovery-flow-control-policy.js";
import type { SavedDiscoveryElement } from "./discovery-element-store.js";

export const flowRunMessage = {
  setup: "Could not open the saved page. Check that it is available.",
  navigation: "The flow tried to leave or reload the saved page.",
  missing: "The saved target was not found. Check it in Elements.",
  ambiguous: "The saved target matched more than one element.",
  changed: "The target has changed or cannot be used for this interaction.",
  action: "The interaction could not complete. Check that the target is available and unobstructed.",
} as const;

export class DiscoveryRunFailure extends Error {
  constructor(reason: keyof typeof flowRunMessage) { super(flowRunMessage[reason]); }
}

export async function restrictFlowPage(context: BrowserContext, page: Page, url: string, timeout: number) {
  let initialRequest = true;
  let blocked = false;
  context.on("page", unexpected => {
    blocked = true;
    void unexpected.close().catch(() => {});
  });
  page.on("framenavigated", frame => {
    if (frame === page.mainFrame() && frame.url() !== url) blocked = true;
  });
  page.on("download", () => { blocked = true; });
  await context.route("**/*", async route => {
    const request = route.request();
    if (!request.isNavigationRequest() && request.resourceType() !== "document") return route.fallback();
    let mainDocument = false;
    try {
      const frame = request.frame();
      if (frame.page() === page && frame.parentFrame()) return route.abort("blockedbyclient");
      mainDocument = frame === page.mainFrame();
    } catch { /* New windows may request a document before their frame exists. */ }
    if (!mainDocument || !initialRequest || request.url() !== url || request.method() !== "GET") {
      blocked = true;
      return route.abort("blockedbyclient");
    }
    initialRequest = false;
    // Playwright may route only the first hop. Inspect the first response
    // without following redirects, including redirects on the approved origin.
    const response = await route.fetch({ maxRedirects: 0, maxRetries: 0, timeout }).catch(() => undefined);
    if (!response) return route.abort("failed");
    try {
      if (response.status() >= 300 && response.status() < 400 && response.headers().location) {
        blocked = true;
        return await route.abort("blockedbyclient");
      }
      await route.fulfill({ response });
    } finally { await response.dispose(); }
  });
  return {
    blocked: () => blocked,
    async check() {
      // A browser round trip surfaces same-document history/hash changes.
      if (blocked || await page.evaluate(() => location.href) !== url || blocked)
        throw new DiscoveryRunFailure("navigation");
    },
  };
}

/** Resolve once so an action cannot switch to a replacement while waiting. */
export async function pinFlowTarget(locator: Locator, type: SavedDiscoveryElement["type"], url: string) {
  const handles = await locator.elementHandles();
  if (!handles.length) throw new DiscoveryRunFailure("missing");
  if (handles.length > 1) {
    await Promise.all(handles.map(handle => handle.dispose()));
    throw new DiscoveryRunFailure("ambiguous");
  }
  const [handle] = handles;
  try {
    const eligible = await handle.evaluate((node, { type, url, flowTextInputTypes, sensitiveFlowAutocomplete }) => {
      if (!(node instanceof HTMLElement) || !node.isConnected || node.ownerDocument !== document ||
          node.matches(":disabled") || node.closest('[aria-disabled="true"],[inert]')) return false;
      const sensitive = new RegExp(sensitiveFlowAutocomplete);
      const sensitiveAutocomplete = (element: Element) =>
        (element.getAttribute("autocomplete") ?? "").toLowerCase().split(/\s+/).some(token => sensitive.test(token));
      const control = node instanceof HTMLInputElement || node instanceof HTMLTextAreaElement || node instanceof HTMLButtonElement;
      const form = control ? node.form ?? node.closest("form") : node.closest("form");
      if (form && Array.from(form.elements).some(element =>
        (element instanceof HTMLInputElement && element.type === "password") || sensitiveAutocomplete(element))) return false;
      const role = (node.getAttribute("role") ?? "").split(/\s+/)[0];
      if (type === "textbox") {
        if (sensitiveAutocomplete(node) ||
            node.matches('[aria-readonly="true"],input[readonly],textarea[readonly]')) return false;
        if (node instanceof HTMLInputElement) return flowTextInputTypes.includes(node.type);
        return node instanceof HTMLTextAreaElement || (node.hasAttribute("contenteditable") && node.isContentEditable);
      }
      if (node instanceof HTMLInputElement) return type === "checkbox" ? node.type === "checkbox"
        : type === "button" && ["button", "submit", "reset", "image"].includes(node.type);
      if (node instanceof HTMLButtonElement) return type === "button";
      if (node instanceof HTMLSelectElement || node instanceof HTMLTextAreaElement || node.isContentEditable) return false;
      if (node.matches("a[href],area[href]")) {
        const link = node as HTMLAnchorElement | HTMLAreaElement;
        // Native links with another target are caught by the page policy even
        // when script supplies the destination. No new document may load.
        return type === (role === "button" ? "button" : "link") && link.href === url &&
          (!link.target || link.target.toLowerCase() === "_self") && !link.hasAttribute("download");
      }
      return (type === "button" && role === "button") ||
        (type === "link" && role === "link") || (type === "checkbox" && role === "checkbox");
    }, { type, url, flowTextInputTypes, sensitiveFlowAutocomplete });
    if (!eligible || !await handle.isVisible() || !await handle.isEnabled()) throw new DiscoveryRunFailure("changed");
    return handle;
  } catch (error) {
    await handle.dispose();
    throw error;
  }
}
