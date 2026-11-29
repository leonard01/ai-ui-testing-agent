import {test} from "node:test";
import assert from "node:assert/strict";
import {externalSites,checkExternalSiteSnapshot} from "../../scripts/external-generation-sites.mjs";

test("ten distinct public HTTPS sites have independently specified initial checks",()=>{
 assert.equal(externalSites.length,10);
 assert.equal(new Set(externalSites.map(s=>s.id)).size,10);
 assert.equal(new Set(externalSites.map(s=>new URL(s.url).hostname)).size,10);
 for(const site of externalSites){
  assert.equal(new URL(site.url).protocol,"https:");
  assert.ok(site.required.length>0);
  assert.ok(site.catalogueId&&site.scenario);
 }
});
const site=externalSites[1];
const snapshot={url:site.url,inspection:{mainDocumentStatus:200,pageErrors:0},controls:[
 {kind:"textbox",name:"Username"},{kind:"textbox",placeholder:"Password"},{kind:"button",name:"Login"}]};
test("inspection preflight distinguishes initial controls from site and visibility failures",()=>{
 assert.equal(checkExternalSiteSnapshot(site,snapshot).outcome,"INITIAL-CONTROLS-FOUND");
 assert.equal(checkExternalSiteSnapshot(site,{...snapshot,inspection:{mainDocumentStatus:403}}).outcome,"UNAVAILABLE");
 assert.equal(checkExternalSiteSnapshot(site,{...snapshot,url:"https://different.example/"}).outcome,"ORIGIN-MISMATCH");
 for(const modifier of [{hidden:true},{disabled:true},{kind:"link"}]){
  const r=checkExternalSiteSnapshot(site,{...snapshot,controls:[...snapshot.controls.slice(0,2),{...snapshot.controls[2],...modifier}]});
  assert.equal(r.outcome,"INSPECTION-GAP");
  assert.deepEqual(r.missingChecks,[3]);
 }
});
test("external preflight diagnostics do not publish page text, URLs, error details or values",()=>{
 const sensitive="DO_NOT_PUBLISH";
 const result=checkExternalSiteSnapshot(site,{...snapshot,title:sensitive,controls:[...snapshot.controls,{kind:sensitive,name:sensitive}],inspection:{...snapshot.inspection,pageErrorSummaries:[sensitive]}});
 assert.ok(!JSON.stringify(result).includes(sensitive));
 assert.equal(result.controlCount,4);
});
