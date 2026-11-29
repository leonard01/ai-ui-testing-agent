import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {saveApplicationDiscovery} from "../../dist/application-discovery.js";
import {newDiscoverySequence,appendDiscoveryCapture,attestDiscoveryClick,saveDiscoverySequence} from "../../dist/discovery-sequence.js";
import {updateDiscoveryName} from "../../dist/discovery-knowledge.js";
import {getDiscoveryGenerationHints} from "../../dist/discovery-generation.js";

const hash=v=>createHash("sha256").update(v).digest("hex");
const origin="https://example.test",entry=origin+"/",next=origin+"/details";
const now=new Date().toISOString();
function state(url,label,kind="button",extra={}){
 const pageFingerprint=hash(url),control={index:0,tag:kind,kind,visible:true,disabled:false,editable:false,nameFingerprint:hash(origin+"\0"+label)};
 return {schemaVersion:1,source:"guided-dom-observation",siteOrigin:origin,pageFingerprint,requestedPageFingerprint:pageFingerprint,
  stateFingerprint:hash(JSON.stringify([control])),status:"observed",observedAt:now,scannedNodes:10,controls:[control],...extra};
}
async function approve(root,r,name){
 await saveApplicationDiscovery(root,r);
 return updateDiscoveryName(root,entry,{stateId:r.pageFingerprint+"-guided-"+r.stateFingerprint,stateFingerprint:r.stateFingerprint,controlIndex:0,name,confirmed:true});
}
test("discovery retrieval requires approved, fresh, request-matched and attested evidence",async()=>{
 const root=await mkdtemp(join(tmpdir(),"discovery-generation-"));
 const before=state(entry,"Open details"),after=state(next,"Details ready","heading");
 const requirements="Click Open details. Verify Details ready is visible.";
 const get=async(text=requirements,url=entry)=>(await getDiscoveryGenerationHints(root,url,text)).map(JSON.parse);
 try{
  assert.deepEqual(await get(),[]);
  await approve(root,before,"Open details");await approve(root,after,"Details ready");
  let sequence=appendDiscoveryCapture(appendDiscoveryCapture(newDiscoverySequence(origin),before,1),after,2);
  await saveDiscoverySequence(root,sequence);
  assert.deepEqual((await get()).map(h=>h.control),["Open details"]);
  sequence=attestDiscoveryClick(sequence,before,1,2,"Open details");
  await saveDiscoverySequence(root,sequence);
  const hints=await get();
  assert.equal(hints.length,2);
  assert.deepEqual(hints[1],{control:"Details ready",observedKind:"heading",context:"historical subsequent state",previousControl:"Open details",previousInteraction:"tester-attested click",provenance:"tester-approved-name"});
  assert.deepEqual(await get("Verify Details ready. Click Open details."),[hints[0]]);
  assert.deepEqual(await get("Click Open detailsX."),[]);
  assert.deepEqual(await get(requirements,origin+"/unrelated"),[]);
  assert.deepEqual(await get(requirements,"https://elsewhere.test/"),[]);
  assert.ok(!JSON.stringify(hints).includes("/details"));
  await updateDiscoveryName(root,entry,{stateId:after.pageFingerprint+"-guided-"+after.stateFingerprint,stateFingerprint:after.stateFingerprint,controlIndex:0,name:null,confirmed:true});
  assert.equal((await get()).length,1);
 }finally{await rm(root,{recursive:true,force:true});}
});
test("discovery retrieval excludes stale, partial, ambiguous and conflicting control observations",async()=>{
 const root=await mkdtemp(join(tmpdir(),"discovery-exclusions-"));
 try{
  const old=state(entry,"Old action","button",{observedAt:new Date(Date.now()-31*86400000).toISOString()});
  const partial=state(entry,"Partial action","button",{status:"partial"});
  const ambiguous=state(entry,"Duplicate action");
  ambiguous.controls.push({...ambiguous.controls[0],index:1});
  ambiguous.stateFingerprint=hash(JSON.stringify(ambiguous.controls));
  await approve(root,old,"Old action");await approve(root,partial,"Partial action");await approve(root,ambiguous,"Duplicate action");
  await approve(root,state(entry,"Conflict action","button"),"Conflict action");
  await approve(root,state(entry,"Conflict action","link"),"Conflict action");
  assert.deepEqual(await getDiscoveryGenerationHints(root,entry,"Click Old action. Click Partial action. Click Duplicate action. Click Conflict action."),[]);
 }finally{await rm(root,{recursive:true,force:true});}
});

