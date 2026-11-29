// Inventory and generation stimulus accounting are different from pass evidence.
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {capabilityCases} from "./capability-generation-cases.mjs";
import {extendedCapabilityCases} from "./extended-capability-generation-cases.mjs";
const matrix=JSON.parse(readFileSync(new URL("../tests/capabilities/matrix.json",import.meta.url),"utf8"));
const inventory=JSON.parse(readFileSync(new URL("../tests/capabilities/web-domain.json",import.meta.url),"utf8"));
const cases=[...capabilityCases,...extendedCapabilityCases];
// Map only explicitly tested stimulus/expectations. A case asking for a checkbox
// is not proof that its generated locator uses a role, or even resolves.
const actionMap={"navigate":"navigate","click":"click","hover":"hover","fill":"fill","check":"check","uncheck":"uncheck","select-option":"select-one","press":"press-key","assert-visible":"visible","assert-text":"text-exact","assert-count":"count","assert-url":"url"};
const explicitCaseStimulus={
 C01:["role:button","modifier:name"],C02:["locator:label"],C03:["locator:placeholder"],C04:["role:button","modifier:name"],
 C05:["locator:label"],C06:["role:checkbox"],C07:["role:radio","role:combobox"],C08:["key:Enter"],
 C09:["scope:listitem"],C10:["scope:article"],C11:["scope:row"],C12:["scope:group"],C13:["modifier:nth"],C14:[],
 C15:[],C16:["role:button"],C17:["widget:link"],C18:[],
 X01:["widget:tooltip"],X02:[],X03:["widget:combobox","widget:listbox"],X04:["widget:combobox"],
 X05:[],X06:["locator:text"],X07:["scope:listitem"],X08:[]
};
function matches(predicate){return cases.filter(predicate).map(c=>c.id);}
export function generationCoverage(){
 const rows=[];
 const add=(dimension,id,status,caseIds=[])=>rows.push({dimension,id,status,caseIds:[...new Set(caseIds)]});
 const stimulus=tag=>matches(c=>explicitCaseStimulus[c.id]?.includes(tag));
 const actionCases=id=>matches(c=>c.expected.some(e=>e.kind===id));
 for(const a of matrix.actions)add("action",a.id,"model-supported",actionCases(a.id));
 for(const l of matrix.locators)add("locator",l.id,l.model?"model-supported":"human-review-only",l.model?stimulus("locator:"+l.id):[]);
 for(const role of matrix.roles)add("role",role,"model-supported",stimulus("role:"+role));
 for(const role of matrix.scopeRoles)add("scope",role,"model-supported",stimulus("scope:"+role));
 for(const modifier of matrix.roleModifiers)add("modifier",modifier,"model-supported",modifier==="within"?matches(c=>c.expected.some(e=>e.within)):stimulus("modifier:"+modifier));
 for(const p of matrix.intentPolicies)add("intent-policy",p,"model-supported");
 for(const key of matrix.keys)add("key",key,"model-supported",matches(c=>c.expected.some(e=>e.kind==="press"&&e.key===key)));
 for(const mode of matrix.textMatches)add("comparison",mode,"model-supported",matches(c=>c.expected.some(e=>e.kind==="assert-text"&&e.match===mode)));
 for(const p of matrix.provenance)add("provenance",p,p==="human-confirmed"?"forbidden-in-generation":"model-supported");
 const supported=new Set(Object.values(actionMap).concat("text-contains"));
 for(const item of inventory.capabilities){
  const mapped=Object.entries(actionMap).filter(([,id])=>id===item.id).map(([action])=>action);
  let ids=matches(c=>c.expected.some(e=>mapped.includes(e.kind)&&(e.kind!=="assert-text"||e.match==="exact")));
  if(item.id==="text-contains")ids=matches(c=>c.expected.some(e=>e.kind==="assert-text"&&e.match==="contains"));
  add("web-capability",item.id,supported.has(item.id)?"direct-schema-action":"no-dedicated-schema-action",ids);
 }
 for(const w of inventory.widgets)add("widget",w.id,"requires-semantic-assessment",stimulus("widget:"+w.id));
 return rows.map(row=>({...row,generationEvidence:row.caseIds.length?"stimulus-defined":"not-defined"}));
}
export function summarizeGenerationCoverage(rows=generationCoverage()){
 return [...new Set(rows.map(r=>r.dimension))].map(dimension=>{
  const group=rows.filter(r=>r.dimension===dimension);
  return {dimension,total:group.length,stimulusDefined:group.filter(r=>r.caseIds.length).length,notDefined:group.filter(r=>!r.caseIds.length).length,modelSupportedWithoutStimulus:group.filter(r=>r.status==="model-supported"&&!r.caseIds.length).length};
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const rows=generationCoverage();
 if(process.argv.includes("--json"))console.log(JSON.stringify(rows,null,2));
 else if(process.argv.includes("--gaps"))console.table(rows.filter(r=>r.status==="model-supported"&&!r.caseIds.length));
 else{console.log("Generation stimulus only; live pass, semantic fidelity and execution evidence are separate.");console.table(summarizeGenerationCoverage(rows));}
}
