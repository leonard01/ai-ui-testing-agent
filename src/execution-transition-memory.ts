import {createHash,randomUUID} from "node:crypto";
import {mkdir,readFile,rename,unlink,writeFile} from "node:fs/promises";
import {join} from "node:path";
import {z} from "zod";
import type {ApplicationDiscovery} from "./application-discovery.js";
import type {RunReport} from "./domain.js";
import {websiteOrigin} from "./site-storage.js";

const hash=(s:string)=>createHash("sha256").update(s).digest("hex");
const fingerprint=z.string().regex(/^[a-f0-9]{64}$/);
const time=z.string().max(32).refine(s=>Number.isFinite(Date.parse(s)));
const stateSchema=z.object({page:fingerprint,state:fingerprint,observedAt:time,
 controls:z.array(z.object({index:z.number().int().min(0).max(199),kind:z.string().regex(/^[a-z-]{1,40}$/),
 visible:z.boolean(),disabled:z.boolean(),nameFingerprint:fingerprint.optional()})).max(200)});
const transitionSchema=z.object({before:stateSchema,after:stateSchema,control:fingerprint,
 provenance:z.literal("successful-run-observation")});
const storeSchema=z.object({schemaVersion:z.literal(1),siteOrigin:z.string(),transitions:z.array(transitionSchema).max(32)});
export type ExecutionTransition=z.infer<typeof transitionSchema>;
const project=(r:ApplicationDiscovery)=>({page:r.pageFingerprint,state:r.stateFingerprint,observedAt:r.observedAt,
 controls:r.controls.map(c=>({index:c.index,kind:c.kind,visible:c.visible,disabled:c.disabled,...(c.nameFingerprint?{nameFingerprint:c.nameFingerprint}:{})}))});
/** Structural observations bracketing one exact button click. No inferred
 * causality, assertions, data values, raw URLs, names or executable paths.
 * Both captures must be complete and from the same approved origin.
 */
export function makeExecutionTransition(before:ApplicationDiscovery,after:ApplicationDiscovery,origin:string,name:string):ExecutionTransition|null{
 if(before.source!=="execution-dom-observation"||after.source!=="execution-dom-observation"||before.siteOrigin!==origin||after.siteOrigin!==origin||before.status!=="observed"||after.status!=="observed"||
    before.requestedPageFingerprint!==before.pageFingerprint||after.requestedPageFingerprint!==after.pageFingerprint||
    (before.pageFingerprint===after.pageFingerprint&&before.stateFingerprint===after.stateFingerprint)||
    Date.parse(before.observedAt)>Date.parse(after.observedAt)||!name||name.length>80)return null;
 const control=hash(origin+"\0"+name);
 const matches=before.controls.filter(c=>c.nameFingerprint===control&&c.visible&&!c.disabled);
 if(matches.length!==1||matches[0].kind!=="button")return null;
 const parsed=transitionSchema.safeParse({before:project(before),after:project(after),control,provenance:"successful-run-observation"});
 return parsed.success?parsed.data:null;
}
const key=(t:ExecutionTransition)=>JSON.stringify([t.before.page,t.before.state,t.control,t.after.page,t.after.state]);
/** Only publish after the entire approved run passes. Keep evidence separate
 * from human-attested discovery. This store is not consumed by generation yet.
 */
export async function recordExecutionTransitions(workspace:string,siteURL:string,report:RunReport,observations:ExecutionTransition[]):Promise<number>{
 if(report.status!=="passed"||!report.steps.length||report.steps.some(s=>s.status!=="passed"))return 0;
 const origin=websiteOrigin(siteURL),folder=join(workspace,"execution-transition-memory"),path=join(folder,hash(origin)+".json");
 const valid=observations.slice(0,4).flatMap(o=>{const r=transitionSchema.safeParse(o);return r.success?[r.data]:[];});
 if(!valid.length)return 0;
 let old:ExecutionTransition[]=[];
 try{
  const raw=await readFile(path,"utf8");
  if(raw.length>2_000_000)return 0;
  const data=storeSchema.safeParse(JSON.parse(raw));
  if(!data.success||data.data.siteOrigin!==origin)return 0;
  old=data.data.transitions;
 }catch(error){if((error as NodeJS.ErrnoException).code!=="ENOENT")return 0;}
 const merged=new Map([...valid,...old].reverse().map(t=>[key(t),t]));
 const transitions=[...merged.values()].sort((a,b)=>b.after.observedAt.localeCompare(a.after.observedAt)).slice(0,32);
 await mkdir(folder,{recursive:true});
 const temporary=path+"."+randomUUID()+".tmp";
 try{await writeFile(temporary,JSON.stringify({schemaVersion:1,siteOrigin:origin,transitions})+"\n",{mode:0o600});await rename(temporary,path);}
 finally{await unlink(temporary).catch(()=>{});}
 return valid.length;
}
