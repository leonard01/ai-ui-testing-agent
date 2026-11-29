import {test} from "node:test";
import assert from "node:assert/strict";
import {recoverDiscoveryLinkRoles} from "../../dist/discovery-generation-recovery.js";
const url="https://fixture.test/account";
const snapshot={url,controls:[{name:"Open settings",kind:"button"}]};
const requirements="Click Open settings, then click Manage notifications. Check Email alerts. Verify Save preferences is visible.";
const steps=[{action:{kind:"navigate",url}},{action:{kind:"click",target:{by:"role",role:"button",name:"Open settings"}}},{action:{kind:"click",target:{by:"role",role:"button",name:"Manage notifications"}}},{action:{kind:"check",target:{by:"intent",value:"Email alerts"}}}];
const definition={steps};
const evidence={control:"Manage notifications",observedKind:"link",context:"historical subsequent state",previousControl:"Open settings",previousInteraction:"tester-attested click",provenance:"tester-approved-name"};
const run=(input=definition,text=requirements,page=snapshot,hints=[JSON.stringify(evidence)])=>recoverDiscoveryLinkRoles(input,text,page,hints);
test("confirmed exact click path replaces wrong later-state link role with runtime intent",()=>{
 const r=run();
 assert.deepEqual(r.repairs,["discovery-link-intent:steps[2].action.target"]);
 assert.deepEqual(r.value.steps[2].action.target,{by:"intent",value:"Manage notifications"});
 assert.equal(r.value.steps[3],steps[3]);
 assert.equal(definition.steps[2].action.target.role,"button");
});
test("does not apply discovery repair without exact positive requested and generated click prefix",()=>{
 for(const text of ["Click Open settings. Do not click Manage notifications.","Click Open settings. Click the Manage notifications button.","Click Manage notifications. Click Open settings.","Click Open settings. Verify Manage notifications is visible."])assert.equal(run(definition,text).repairs.length,0);
 for(const hints of [[],[JSON.stringify({...evidence,observedKind:"button"})],[JSON.stringify({...evidence,previousControl:"Other"})],[JSON.stringify({...evidence,precedingControls:["Earlier"]})],[JSON.stringify({...evidence,previousInteraction:"browser-reported click"})],[JSON.stringify(evidence),JSON.stringify({...evidence,observedKind:"button"})]])assert.equal(run(definition,requirements,snapshot,hints).repairs.length,0);
 assert.equal(run(definition,requirements,{...snapshot,controls:[...snapshot.controls,{name:"Manage notifications",kind:"button"}]}).repairs.length,0);
 const scoped={steps:steps.map((s,i)=>i===2?{action:{...s.action,target:{...s.action.target,nth:0}}}:s)};
 assert.equal(run(scoped).repairs.length,0);
 const incorrectPrefix={steps:steps.map((s,i)=>i===1?{action:{...s.action,target:{by:"intent",value:"Different"}}}:s)};
 assert.equal(run(incorrectPrefix).repairs.length,0);
});

test("later negative or conditional constraints prevent historical role relaxation",()=>{
 for(const suffix of [
  " Do not click Manage notifications.",
  " Never click that link.",
  " Only if the account is active.",
  " Proceed without opening notifications.",
  " Don't continue."
 ])assert.equal(run(definition,requirements+suffix).repairs.length,0);
});
