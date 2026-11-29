import test from "node:test";
import assert from "node:assert/strict";
import {capabilityCases,checkCapabilityDraft} from "../../scripts/capability-generation-cases.mjs";
const base="http://127.0.0.1:3200/";
const draft=(...actions)=>({steps:actions.map(action=>({action}))});
test("capability catalogue contains uniquely identified, independently specified cases",()=>{
 assert.equal(capabilityCases.length,18);
 assert.equal(new Set(capabilityCases.map(c=>c.id)).size,18);
 assert.ok(capabilityCases.every(c=>c.instructions&&c.expected.length&&c.coverage.length&&c.mode==="local"));
});
test("scope oracle detects missing or wrong scope even with correct expected text",()=>{
 const c=capabilityCases.find(c=>c.id==="C09");
 const assertion={kind:"assert-text",expected:"Project Beta: Archive"};
 const click={kind:"click",target:{by:"role",role:"button",name:"Archive",within:{role:"listitem",text:"Project Beta"}}};
 assert.ok(checkCapabilityDraft(draft(click,assertion),c.expected,base).passed);
 assert.equal(checkCapabilityDraft(draft({...click,target:{...click.target,within:{role:"listitem",text:"Project Alpha"}}},assertion),c.expected,base).passed,false);
 assert.equal(checkCapabilityDraft(draft(assertion,click),c.expected,base).passed,false);
});
test("exact comparison and ordinal expectations cannot be weakened",()=>{
 const c=capabilityCases.find(c=>c.id==="C13");
 const click={kind:"click",target:{by:"role",role:"button",name:"Duplicate action",nth:1}};
 const assertion={kind:"assert-text",expected:"Action 2",match:"exact"};
 assert.ok(checkCapabilityDraft(draft(click,assertion),c.expected,base).passed);
 assert.equal(checkCapabilityDraft(draft(click,{...assertion,match:"contains"}),c.expected,base).passed,false);
 assert.equal(checkCapabilityDraft(draft({...click,target:{...click.target,nth:0}},assertion),c.expected,base).passed,false);
});
test("URL expectations preserve origin, path, query and fragment",()=>{
 const c=capabilityCases.find(c=>c.id==="C17");
 const check=expected=>checkCapabilityDraft(draft({kind:"click"},{kind:"assert-url",expected},{kind:"assert-visible"}),c.expected,base).passed;
 assert.ok(check("/next?view=details#summary"));
 assert.ok(check(base+"next?view=details#summary"));
 assert.equal(check("https://example.com/next?view=details#summary"),false);
 assert.equal(check("/next?view=details"),false);
});
