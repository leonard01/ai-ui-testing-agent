import {test} from "node:test";
import assert from "node:assert/strict";
import {externalSites,checkExternalSiteSnapshot,externalGenerationCases,externalInspectionVariants,externalVariantGenerationCases,externalReserveSites} from "../../scripts/external-generation-sites.mjs";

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

import {checkCapabilityDraft} from "../../scripts/capability-generation-cases.mjs";
test("external generation corpus covers only preflight-confirmed sites and has independent expectations",()=>{
 assert.deepEqual(externalGenerationCases.map(c=>c.id),["W01","W02","W03","W04","W07"]);
 for(const c of externalGenerationCases){
  assert.equal(c.mode,"review");
  assert.ok(c.instructions&&c.expected.length>=4);
 }
});
test("external fidelity oracle rejects missing, reordered and wrong ordinal actions",()=>{
 const c=externalGenerationCases.find(c=>c.id==="W03");
 const add={kind:"click",target:{by:"role",role:"button",name:"Add Element"}};
 const count=expected=>({kind:"assert-count",target:{by:"role",role:"button",name:"Delete"},expected});
 const remove={kind:"click",target:{by:"role",role:"button",name:"Delete",nth:1}};
 const check=(...actions)=>checkCapabilityDraft({steps:actions.map(action=>({action}))},c.expected,c.url).passed;
 assert.ok(check(add,add,count(2),remove,count(1)));
 assert.equal(check(add,count(2),remove,count(1)),false);
 assert.equal(check(add,add,remove,count(2),count(1)),false);
 assert.equal(check(add,add,count(2),{...remove,target:{...remove.target,nth:0}},count(1)),false);
});

test("alternate inspection entries remain distinct from the original ten-site results",()=>{
 assert.equal(externalInspectionVariants.length,4);
 assert.equal(new Set(externalInspectionVariants.map(v=>v.id)).size,4);
 for(const variant of externalInspectionVariants){
  assert.ok(externalSites.some(site=>site.id===variant.parentId));
  assert.ok(!externalSites.some(site=>site.id===variant.id));
  assert.equal(new URL(variant.url).protocol,"https:");
 }
});
test("email-placeholder variant requires the actual email input type",()=>{
 const variant=externalInspectionVariants.find(v=>v.id==="W08-email-placeholder");
 const controls=[{kind:"textbox",name:"Full Name"},{kind:"textbox",placeholder:"name@example.com",type:"email"},{kind:"button",name:"Submit"}];
 const snapshot={url:variant.url,controls,inspection:{mainDocumentStatus:200,pageErrors:0}};
 assert.equal(checkExternalSiteSnapshot(variant,snapshot).outcome,"INITIAL-CONTROLS-FOUND");
 assert.equal(checkExternalSiteSnapshot(variant,{...snapshot,controls:[controls[0],{...controls[1],type:"text"},controls[2]]}).outcome,"INSPECTION-GAP");
});

import {summarizeExternalChecks} from "../../scripts/live-regression.mjs";
test("additional generation cases match the three preflight-confirmed variants",()=>{
 assert.deepEqual(externalVariantGenerationCases.map(c=>c.id),["W05-products","W08-email-placeholder","W09-direct-demo"]);
 for(const c of externalVariantGenerationCases){
  assert.ok(externalInspectionVariants.some(v=>v.id===c.id&&v.url===c.url));
  assert.equal(c.mode,"review");
  assert.ok(c.instructions&&c.expected.length>=2);
 }
});
test("search result scope is required; external diagnostic exposes only failed expectation indices",()=>{
 const c=externalVariantGenerationCases.find(c=>c.id==="W05-products");
 const fill={kind:"fill",target:{by:"placeholder",value:"Search Product"},value:"Top"};
 const click={kind:"click",target:{by:"intent",value:"Search",role:"button"}};
 const verify={kind:"assert-text",target:{by:"role",role:"status"},expected:"Top",match:"contains",scope:"search-results"};
 const check=(...actions)=>checkCapabilityDraft({steps:actions.map(action=>({action}))},c.expected,c.url);
 assert.equal(check(fill,click,verify).passed,true);
 const {scope,...unscoped}=verify;
 const failed=check(fill,click,unscoped);
 const safe=summarizeExternalChecks(failed,c.expected);
 assert.equal(safe.passed,false);
 assert.deepEqual(safe.missingChecks,[3]);
 assert.equal(safe.missingCount,1);
 assert.ok(!JSON.stringify(safe).includes("Top"));
});

import {requireHumanCredentialValues,USERNAME_REVIEW_PLACEHOLDER,PASSWORD_REVIEW_PLACEHOLDER,unresolvedCredentialSteps} from "../../dist/credential-guard.js";
test("external login oracle respects credential review and still rejects wrong fields",()=>{
 for(const id of ["W02","W07"]){
  const c=externalGenerationCases.find(c=>c.id===id);
  const user={kind:"fill",target:{by:"label",value:"Username"},value:"synthetic-user"};
  const password={kind:"fill",target:{by:"label",value:"Password"},value:"synthetic-password"};
  const login={kind:"click",target:{by:"role",role:"button",name:id==="W02"?"Login":"Submit"}};
  const verify={kind:"assert-visible",target:{by:"text",value:id==="W02"?"Products":"Logged In Successfully"}};
  const definition={steps:[user,password,login,verify].map((action,i)=>({id:"s"+i,description:action.kind,action}))};
  const check=()=>checkCapabilityDraft(definition,c.expected,c.url).passed;
  assert.equal(check(),false);
  assert.equal(requireHumanCredentialValues(definition),2);
  assert.equal(user.value,USERNAME_REVIEW_PLACEHOLDER);
  assert.equal(password.value,PASSWORD_REVIEW_PLACEHOLDER);
  assert.deepEqual(unresolvedCredentialSteps(definition),[1,2]);
  assert.equal(check(),true);
  user.target={by:"label",value:"Unrelated field"};
  assert.equal(check(),false);
 }
});

test("reserve sites have distinct origins and remain outside the frozen external generation corpus",()=>{
 const originalOrigins=new Set(externalSites.map(site=>new URL(site.url).origin));
 const reserveOrigins=new Set(externalReserveSites.map(site=>new URL(site.url).origin));
 assert.equal(reserveOrigins.size,externalReserveSites.length);
 assert.ok(externalReserveSites.length>=2);
 const frozen=[...externalGenerationCases,...externalVariantGenerationCases];
 for(const reserve of externalReserveSites){
  assert.equal(new URL(reserve.url).protocol,"https:");
  assert.ok(!originalOrigins.has(new URL(reserve.url).origin));
  assert.ok(reserve.required.length>0);
  assert.ok(!frozen.some(c=>c.id===reserve.id||c.url===reserve.url));
 }
});