test("multi-state retrieval follows only consecutive attested edges within one demonstration",async()=>{
 const root=await mkdtemp(join(tmpdir(),"discovery-multi-state-"));
 const a=state(entry,"Open details"),b=state(next,"Open settings"),c=state(origin+"/settings","Apply changes"),d=state(origin+"/done","Changes saved","heading"),e=state(origin+"/receipt","Receipt ready","heading");
 const requirements="Click Open details. Click Open settings. Click Apply changes. Verify Changes saved is visible. Verify Receipt ready is visible.";
 const get=async(text=requirements)=>(await getDiscoveryGenerationHints(root,entry,text)).map(JSON.parse);
 try{
  for(const [r,name] of [[a,"Open details"],[b,"Open settings"],[c,"Apply changes"],[d,"Changes saved"],[e,"Receipt ready"]])await approve(root,r,name);
  const first=attestDiscoveryClick(appendDiscoveryCapture(appendDiscoveryCapture(newDiscoverySequence(origin),a,1),b,2),a,1,2,"Open details");
  const separate=attestDiscoveryClick(appendDiscoveryCapture(appendDiscoveryCapture(newDiscoverySequence(origin),b,1),c,2),b,1,2,"Open settings");
  await saveDiscoverySequence(root,first);await saveDiscoverySequence(root,separate);
  assert.deepEqual((await get()).map(h=>h.control),["Open details","Open settings"]);
  const unconfirmed=appendDiscoveryCapture(first,c,3);
  await saveDiscoverySequence(root,unconfirmed);
  assert.deepEqual((await get()).map(h=>h.control),["Open details","Open settings"]);
  const two=attestDiscoveryClick(unconfirmed,b,2,3,"Open settings");
  const three=attestDiscoveryClick(appendDiscoveryCapture(two,d,4),c,3,4,"Apply changes");
  await saveDiscoverySequence(root,three);
  const hints=await get();
  assert.deepEqual(hints.map(h=>h.control),["Open details","Open settings","Apply changes","Changes saved"]);
  assert.deepEqual(hints[2].precedingControls,["Open details"]);
  assert.deepEqual(hints[3].precedingControls,["Open details","Open settings"]);
  assert.equal(hints[3].previousControl,"Apply changes");
  assert.deepEqual((await get("Click Open settings. Click Open details. Click Apply changes. Verify Changes saved.")).map(h=>h.control),["Open details"]);
  assert.deepEqual((await get("Click Open details. Click Apply changes. Verify Changes saved.")).map(h=>h.control),["Open details"]);
  await updateDiscoveryName(root,entry,{stateId:b.pageFingerprint+"-guided-"+b.stateFingerprint,stateFingerprint:b.stateFingerprint,controlIndex:0,name:null,confirmed:true});
  assert.deepEqual((await get()).map(h=>h.control),["Open details"]);
 }finally{await rm(root,{recursive:true,force:true});}
});
test("multi-state retrieval never bridges an unobserved capture gap",async()=>{
 const root=await mkdtemp(join(tmpdir(),"discovery-gap-"));
 const a=state(entry,"Open details"),b=state(next,"Open settings"),c=state(origin+"/settings","Settings ready","heading");
 try{
  for(const [r,name] of [[a,"Open details"],[b,"Open settings"],[c,"Settings ready"]])await approve(root,r,name);
  const sequence=attestDiscoveryClick(appendDiscoveryCapture(appendDiscoveryCapture(newDiscoverySequence(origin),a,1),b,2),a,1,2,"Open details");
  await saveDiscoverySequence(root,appendDiscoveryCapture(sequence,c,4));
  const hints=(await getDiscoveryGenerationHints(root,entry,"Click Open details. Click Open settings. Verify Settings ready.")).map(JSON.parse);
  assert.deepEqual(hints.map(h=>h.control),["Open details","Open settings"]);
 }finally{await rm(root,{recursive:true,force:true});}
});

test("same-URL later-only states are not initial observations or independent roots",async()=>{
 const root=await mkdtemp(join(tmpdir(),"discovery-spa-"));
 const a=state(entry,"Open filters"),b=state(entry,"Apply filters"),c=state(entry,"Filters applied","heading");
 const get=async(text)=>(await getDiscoveryGenerationHints(root,entry,text)).map(JSON.parse);
 try{
  for(const [r,name] of [[a,"Open filters"],[b,"Apply filters"],[c,"Filters applied"]])await approve(root,r,name);
  const two=attestDiscoveryClick(appendDiscoveryCapture(appendDiscoveryCapture(newDiscoverySequence(origin),a,1),b,2),a,1,2,"Open filters");
  const three=attestDiscoveryClick(appendDiscoveryCapture(two,c,3),b,2,3,"Apply filters");
  await saveDiscoverySequence(root,three);
  assert.deepEqual(await get("Click Apply filters. Verify Filters applied."),[]);
  const hints=await get("Click Open filters. Click Apply filters. Verify Filters applied.");
  assert.deepEqual(hints.map(h=>[h.control,h.context]),[
   ["Open filters","historical entry state"],
   ["Apply filters","historical subsequent state"],
   ["Filters applied","historical subsequent state"]
  ]);
  assert.deepEqual(hints[2].precedingControls,["Open filters"]);
  // If a separate demonstration really begins in that state, it may
  // be considered historical entry evidence, not proof of a fresh session.
  await saveDiscoverySequence(root,attestDiscoveryClick(appendDiscoveryCapture(appendDiscoveryCapture(newDiscoverySequence(origin),b,1),c,2),b,1,2,"Apply filters"));
  assert.deepEqual((await get("Click Apply filters. Verify Filters applied.")).map(h=>h.control),["Apply filters","Filters applied"]);
 }finally{await rm(root,{recursive:true,force:true});}
});
