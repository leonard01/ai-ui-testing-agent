import test from "node:test";
import assert from "node:assert/strict";
import {recoverGroundedGeneration} from "../../dist/grounded-generation-recovery.js";
import {parseTestDefinition} from "../../dist/schema.js";
const base={url:"http://127.0.0.1:3200/",title:"Synthetic",headings:[],statusText:[],sampleText:["Order confirmed successfully"],controls:[{kind:"link",name:"Open details page",visibleText:"Open details page"}]};
const link={by:"role",role:"link",name:"Open details page"};
const nav={id:"open",description:"Open",action:{kind:"navigate",url:base.url}};
const assertion={id:"verify",description:"Verify",action:{kind:"assert-url",expected:"/next?view=details#summary",provenance:"requirements"}};
const draft=target=>({schemaVersion:1,id:"draft",title:"Draft",version:1,steps:[nav,{id:"click",description:"Click",action:{kind:"click",target}},assertion]});
const instructions="Click Open details page. Verify the URL ends up at /next?view=details#summary.";
test("grounded role-neutral link click recovers the observed exact visible text",()=>{
 const raw=draft(link); assert.throws(()=>parseTestDefinition(raw));
 const result=recoverGroundedGeneration(raw,instructions,base);
 assert.deepEqual(result.repairs,["grounded-link-text:steps[1].action.target"]);
 assert.deepEqual(parseTestDefinition(result.value).steps[1].action.target,{by:"text",value:"Open details page"});
 assert.deepEqual(raw.steps[1].action.target,link);
 assert.deepEqual(result.value.steps[2],assertion);
});
test("link recovery preserves explicit role, scope, ambiguous and non-visible targets",()=>{
 for(const [target,req,snapshot] of [
  [link,"Click the link Open details page.",base],
  [{...link,nth:0},instructions,base],
  [{...link,within:{role:"listitem",text:"Item"}},instructions,base],
  [link,instructions,{...base,controls:[...base.controls,{kind:"button",name:link.name}]}],
  [link,instructions,{...base,controls:[{...base.controls[0],visibleText:"Different"}]}],
  [link,instructions,{...base,controls:[{...base.controls[0],hidden:true}]}],
  [link,instructions,{...base,sampleText:[link.name]}]
 ]){const raw=draft(target);assert.equal(recoverGroundedGeneration(raw,req,snapshot).value,raw);}
});
const subject="Order confirmed successfully",expected="Order confirmed";
const containsInstruction="Verify Order confirmed successfully contains the text Order confirmed.";
const containsDraft=target=>({...draft(link),steps:[nav,{id:"verify",description:"Verify",action:{kind:"assert-text",target,expected:subject,provenance:"requirements"}}]});
test("explicit single contains assertion recovers literal substring and exact subject",()=>{
 const raw=containsDraft({by:"role",role:"status"});
 const result=recoverGroundedGeneration(raw,containsInstruction,base);
 assert.deepEqual(result.repairs,["explicit-contains-comparison:steps[1].action"]);
 assert.deepEqual(parseTestDefinition(result.value).steps[1].action,{kind:"assert-text",target:{by:"text",value:subject},expected,match:"contains",provenance:"requirements"});
 assert.equal(raw.steps[1].action.expected,subject);
});
test("contains recovery rejects unrelated targets, compound instructions and ungrounded subjects",()=>{
 for(const [target,req,snapshot] of [
  [{by:"role",role:"status",name:"Other"},containsInstruction,base],
  [{by:"role",role:"status"},containsInstruction+" Click Delete.",base],
  [{by:"role",role:"status"},containsInstruction,{...base,sampleText:[]}],
  [{by:"role",role:"status"}, "Verify Order confirmed successfully equals Order confirmed.",base]
 ]){const raw=containsDraft(target);assert.equal(recoverGroundedGeneration(raw,req,snapshot).value,raw);}
});
