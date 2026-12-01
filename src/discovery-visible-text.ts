import { setTimeout as delay } from "node:timers/promises";
import type { Page } from "playwright";
import { sensitiveFlowAutocomplete } from "./discovery-flow-control-policy.js";

type Capture = { lines: string[]; truncated: boolean };
export type DiscoveryTextObservation = {
  entries: { text: string; count: number; newCount: number }[];
  truncated: boolean;
  expectation?: { text: string; before: number; after: number; mode?: "visible" };
};

export async function captureVisibleFlowText(page: Page): Promise<Capture> {
  return page.evaluate((sensitiveAutocomplete) => {
    const excluded = "script,style,noscript,template,input,textarea,select,[role=textbox],[contenteditable]:not([contenteditable=false]),[hidden],[aria-hidden=true]";
    const sensitive = new RegExp(sensitiveAutocomplete);
    const protectedForms = new Set(Array.from(document.forms).filter(form => Array.from(form.elements).some(item =>
      (item instanceof HTMLInputElement && item.type === "password") ||
      (item.getAttribute("autocomplete") ?? "").toLowerCase().split(/\s+/).some(token => sensitive.test(token)))));
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const textContainer = "button,a,label,output,[role=status],[role=alert],li,td,th,[role=listitem]";
    const lines: string[] = [];
    const styles = new Map<Element, CSSStyleDeclaration>();
    const style = (element: Element) => {
      const existing = styles.get(element);
      if (existing) return existing;
      const observed = getComputedStyle(element);
      styles.set(element, observed);
      return observed;
    };
    let visited = 0, text = "", current: Element | null = null, truncated = false, blockTruncated = false;
    function flush() {
      const line = text.replace(/\s+/g, " ").trim();
      if (!blockTruncated && line && line.length <= 500) lines.push(line);
      truncated ||= blockTruncated;
      text = "";
      blockTruncated = false;
    }
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (++visited > 5000 || lines.length >= 250) { truncated = true; break; }
      const element = node.parentElement;
      const form = element?.closest("form");
      if (!element || element.closest(excluded) || form && protectedForms.has(form as HTMLFormElement) ||
          style(element).visibility !== "visible") continue;
      const range = document.createRange();
      range.selectNode(node);
      if (!Array.from(range.getClientRects()).some(rect => rect.width > 0 && rect.height > 0)) continue;
      let block: Element = element;
      let transparent = false;
      let foundBlock = false;
      for (let ancestor: Element | null = element; ancestor; ancestor = ancestor.parentElement) {
        const { display, opacity } = style(ancestor);
        if (opacity === "0") { transparent = true; break; }
        if (!foundBlock && (ancestor.matches(textContainer) || !["inline", "contents"].includes(display))) {
          block = ancestor;
          foundBlock = true;
        }
      }
      if (transparent) continue;
      if (block !== current) { flush(); current = block; }
      // A longer block cannot equal an authored expectation, even when neighbouring text is added.
      const addition = node.textContent ?? "";
      if (text.length + addition.length > 8000) blockTruncated = true;
      if (!blockTruncated) text += addition;
    }
    flush();
    return { lines: lines.slice(0, 250), truncated: truncated || lines.length > 250 };
  }, sensitiveFlowAutocomplete);
}

function occurrences(lines: string[]) {
  const counts = new Map<string, number>();
  for (const text of lines) counts.set(text, (counts.get(text) ?? 0) + 1);
  return counts;
}

export async function observeFlowText(page: Page, before: Capture | undefined, timeout: number, expected?: string, mode: "new" | "visible" = "new") {
  const baseline = occurrences(before?.lines ?? []);
  const text = expected?.replace(/\s+/g, " ").trim();
  const initialCount = text === undefined ? 0 : baseline.get(text) ?? 0;
  // Observation has its own bounded window inside the run's existing timeout.
  const deadline = performance.now() + Math.min(1200, timeout);
  let capture: Capture;
  let observed: Map<string, number>;
  let actualCount: number;
  let matched = false;
  do {
    capture = await captureVisibleFlowText(page);
    observed = occurrences(capture.lines);
    actualCount = text === undefined ? 0 : observed.get(text) ?? 0;
    matched = !capture.truncated && (mode === "visible" ? actualCount > 0 : !before?.truncated && actualCount > initialCount);
    if ((mode === "new" && before?.truncated) || matched || performance.now() >= deadline) break;
    await delay(Math.min(100, Math.max(0, deadline - performance.now())));
  } while (true);
  const observation: DiscoveryTextObservation = {
    entries: Array.from(observed, ([text, count]) => ({ text, count, newCount: Math.max(0, count - (baseline.get(text) ?? 0)) })),
    truncated: !!before?.truncated || capture.truncated,
    ...(text !== undefined && { expectation: { text: expected!, before: initialCount, after: actualCount,
      ...(mode === "visible" && { mode }) } }),
  };
  return { observation, matched };
}
