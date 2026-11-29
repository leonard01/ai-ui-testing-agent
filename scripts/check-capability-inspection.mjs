// Offline diagnostic: compare the actual production inspection payload
// across the combined and focused synthetic fixtures. No model requests.
import {createCapabilityServer} from "./capability-site.mjs";
import {inspectApplication} from "../dist/inspect.js";
import {chromium} from "playwright";
import assert from "node:assert/strict";
const server=createCapabilityServer();
await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",resolve)});
const base="http://127.0.0.1:"+server.address().port;
let browser;
try{
 browser=await chromium.launch();
 const rows=[];
 const checks=[
  {id:"combined",path:"/"},
  {id:"locator",path:"/focused?module=locator",expectedControl:"Save record"},
  {id:"form",path:"/focused?module=form",expectedControl:"Subscribe"},
  {id:"scope",path:"/focused?module=scope",expectedControl:"Archive"},
  {id:"ambiguity",path:"/focused?module=ambiguity",expectedControl:"Duplicate action"},
  {id:"dynamic",path:"/focused?module=dynamic",expectedControl:"Reveal delayed control"},
  {id:"assertion",path:"/focused?module=assertion",expectedControl:"Search products"},
  {id:"workflow",path:"/focused?module=workflow",expectedControl:"Add task"},
  {id:"navigation",path:"/focused?module=navigation"}
 ];
 for(const c of checks){
  const snapshot=await inspectApplication(base+c.path,browser);
  assert.equal(snapshot.inspection?.mainDocumentStatus,200,c.id);
  assert.equal(snapshot.inspection?.pageErrors,0,c.id);
  if(c.expectedControl)assert.ok(snapshot.controls.some(x=>x.name===c.expectedControl),c.id+" must expose "+c.expectedControl);
  // Bounded summaries of synthetic data only. Do not use with external sites.
  rows.push({module:c.id,controls:snapshot.controls.length,headings:snapshot.headings.length,
   statusText:snapshot.statusText.length,sampleText:snapshot.sampleText.length,
   jsonBytes:Buffer.byteLength(JSON.stringify(snapshot)),
   controlKinds:[...new Set(snapshot.controls.map(x=>x.kind))].sort(),
   linkPresent:snapshot.controls.some(x=>x.kind==="link"&&x.name==="Open details page"),
   region:snapshot.controls.find(x=>x.name==="Region")??null,
   containsProjectBeta:JSON.stringify(snapshot).includes("Project Beta"),
   containsOrderConfirmed:JSON.stringify(snapshot).includes("Order confirmed"),
   containsReferenceText:JSON.stringify(snapshot).includes("Reference text")
  });
 }
 console.log("Capability inspection diagnostic:");
 console.log(JSON.stringify(rows,null,2));
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve))}
