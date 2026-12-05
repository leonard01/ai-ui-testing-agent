// Seeded site-aware generation-only corpus. All templates and expected
// actions are fixed by the harness before any model request. No live mutations.
import {externalGenerationCases,externalVariantGenerationCases} from "./external-generation-sites.mjs";
const bases=[...externalGenerationCases,...externalVariantGenerationCases];
export const externalRandomCorpusVersion=1;
const named=(kind,targetName,targetRoles,fields={})=>({kind,targetName,targetRoles,...fields});
const button=name=>named("click",name,["button"],{targetStrategies:["role","text","intent"]});
const visible=name=>named("assert-visible",name,[],{targetStrategies:["role","text","intent"]});
const fill=(name,value)=>named("fill",name,["textbox"],{value,targetStrategies:["role","label","placeholder","intent"]});
const press=name=>named("press",name,["textbox"],{key:"Enter",targetStrategies:["role","label","placeholder","intent"]});
export function randomExternalGenerationCases(seed,count){
 if(!Number.isInteger(seed)||seed<0||seed>0xffffffff||!Number.isInteger(count)||count<1||count>32)throw Error("Invalid seed/count");
 let state=seed>>>0;
 const next=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state;};
 const pick=a=>a[Math.floor(next()/4294967296*a.length)];
 const shuffle=a=>{const result=[...a];for(let i=result.length-1;i>0;i--){const j=Math.floor(next()/4294967296*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;};
 const order=[];while(order.length<count)order.push(...shuffle(bases));
 return order.slice(0,count).map((base,i)=>{
  const serial=i+1;
  const name=pick(["QA audit","Release checklist","Review report","Budget plan"])+ " "+serial;
  const second=pick(["Beta report","Follow-up","Draft notes"])+ " "+serial;
  let instructions=base.instructions,expected=structuredClone(base.expected),family="fixed-contract";
  if(base.id==="W01"){
   family="named-tasks";
   const field="What needs to be done?";
   const values=pick([[name],[name,second]]);
   const clauses=values.flatMap(v=>[pick([`Enter "${v}" into the field with placeholder ${field} and press Enter in the same field.`,`Fill the field with placeholder ${field} with "${v}". Press Enter in that field.`])]);
   instructions=[...clauses,...values.map(v=>`Verify "${v}" is visible.`)].join("\n");
   expected=[...values.flatMap(v=>[fill(field,v),press(field)]),...values.map(visible)];
  }else if(base.id==="W03"){
   family="ordinal-and-count";
   const count=pick([2,3,4]);const index=pick(Array.from({length:count},(_,i)=>i));
   const ordinal=["first","second","third","fourth"][index];
   instructions=[...Array.from({length:count},()=> "Click Add Element."),`Verify exactly ${count} Delete buttons exist.`,`Click the ${ordinal} Delete button.`,`Verify exactly ${count-1} Delete buttons exist.`].join(" ");
   const countAction=n=>named("assert-count","Delete",["button"],{expected:n,targetStrategies:["role","text"]});
   expected=[...Array.from({length:count},()=>button("Add Element")),countAction(count),named("click","Delete",["button"],{nth:index,targetStrategies:["role"]}),countAction(count-1)];
  }else if(base.id==="W04"){
   family="form-and-native-select";
   const [label,value]=pick([["One","1"],["Two","2"],["Three","3"]]);
   instructions=`Enter "${name}" into Text input. Select ${label} from Dropdown (select). Click Submit. Verify Received! is visible.`;
   expected=[fill("Text input",name),named("select-option","Dropdown (select)",["combobox"],{value}),button("Submit"),visible("Received!")];
  }else if(base.id==="W08-email-placeholder"){
   family="form-output";
   const email="qa"+serial+"@example.com";
   instructions=`Enter "${name}" into Full Name. Enter "${email}" into the field with placeholder name@example.com. Click Submit. Verify the displayed text "Name:${name}" is visible. Verify the displayed text "Email:${email}" is visible.`;
   expected=[fill("Full Name",name),fill("name@example.com",email),button("Submit"),visible("Name:"+name),visible("Email:"+email)];
  }else{
   // Authentication, search and accordion contracts use the same public
   // values and exact expectations. Vary whitespace only, not credentials or
   // unverified product names/panel text.
   if(pick([true,false]))instructions=instructions.replace(/\. (?=(?:Click|Verify|Enter) )/g,".\n");
  }
  return {...base,id:"WR-"+String(serial).padStart(3,"0"),siteCaseId:base.id,family,seed,instructions,expected};
 });
}
