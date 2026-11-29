import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {mkdtemp,readFile,readdir,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {makeExecutionTransition,recordExecutionTransitions,getExecutionTransitionHints} from "../../dist/execution-transition-memory.js";
const origin="https://example.test",hash=s=>createHash("sha256").update(s).digest("hex");
const now=new Date().toISOString();
const state=(name,kind="button")=>{
 const controls=[{index:0,kind,visible:true,disabled:false,nameFingerprint:hash(origin+"\0"+name)}];
 return {source:"execution-dom-observation",siteOrigin:origin,status:"observed",
  pageFingerprint:hash(origin+"/"),requestedPageFingerprint:hash(origin+"/"),stateFingerprint:hash(JSON.stringify(controls)),
  observedAt:now,controls};
};
test("execution transitions require complete same-origin observations and an exact unique button",()=>{
 const before=state("Open settings"),after=state("Settings ready","heading");
 assert.ok(makeExecutionTransition(before,after,origin,"Open settings"));
 for(const variant of [{...before,source:"guided-dom-observation"},{...before,status:"partial"},
  {...before,siteOrigin:"https://other.test"},{...before,controls:[...before.controls,{...before.controls[0],index:1}]},
  {...before,controls:[{...before.controls[0],disabled:true}]},state("Open settings","link")])
  assert.equal(makeExecutionTransition(variant,after,origin,"Open settings"),null);
 assert.equal(makeExecutionTransition(before,before,origin,"Open settings"),null);
 assert.equal(makeExecutionTransition(before,after,origin,"Wrong name"),null);
});
test("only fully passing runs persist deduplicated structural evidence",async()=>{
 const root=await mkdtemp(join(tmpdir(),"execution-transitions-"));
 try{
  const observation=makeExecutionTransition(state("Open settings"),state("Settings ready","heading"),origin,"Open settings");
  const failed={status:"assertion-failed",steps:[{status:"passed"},{status:"assertion-failed"}]};
  assert.equal(await recordExecutionTransitions(root,origin,failed,[observation]),0);
  await assert.rejects(readdir(join(root,"execution-transition-memory")),{code:"ENOENT"});
  const passed={status:"passed",steps:[{status:"passed"},{status:"passed"}]};
  await recordExecutionTransitions(root,origin,passed,[observation]);
  await recordExecutionTransitions(root,origin,passed,[observation]);
  const folder=join(root,"execution-transition-memory");
  const raw=await readFile(join(folder,(await readdir(folder))[0]),"utf8");
  assert.equal(JSON.parse(raw).transitions.length,1);
  assert.ok(!raw.includes("Open settings")&&!raw.includes("Settings ready"));
 }finally{await rm(root,{recursive:true,force:true});}
});

test("execution retrieval requires a matching first click, new visible requested subject, fresh unanimous evidence and exact page",async()=>{
 const root=await mkdtemp(join(tmpdir(),"execution-hints-"));
 const report={status:"passed",steps:[{status:"passed"}]};
 const before=state("Open settings"),after=state("Manage notifications","link");
 const get=(text="Click Open settings. Click Manage notifications.",url=origin+"/")=>getExecutionTransitionHints(root,url,text);
 try{
  await recordExecutionTransitions(root,origin,report,[makeExecutionTransition(before,after,origin,"Open settings")]);
  assert.deepEqual((await get()).map(JSON.parse),[{control:"Manage notifications",observedKind:"link",context:"historical observed subsequent state",previousControl:"Open settings",previousInteraction:"observed successful button click",provenance:"successful-run-observation"}]);
  for(const text of ["Click Manage notifications.","Click Open settings. Do not click Manage notifications.","Verify Open settings. Click Manage notifications.","Click Open settings. Click Something else. Click Manage notifications.","Click open settings. Click Manage notifications."])assert.deepEqual(await get(text),[]);
  assert.deepEqual(await get(undefined,origin+"/other"),[]);
  await recordExecutionTransitions(root,origin,report,[makeExecutionTransition(before,state("Manage notifications","button"),origin,"Open settings")]);
  assert.deepEqual(await get(),[]);
 }finally{await rm(root,{recursive:true,force:true});}
});
