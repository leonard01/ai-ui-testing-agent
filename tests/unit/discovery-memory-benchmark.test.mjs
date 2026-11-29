import {test} from "node:test";
import assert from "node:assert/strict";
import {discoveryBenchmarkCases,scoreDiscoveryDraft} from "../../scripts/discovery-benchmark-cases.mjs";
import {pairedSchedule,summarizeComparison,conditions} from "../../scripts/discovery-memory-benchmark.mjs";
const base="http://127.0.0.1:3001";
function draft(c){
 return {steps:[{action:{kind:"navigate",url:base+c.entry}},...c.expected.map(e=>({action:{kind:e.kind,target:{by:"intent",value:e.name},...(e.kind.startsWith("assert-")?{provenance:"requirements"}:{}),...("value" in e?{value:e.value}:{})}}))]};
}
test("the discovery benchmark scores exact ordered action fidelity, rejects extra actions and wrong expectations",()=>{
 for(const c of discoveryBenchmarkCases){
  const d=draft(c);
  assert.equal(scoreDiscoveryDraft(d,c,base+c.entry).passed,true);
  const extra={steps:[...d.steps,{action:{kind:"click",target:{by:"intent",value:"Unrequested"}}}]};
  assert.equal(scoreDiscoveryDraft(extra,c,base+c.entry).passed,false);
  const wrong=draft(c);wrong.steps.at(-1).action.target.value="Unrelated";
  assert.equal(scoreDiscoveryDraft(wrong,c,base+c.entry).passed,false);
  const incorrectPage=draft(c);incorrectPage.steps[0].action.url=base+"/other";
  assert.equal(scoreDiscoveryDraft(incorrectPage,c,base+c.entry).passed,false);
 }
 const c=discoveryBenchmarkCases.find(c=>c.id==="DM05"),wrong=draft(c);
 wrong.steps.find(s=>s.action.kind==="select-option").action.value="games";
 assert.equal(scoreDiscoveryDraft(wrong,c,base+c.entry).passed,false);
});
test("matched schedule balances condition order and summaries exclude incomplete triplets",()=>{
 const schedule=pairedSchedule();
 assert.equal(schedule.length,18);
 for(const condition of conditions){
  assert.equal(schedule.filter(r=>r.condition===condition).length,6);
  assert.equal(schedule.filter((r,i)=>i%3===0&&r.condition===condition).length,2);
 }
 const rows=schedule.map(r=>({...r,outcome:"GEN-VALID",schemaAccepted:true,totalTokens:100}));
 rows.find(r=>r.caseId==="DM01"&&r.condition==="off").outcome="GEN-FIDELITY-FAIL";
 rows.find(r=>r.caseId==="DM02"&&r.condition==="populated").outcome="NOT-ATTEMPTED";
 const summary=summarizeComparison(rows);
 assert.equal(summary.matchedTriplets,5);
 assert.equal(summary.populatedMinusOffPasses,1);
 assert.equal(summary.byCondition.populated.assessed,5);
 assert.equal(summary.byCondition.off.passed,5);
});
