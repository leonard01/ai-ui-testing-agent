import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {classifyLocal,safeLocalPlan,shouldStopProvider,redact} from "../../scripts/live-regression.mjs";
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
