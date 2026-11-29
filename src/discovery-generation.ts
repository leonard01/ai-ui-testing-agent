import {readDiscoveryKnowledge} from "./discovery-knowledge.js";

const MAX_AGE=30*86400000;
const MAX_HINTS=4;
const fresh=(date:string,now:number)=>Date.parse(date)<=now&&now-Date.parse(date)<=MAX_AGE;
const kinds=new Set(["button","link","checkbox","radio","combobox","select","textbox","input","textarea","heading","status","searchbox","tab","switch"]);
type Knowledge=Awaited<ReturnType<typeof readDiscoveryKnowledge>>;
type State=Knowledge["states"][number];
function positions(text:string,name:string){
 const escaped=name.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
 return [...text.matchAll(new RegExp("(?<![\\p{L}\\p{N}_])"+escaped+"(?![\\p{L}\\p{N}_])","gu"))].map(m=>m.index!);
}
function subjects(state:State,requirements:string,now:number){
 return state.approvedNames.flatMap(n=>{
  if(!fresh(n.approvedAt,now))return [];
  const matches=state.controls.filter(c=>c.visible&&!c.disabled&&c.nameFingerprint===n.nameFingerprint);
  const control=matches.length===1&&matches[0].index===n.controlIndex?matches[0]:undefined;
  if(!control||!kinds.has(control.kind))return [];
  const locations=positions(requirements,n.name);
  return locations.length?[{name:n.name,index:n.controlIndex,kind:control.kind,locations}]:[];
 });
}

/** Bounded advisory context, not executable locators or inferred steps.
 * Entry observations and one tester-attested outgoing relationship only.
 * Names must already occur exactly in the current tester instructions.
 * No raw URL, state fingerprint, arbitrary DOM content or assertion value.
 */
export async function getDiscoveryGenerationHints(workspace:string,siteURL:string,requirements:string):Promise<string[]>{
 let knowledge:Knowledge;
 try{knowledge=await readDiscoveryKnowledge(workspace,siteURL);}catch{return [];}
 // A truncated view can conceal conflicting evidence; fail closed.
 if(knowledge.truncated)return [];
 const now=Date.now(),source=requirements.slice(0,12000);
 const states=knowledge.states.filter(s=>fresh(s.observedAt,now)&&s.status==="observed");
 const byId=new Map(states.map(s=>[s.id,s]));
 const bySubject=new Map(states.map(s=>[s.id,subjects(s,source,now)]));
 const candidates:Array<{key:string;kind:string;hint:string;order:number}>=[];
 for(const state of states.filter(s=>s.entryPage)){
  for(const n of bySubject.get(state.id)??[]){
   candidates.push({key:"entry:"+n.name,kind:n.kind,order:n.locations[0],hint:JSON.stringify({
    control:n.name,observedKind:n.kind,context:"historical entry state",provenance:"tester-approved-name"
   })});
  }
 }
 for(const edge of knowledge.relationships){
  if(!edge.interaction||!fresh(edge.observedAt,now)||!fresh(edge.fromObservedAt,now))continue;
  const before=byId.get(edge.from),after=byId.get(edge.to);
  if(!before?.entryPage||!after)continue;
  const trigger=bySubject.get(before.id)?.find(n=>n.index===edge.interaction!.controlIndex&&n.kind===edge.interaction!.controlKind);
  if(!trigger)continue;
  for(const n of bySubject.get(after.id)??[]){
   if(n.name===trigger.name||!trigger.locations.some(i=>n.locations.some(j=>j>i+trigger.name.length-1)))continue;
   candidates.push({key:"after:"+trigger.name+"\0"+n.name,kind:n.kind,order:n.locations[0],hint:JSON.stringify({
    control:n.name,observedKind:n.kind,context:"historical subsequent state",previousControl:trigger.name,
    previousInteraction:"tester-attested click",provenance:"tester-approved-name"
   })});
  }
 }
 const groups=new Map<string,typeof candidates>();
 for(const item of candidates)groups.set(item.key,[...(groups.get(item.key)??[]),item]);
 return [...groups.values()].filter(items=>new Set(items.map(i=>i.kind)).size===1)
  .map(items=>items[0]).sort((a,b)=>a.order-b.order||a.key.localeCompare(b.key)).slice(0,MAX_HINTS).map(i=>i.hint);
}
