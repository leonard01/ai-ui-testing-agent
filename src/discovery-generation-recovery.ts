import type {PageSnapshot} from "./inspect.js";
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const simpleTarget=(v:unknown):string|undefined=>{
 if(!object(v))return;
 if(v.by==="role"&&Object.keys(v).every(k=>["by","role","name"].includes(k)))return typeof v.name==="string"?v.name:undefined;
 if(v.by==="intent"&&Object.keys(v).every(k=>["by","role","value"].includes(k)))return typeof v.value==="string"?v.value:undefined;
 if(v.by==="text"&&Object.keys(v).every(k=>["by","value"].includes(k)))return typeof v.value==="string"?v.value:undefined;
};
/** Correct a named click on a historically observed link only when the
 * requested click prefix and draft click prefix both exactly match a
 * tester-attested path. Role-free intent re-resolves live at execution.
 * Never add steps, force a historical locator, or change explicit roles.
 */
export function recoverDiscoveryLinkRoles(value:unknown,requirements:string,snapshot:PageSnapshot,hints:readonly string[]){
 if(!object(value)||!Array.isArray(value.steps)||!hints.length)return {value,repairs:[] as string[]};
 // Do not automatically relax a role when the request contains explicit
 // negative or conditional action constraints, even after the click prefix.
 // This deliberately withholds some otherwise safe repairs rather than
 // interpreting arbitrary natural language as authorization.
 if(/\b(?:do not|don\u2019t|don\x27t|never|must not|should not|unless|only if|except|instead of|without)\b/i.test(requirements))return {value,repairs:[] as string[]};
 const steps=value.steps,first=steps[0];
 if(!object(first)||!object(first.action)||first.action.kind!=="navigate"||first.action.url!==snapshot.url)return {value,repairs:[] as string[]};
 // Deliberately accept only a prefix of simple positive click imperatives.
 // Compound/scoped/negative requests, omitted clicks and changed paths
 // remain advisory-only. Match full clause text against known names below.
 const clauses=requirements.trim().split(/\r?\n|(?<=[.!?])\s+|,\s*then\s+/i).map(s=>s.trim().replace(/\.$/,""));
 const requested:string[]=[];
 for(const clause of clauses){
  const match=/^(?:Click|click) (.+)$/.exec(clause);
  if(!match)break;
  requested.push(match[1]);
 }
 const evidence=hints.flatMap(raw=>{
  try{const h:unknown=JSON.parse(raw);return object(h)&&typeof h.control==="string"&&h.provenance==="tester-approved-name"?[h]:[];}catch{return [];}
 });
 const repairs:string[]=[];
 const prefix:string[]=[];
 let eligible=true;
 const updated=steps.map((step:unknown,i:number)=>{
  if(i===0||!eligible)return step;
  if(!object(step)||!object(step.action)||step.action.kind!=="click"){eligible=false;return step;}
  const action=step.action,target=action.target,name=simpleTarget(target);
  if(!name||requested[i-1]!==name){eligible=false;return step;}
  const history=[...prefix];prefix.push(name);
  if(!history.length||!object(target)||!(target.by==="role"||target.by==="intent")||
     typeof target.role!=="string")return step;
  // If the name already occurs on the initial page, current DOM evidence
  // may conflict with historical later-state knowledge. Leave unchanged.
  if(snapshot.controls.some(c=>c.name===name||c.visibleText===name))return step;
  const matches=evidence.filter(h=>h.control===name&&h.context==="historical subsequent state"&&
    h.previousInteraction==="tester-attested click"&&h.previousControl===history.at(-1)&&
    JSON.stringify(h.precedingControls??[])===JSON.stringify(history.slice(0,-1)));
  if(matches.length!==1||matches[0].observedKind!=="link")return step;
  // Links are not in the supported role enum. Resolve the approved name
  // at runtime rather than preserving a guessed (or invalid) role.
  repairs.push("discovery-link-intent:steps["+i+"].action.target");
  return {...step,action:{...action,target:{by:"intent",value:name}}};
 });
 return {value:repairs.length?{...value,steps:updated}:value,repairs};
}
