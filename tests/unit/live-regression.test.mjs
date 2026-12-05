import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {classifyLocal,safeLocalPlan,shouldStopProvider,redact,localControlCases,classifyControl,failureDetails,responseShape,classifyGeneration,classifyExternalGeneration} from "../../scripts/live-regression.mjs";
const action=(kind,extra={})=>({action:{kind,...extra}});
const visible=value=>action("assert-visible",{target:{by:"text",value}});
const status=expected=>action("assert-text",{expected});
const state=(names,done=[])=>({names,done});
const plan={steps:[visible("Review report"),status("1 task, 1 completed"),status("0 tasks, 0 completed")]};
const states=[state([]),state(["Review report"]),state(["Review report"],["Review report"]),state([])];
test("all 32 acceptance IDs and exact F01 instructions retained",async()=>{
 const {cases}=JSON.parse(await readFile(new URL("../../scripts/live-regression-cases.json",import.meta.url),"utf8"));
 assert.equal(cases.length,32);assert.equal(new Set(cases.map(c=>c.id)).size,32);
 assert.equal(cases[0].instructions.length,213);
 assert.ok(cases.every(c=>c.acceptance));
 assert.ok(cases.filter(c=>c.id.startsWith("B")).every(c=>c.url));
});
test("runner pass alone is insufficient; state and explicit assertions checked",()=>{
 assert.equal(classifyLocal("F01",plan,{status:"passed"},states).primaryOraclePassed,true);
 assert.equal(classifyLocal("F01",plan,{status:"passed"},states).outcome,"IE");
 assert.equal(classifyLocal("F01",plan,{status:"passed"},[state([])]).outcome,"FP");
 assert.equal(classifyLocal("F01",{steps:[visible("Review report")]},{status:"passed"},states).outcome,"FP");
 assert.equal(classifyLocal("F01",plan,{status:"passed"},[]).outcome,"IE");
 assert.equal(classifyLocal("F01",plan,{status:"execution-error"},states).outcome,"EF");
});
test("local execution refuses foreign navigation and unexpected fill data",()=>{
 const base="http://127.0.0.1:3000/";
 assert.equal(safeLocalPlan({steps:[action("navigate",{url:base}),action("fill",{value:"Alpha"})]},base),true);
 assert.equal(safeLocalPlan({steps:[action("navigate",{url:"https://example.com/"})]},base),false);
 assert.equal(safeLocalPlan({steps:[action("fill",{value:"unknown"})]},base),false);
 assert.equal(safeLocalPlan({steps:[action("unknown")]},base),false);
});
test("quota/authentication stop, schema failures continue",()=>{
 for(const providerStatus of [401,403,429])assert.equal(shouldStopProvider({providerStatus}),true);
 assert.equal(shouldStopProvider({category:"schema-validation"}),false);
 assert.equal(shouldStopProvider({category:"rate-limit"}),true);
});
test("configured API key excluded from JSON evidence",()=>{
 const old=process.env.GROQ_API_KEY;
 try{process.env.GROQ_API_KEY="dummy-test-key";assert.ok(!redact({nested:["dummy-test-key"]}).includes("dummy-test-key"));}
 finally{if(old===undefined)delete process.env.GROQ_API_KEY;else process.env.GROQ_API_KEY=old;}
});

test("negative controls distinguish expected failures from wrong-action failures",()=>{
 const cases=localControlCases("http://127.0.0.1:3000/");
 assert.equal(cases.length,9);
 const c=cases.find(x=>x.id==="F02-wrong-name");
 const report={status:"execution-error",steps:[{status:"passed"},{status:"passed"},{status:"execution-error"},{status:"skipped"}]};
 assert.equal(classifyControl(c,report,[state([])]).outcome,"CONTROL-PASS");
 assert.equal(classifyControl(c,report,[state([]),state(["Alpha"]),state([])]).outcome,"CONTROL-FAIL");
 assert.equal(classifyControl(c,{...report,steps:report.steps.map(()=>({status:"passed"}))},[state([])]).outcome,"CONTROL-FAIL");
 assert.equal(classifyControl(c,report,[]).outcome,"IE");
});
test("positive controls require observed state and all steps passed",()=>{
 const c=localControlCases("http://127.0.0.1:3000/")[0];
 const report={status:"passed",steps:c.definition.steps.map(()=>({status:"passed"}))};
 assert.equal(classifyControl(c,report,[state([]),state(["Alpha"])]).outcome,"CONTROL-PASS");
 assert.equal(classifyControl(c,report,[state([])]).outcome,"CONTROL-FAIL");
});

