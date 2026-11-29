import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {generationCoverage,summarizeGenerationCoverage} from "../../scripts/generation-coverage.mjs";
import {capabilityCases} from "../../scripts/capability-generation-cases.mjs";
import {extendedCapabilityCases} from "../../scripts/extended-capability-generation-cases.mjs";
const matrix=JSON.parse(readFileSync(new URL("../capabilities/matrix.json",import.meta.url),"utf8"));
const inventory=JSON.parse(readFileSync(new URL("../capabilities/web-domain.json",import.meta.url),"utf8"));
const rows=generationCoverage(),get=(dimension,id)=>rows.find(r=>r.dimension===dimension&&r.id===id);
test("generation coverage accounts for supported actions, locators, roles, modifiers, keys and entire web interaction inventory",()=>{
 const keys=rows.map(r=>r.dimension+":"+r.id);
 assert.equal(new Set(keys).size,keys.length);
 for(const [dimension,values] of [
  ["action",matrix.actions.map(a=>a.id)],["locator",matrix.locators.map(l=>l.id)],
  ["role",matrix.roles],["scope",matrix.scopeRoles],["modifier",matrix.roleModifiers],
  ["intent-policy",matrix.intentPolicies],["key",matrix.keys],["comparison",matrix.textMatches],
  ["provenance",matrix.provenance],["web-capability",inventory.capabilities.map(c=>c.id)],
  ["widget",inventory.widgets.map(w=>w.id)]
 ]) assert.deepEqual(rows.filter(r=>r.dimension===dimension).map(r=>r.id).sort(),[...values].sort(),dimension);
 const cases=new Set([...capabilityCases,...extendedCapabilityCases].map(c=>c.id));
 assert.ok(rows.every(r=>r.caseIds.every(id=>cases.has(id))));
});
test("coverage records defined generation stimulus, not generation or execution success",()=>{
 assert.ok(rows.filter(r=>r.dimension==="action").every(r=>r.caseIds.length));
 assert.ok(rows.filter(r=>r.dimension==="key").every(r=>r.caseIds.length));
 assert.ok(rows.filter(r=>r.dimension==="scope").every(r=>r.caseIds.length));
 assert.ok(rows.filter(r=>r.dimension==="comparison").every(r=>r.caseIds.length));
 assert.deepEqual(get("locator","placeholder").caseIds,["C03"]);
 assert.equal(get("locator","css").status,"human-review-only");
 assert.equal(get("provenance","human-confirmed").status,"forbidden-in-generation");
 assert.equal(get("intent-policy","strict").generationEvidence,"not-defined");
 assert.equal(get("web-capability","upload-file").status,"no-dedicated-schema-action");
 assert.equal(get("web-capability","upload-file").generationEvidence,"not-defined");
 assert.ok(rows.every(r=>["stimulus-defined","not-defined"].includes(r.generationEvidence)));
});
test("summary reconciles counts and exposes remaining model-facing gaps",()=>{
 const summary=summarizeGenerationCoverage(rows);
 assert.equal(summary.reduce((n,r)=>n+r.total,0),rows.length);
 assert.ok(summary.every(r=>r.total===r.stimulusDefined+r.notDefined));
 assert.ok(summary.find(r=>r.dimension==="locator").modelSupportedWithoutStimulus>0);
 assert.equal(summary.find(r=>r.dimension==="key").modelSupportedWithoutStimulus,0);
});
