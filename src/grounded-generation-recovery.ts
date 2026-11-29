import type { PageSnapshot } from "./inspect.js";

/** Narrow draft-only recovery of explicit, independently grounded tester intent.
 * Never invent a target or drop a scope/ordinal. Review remains mandatory.
 */
export function recoverGroundedGeneration(value: unknown, requirements: string, snapshot: PageSnapshot): {value: unknown; repairs: string[]} {
  const record = (v: unknown): v is Record<string, unknown> =>
    !!v && typeof v === "object" && !Array.isArray(v);
  if (!record(value) || !Array.isArray(value.steps)) return {value, repairs: []};
  const repairs: string[] = [];
  // Only the standalone imperative is supported; explicit link-role constraints,
  // complex clauses and duplicate controls are not eligible for conversion.
  const clauses = requirements.split(/\r?\n|(?<=[.!?])\s+(?=[A-Z])/).map(s=>s.trim());
  const steps = value.steps.map((step: unknown, index: number) => {
    if (!record(step) || !record(step.action)) return step;
    const action = step.action;
    const target = action.target;
    if (action.kind !== "click" || !record(target) ||
        target.by !== "role" || target.role !== "link" ||
        typeof target.name !== "string" || !target.name.trim() ||
        Object.keys(target).some(k=>!["by","role","name"].includes(k))) return step;
    const name = target.name;
    if (!clauses.some(clause => clause === "Click " + name + "." || clause === "Click " + name)) return step;
    const matches = snapshot.controls.filter(c=>c.name===name || c.visibleText===name);
    if (matches.length !== 1 || matches[0].kind !== "link" || matches[0].visibleText !== name ||
        matches[0].hidden || matches[0].disabled || snapshot.sampleText.includes(name)) return step;
    repairs.push("grounded-link-text:steps["+index+"].action.target");
    return {...step, action:{...action,target:{by:"text",value:name}}};
  });
  // A narrowly defined one-assertion request explicitly supplies both the
  // target text and substring. Do not infer an expected value from the DOM.
  // Reject compound or dynamic requests rather than changing their meaning.
  const match = /^Verify ([^.\n\r]+) contains the text ([^.\n\r]+)\.?$/.exec(requirements.trim());
  if (match && steps.length === 2 && record(steps[0]) && record(steps[0].action) &&
      steps[0].action.kind==="navigate" && record(steps[1]) && record(steps[1].action)) {
    const [,subject,expected] = match;
    const step=steps[1];
    const action=step.action;
    if (!record(action)) return {value:repairs.length?{...value,steps}:value,repairs};
    const target=action.target;
    if (subject!==expected && subject.includes(expected) && snapshot.sampleText.includes(subject) &&
        action.kind==="assert-text" && action.expected===subject &&
        (action.match===undefined || action.match==="exact") && !Object.hasOwn(action,"scope") &&
        record(target) && ((target.by==="role" && target.role==="status" &&
          Object.keys(target).every(k=>["by","role"].includes(k))) ||
          (target.by==="text" && target.value===subject && Object.keys(target).length===2))) {
      repairs.push("explicit-contains-comparison:steps[1].action");
      steps[1]={...step,action:{...action,target:{by:"text",value:subject},expected,match:"contains"}};
    }
  }
  return {value:repairs.length?{...value,steps}:value,repairs};
}
