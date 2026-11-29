import test from "node:test";
import assert from "node:assert/strict";
import {decodeEmbeddedCoverage,proposedCoverage} from "../../dist/requirement-preservation.js";
import {parseTestDefinition} from "../../dist/schema.js";

const instructions="Add a task called Alpha. Verify Alpha is visible.";
const fixture=()=>({schemaVersion:1,id:"recovery",title:"Recovery",version:1,steps:[
  {id:"open",description:"Open",action:{kind:"navigate",url:"/"},requirementIds:[]},
  {id:"fill",description:"Fill",action:{kind:"fill",target:{by:"label",value:"Task"},value:"Alpha"},requirementIds:["R1"]},
  {id:"add",description:"Add",action:{kind:"click",target:{by:"role",role:"button",name:"Add"}},requirementIds:["R1"]},
  {id:"verify",description:"Verify",action:{kind:"assert-visible",target:{by:"text",value:"Alpha"},provenance:"requirements"},requirementIds:["R2"],requirementNotes:[{id:"R2",issue:"Target not yet visible",availability:"later-state"}]}
]});
test("step-local notes from the observed wire format become review metadata without changing steps",()=>{
 const raw=fixture();
 const result=decodeEmbeddedCoverage(raw,instructions);
 const definition=parseTestDefinition(result.candidate);
 assert.deepEqual(definition.steps.map(s=>s.action),raw.steps.map(s=>s.action));
 assert.equal(definition.steps.length,raw.steps.length);
 assert.equal(result.proposal.entries[1].issue,"Target not yet visible");
 assert.equal(result.proposal.entries[1].availability,"later-state");
 assert.deepEqual(result.proposal.entries[1].stepIds,["verify"]);
 assert.ok(raw.steps[3].requirementNotes);
});
test("duplicate conflicting or malformed notes remain uncertain, never silently approved",()=>{
 for(const notes of [[{id:"R2",availability:"identified"}],{id:"R2",availability:"identified"},[{id:"R999",availability:"identified"}]]){
  const raw=fixture();raw.requirementNotes=notes;
  const result=decodeEmbeddedCoverage(raw,instructions);
  const definition=parseTestDefinition(result.candidate);
  assert.ok(result.proposal.entries.every(e=>e.issue&&e.availability==="uncertain"));
  const review=proposedCoverage(instructions,definition,result.proposal,false);
  assert.ok(review.entries.every(e=>!e.confirmed));
 }
});
test("unknown action and step properties remain strictly invalid",()=>{
 for(const field of ["step","action"]){
  const raw=fixture();
  if(field==="step")raw.steps[3].unexpected=true;
  else raw.steps[3].action.requirementNotes=[];
  assert.throws(()=>parseTestDefinition(decodeEmbeddedCoverage(raw,instructions).candidate));
 }
});