test("failure evidence maps failing step to the original structured action",()=>{
 const definition={steps:[{id:"s1",action:{kind:"navigate"}},{id:"s2",action:{kind:"fill",target:{by:"label",value:"Task"},value:"Alpha"}}]};
 const report={steps:[{id:"s1",status:"passed"},{id:"s2",status:"execution-error",error:"timeout",locatorAlternatives:{candidates:[]}}]};
 const detail=failureDetails(definition,report);
 assert.equal(detail.stepNumber,2);assert.equal(detail.action.target.by,"label");assert.equal(detail.error,"timeout");
});
test("response shape reports misplaced step properties without copying raw payload",()=>{
 const rows=responseShape({responseDiagnostics:[{call:1,raw:JSON.stringify({steps:[{id:"s1",action:{},requirementNotes:[{id:"R1"}]}]}),providerError:"not exported"}]});
 assert.deepEqual(rows[0].stepKeys.map(({step,keys})=>({step,keys})),[{step:1,keys:["id","action","requirementNotes"]}]);
 assert.equal(rows[0].raw,undefined);assert.equal(rows[0].providerError,undefined);
});

test("external response diagnostics expose schema shapes but not arbitrary values or keys",()=>{
 const privateText="PRIVATE_EXTERNAL_TEXT";
 const rows=responseShape({responseDiagnostics:[{call:1,mode:"json",raw:JSON.stringify({steps:[{action:{kind:"click",target:{by:"role",role:"button",name:privateText},within:{role:"listitem",text:privateText},[privateText]:true}}]}),validation:"steps[0].action: unrecognized_keys (within, "+privateText+")",repairs:[privateText],providerError:privateText}]},{external:true});
 const row=rows[0],step=row.stepKeys[0];
 assert.equal(row.validation,"steps[0].action: unrecognized_keys (within, [other])");
 assert.equal(step.targetBy,"role");
 assert.deepEqual(step.actionScope,{type:"object",keys:["role","text"],role:"listitem",textType:"string"});
 assert.equal(row.repairCount,1);
 assert.ok(!JSON.stringify(rows).includes(privateText));
});

test("generation verdict requires both structural fidelity and the capability identity audit",()=>{
 const pass={passed:true,issues:[]}, fail={passed:false,issues:["wrong target"]};
 assert.equal(classifyGeneration(pass,pass,true),"GEN-VALID");
 assert.equal(classifyGeneration(pass,fail,true),"GEN-FIDELITY-FAIL");
 assert.equal(classifyGeneration(fail,pass,true),"GEN-FIDELITY-FAIL");
 assert.equal(classifyGeneration(pass,null,true),"GEN-FIDELITY-FAIL");
 assert.equal(classifyGeneration(null,pass,true),"GEN-FIDELITY-FAIL");
 assert.equal(classifyGeneration(pass,null,false),"GEN-VALID");
 assert.equal(classifyGeneration(fail,null,false),"GEN-FIDELITY-FAIL");
 assert.equal(classifyGeneration(null,null,false),"GEN-FIDELITY-FAIL");
});

test("external drafts without a fidelity oracle are unassessed, not failed or passed",()=>{
 assert.equal(classifyExternalGeneration(null),"GEN-UNASSESSED");
 assert.equal(classifyExternalGeneration(undefined),"GEN-UNASSESSED");
 assert.equal(classifyExternalGeneration({passed:true,issues:[]}),"GEN-VALID");
 assert.equal(classifyExternalGeneration({passed:false,issues:["missing action"]}),"GEN-FIDELITY-FAIL");
 assert.equal(classifyExternalGeneration({passed:null}),"GEN-UNASSESSED");
});

import {generationMemoryCondition} from "../../scripts/live-regression.mjs";
test("generation memory conditions preserve memory-off default and explicitly opt into isolated empty mode",()=>{
 assert.equal(generationMemoryCondition([]),"off");
 assert.equal(generationMemoryCondition(["--live","--generation-only","--memory-condition=off"]),"off");
 assert.equal(generationMemoryCondition(["--live","--generation-only","--memory-condition=empty"]),"empty");
 for(const args of [
  ["--memory-condition=empty"],
  ["--live","--memory-condition=empty"],
  ["--live","--generation-only","--controls","--memory-condition=empty"],
  ["--live","--generation-only","--memory-condition=populated"],
  ["--memory-condition=off","--memory-condition=empty"],
  ["--memory-condition="]
 ])assert.throws(()=>generationMemoryCondition(args));
});
