import {test} from "node:test";
import assert from "node:assert/strict";
import {randomExternalGenerationCases} from "../../scripts/random-external-generation-cases.mjs";
import {externalGenerationCases,externalVariantGenerationCases} from "../../scripts/external-generation-sites.mjs";
import {checkCapabilityDraft} from "../../scripts/capability-generation-cases.mjs";
const bases=[...externalGenerationCases,...externalVariantGenerationCases];
test("same seed reproduces cases, different seed varies cases, each full cycle covers all sites",()=>{
 const a=randomExternalGenerationCases(42,16);
 assert.deepEqual(a,randomExternalGenerationCases(42,16));
 assert.notDeepEqual(a,randomExternalGenerationCases(43,16));
 assert.equal(new Set(a.map(c=>c.id)).size,16);
 for(let start=0;start<16;start+=8)assert.deepEqual(a.slice(start,start+8).map(c=>c.siteCaseId).sort(),bases.map(c=>c.id).sort());
 for(const c of a){
  assert.equal(c.mode,"review");assert.equal(c.url,bases.find(b=>b.id===c.siteCaseId).url);
  assert.ok(c.instructions&&c.expected.length>=2);
 }
});
test("seed and count are validated",()=>{
 for(const [seed,count] of [[-1,8],[42,0],[42,33],[1.5,8]])assert.throws(()=>randomExternalGenerationCases(seed,count));
});
test("randomized ordinal oracle rejects incorrect selection and count",()=>{
 const c=randomExternalGenerationCases(42,16).find(c=>c.family==="ordinal-and-count");
 const actions=c.expected.map(e=>({kind:e.kind,target:{by:"role",role:"button",name:e.targetName,...(e.nth===undefined?{}:{nth:e.nth})},...(e.expected===undefined?{}:{expected:e.expected})}));
 const check=arr=>checkCapabilityDraft({steps:arr.map(action=>({action}))},c.expected,c.url).passed;
 assert.equal(check(actions),true);
 const wrong=structuredClone(actions);const deleteAction=wrong.find(a=>a.kind==="click"&&a.target.name==="Delete");deleteAction.target.nth=99;
 assert.equal(check(wrong),false);
 const badCount=structuredClone(actions);badCount.find(a=>a.kind==="assert-count").expected=99;
 assert.equal(check(badCount),false);
});
test("randomized input expectations remain tied to instructions and credential guard placeholders",()=>{
 for(const c of randomExternalGenerationCases(19,32)){
  for(const e of c.expected.filter(e=>e.kind==="fill")){
   if(e.value.startsWith("REPLACE_WITH_"))assert.ok(["W02","W07"].includes(c.siteCaseId));
   else assert.ok(c.instructions.includes(e.value));
  }
  if(c.siteCaseId==="W02"||c.siteCaseId==="W07")assert.deepEqual(c.expected.filter(e=>e.kind==="fill").map(e=>e.value),["REPLACE_WITH_YOUR_USERNAME","REPLACE_WITH_YOUR_PASSWORD"]);
 }
});
