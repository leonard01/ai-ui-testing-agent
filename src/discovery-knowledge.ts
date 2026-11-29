import { createHash } from "node:crypto";
import { open, readdir } from "node:fs/promises";
import { constants } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { ensureAllowedNavigation } from "./inspect.js";

const hash=(value:string)=>createHash("sha256").update(value).digest("hex");
const fingerprint=z.string().regex(/^[a-f0-9]{64}$/);
const timestamp=z.string().max(32).refine(v=>Number.isFinite(Date.parse(v)));
const knownKinds=new Set(["button","link","checkbox","radio","combobox","listbox","option","textbox","searchbox","slider","spinbutton","switch","tab","tabpanel","menu","menuitem","tree","treeitem","grid","gridcell","row","list","listitem","article","group","dialog","alertdialog","status","alert","tooltip","heading","progressbar","navigation","region","img","table","input","select","textarea","summary","details","editable","output","progress","meter"]);
const controlSchema=z.object({
 index:z.number().int().min(0).max(199),kind:z.string().max(128).transform(v=>knownKinds.has(v)?v:"other"),
 visible:z.boolean(),disabled:z.boolean(),editable:z.boolean(),
 nameFingerprint:fingerprint.optional(),optionCount:z.number().int().nonnegative().optional(),
 link:z.object({scope:z.enum(["same-origin","external","unsupported"]),destinationFingerprint:fingerprint.optional()}).optional(),
});
const observationSchema=z.object({
 schemaVersion:z.literal(1),siteOrigin:z.string(),source:z.enum(["read-only-dom-observation","guided-dom-observation"]),
 pageFingerprint:fingerprint,stateFingerprint:fingerprint.optional(),requestedPageFingerprint:fingerprint,
 observedAt:timestamp,status:z.enum(["observed","partial"]),controls:z.array(controlSchema).max(200),
 scannedNodes:z.number().int().min(0).max(2000),
});
const stateRef=z.object({pageFingerprint:fingerprint,stateFingerprint:fingerprint});
const captureNumber=z.number().int().min(1).max(20);
const sequenceSchema=z.object({
 schemaVersion:z.literal(1),source:z.literal("guided-capture-order"),siteOrigin:z.string(),
 evidenceId:z.string().regex(/^[a-f0-9-]{36}$/),
 captures:z.array(stateRef.extend({capture:captureNumber,status:z.enum(["observed","partial"]),observedAt:timestamp})).max(20),
 relationships:z.array(z.object({
  from:stateRef,to:stateRef,fromCapture:captureNumber,toCapture:captureNumber,
  kind:z.enum(["same-url-structural-change","different-url-observed"]),evidence:z.literal("consecutive-human-captures"),
  interaction:z.object({kind:z.literal("click"),controlIndex:z.number().int().min(0).max(199),controlKind:z.enum(["button","link"]),
   nameFingerprint:fingerprint,provenance:z.literal("tester-attested")}).optional(),
 })).max(19),
});
const MAX_FILES=100,MAX_FILE_BYTES=256*1024;
async function readBounded(folder:string,pattern:RegExp){
 let names:string[];
 try{names=(await readdir(folder,{withFileTypes:true})).filter(e=>e.isFile()&&pattern.test(e.name)).map(e=>e.name).sort();}
 catch(error){if((error as NodeJS.ErrnoException).code==="ENOENT")return {rows:[],truncated:false,invalid:0};throw error;}
 const rows:Array<{name:string;data:unknown}>=[];
 let invalid=0;
 for(const name of names.slice(0,MAX_FILES)){
  try{
   // Only bounded regular files, never follow symlinks where supported.
   const fd=await open(join(folder,name),constants.O_RDONLY|(constants.O_NOFOLLOW??0));
   try{
    const stat=await fd.stat();
    if(!stat.isFile()||stat.size>MAX_FILE_BYTES)throw Error("Invalid observation file");
    const buffer=Buffer.alloc(MAX_FILE_BYTES+1);
    const {bytesRead}=await fd.read(buffer,0,buffer.length,0);
    if(bytesRead>MAX_FILE_BYTES)throw Error("Observation too large");
    rows.push({name,data:JSON.parse(buffer.subarray(0,bytesRead).toString("utf8"))});
   }finally{await fd.close();}
  }catch{invalid++;}
 }
 return {rows,truncated:names.length>MAX_FILES,invalid};
}

/** Read-only, bounded, origin-scoped projection. Never return raw stored
 * objects, free text, browser session information or arbitrary file paths.
 * Existing fingerprints are pseudonymous identifiers, not anonymisation.
 */
export async function readDiscoveryKnowledge(workspace:string,baseURL:string){
 const base=ensureAllowedNavigation(baseURL,new URL(baseURL));
 const scope=hash(base.origin);
 const [observations,sequences]=await Promise.all([
  readBounded(join(workspace,"application-discovery",scope),/^[a-f0-9]{64}(?:-guided-[a-f0-9]{64})?\.json$/),
  readBounded(join(workspace,"application-discovery-sequences",scope),/^[a-f0-9-]{36}\.json$/),
 ]);
 let invalid=observations.invalid+sequences.invalid,unavailableRelationships=0;
 const states: Array<z.infer<typeof observationSchema> & {id:string;entryPage:boolean}>=[];
 for(const row of observations.rows){
  const parsed=observationSchema.safeParse(row.data);
  if(!parsed.success){invalid++;continue;}
  const v=parsed.data;
  const guided=v.source==="guided-dom-observation";
  const expected=guided?v.pageFingerprint+"-guided-"+v.stateFingerprint+".json":v.pageFingerprint+".json";
  if(v.siteOrigin!==base.origin||v.requestedPageFingerprint!==v.pageFingerprint||row.name!==expected||
     (guided&&!v.stateFingerprint)||new Set(v.controls.map(c=>c.index)).size!==v.controls.length){invalid++;continue;}
  states.push({...v,id:row.name.slice(0,-5),entryPage:v.pageFingerprint===hash(base.href)});
 }
 const byState=new Map(states.filter(v=>v.source==="guided-dom-observation").map(v=>[v.pageFingerprint+"-guided-"+v.stateFingerprint,v]));
 const key=(r:z.infer<typeof stateRef>)=>r.pageFingerprint+"-guided-"+r.stateFingerprint;
 const relationships:Array<{from:string;to:string;kind:"same-url-structural-change"|"different-url-observed";evidence:"consecutive-human-captures";interaction?:{kind:"click";controlIndex:number;controlKind:"button"|"link";nameFingerprint:string;provenance:"tester-attested"}}>=[];
 let validSequences=0;
 for(const row of sequences.rows){
  const parsed=sequenceSchema.safeParse(row.data);
  if(!parsed.success||parsed.data.siteOrigin!==base.origin||row.name!==parsed.data.evidenceId+".json"){invalid++;continue;}
  const s=parsed.data;
  if(s.captures.some((c,i)=>i>0&&c.capture<=s.captures[i-1].capture)){invalid++;continue;}
  validSequences++;
  for(const edge of s.relationships){
   const from=key(edge.from),to=key(edge.to),before=byState.get(from),after=byState.get(to);
   const first=s.captures.find(c=>c.capture===edge.fromCapture),second=s.captures.find(c=>c.capture===edge.toCapture);
   if(!before||!after||!first||!second||key(first)!==from||key(second)!==to||edge.toCapture!==edge.fromCapture+1||from===to||
     edge.kind!==(edge.from.pageFingerprint===edge.to.pageFingerprint?"same-url-structural-change":"different-url-observed")){
    unavailableRelationships++;continue;
   }
   const interaction=edge.interaction;
   if(interaction&&!before.controls.some(c=>c.index===interaction.controlIndex&&c.kind===interaction.controlKind&&
    c.nameFingerprint===interaction.nameFingerprint&&c.visible&&!c.disabled)){
    unavailableRelationships++;continue;
   }
   relationships.push({from,to,kind:edge.kind,evidence:edge.evidence,...(interaction?{interaction}:{})});
  }
 }
 states.sort((a,b)=>b.observedAt.localeCompare(a.observedAt)||a.id.localeCompare(b.id));
 return {siteOrigin:base.origin,states,relationships,validSequences,invalid,unavailableRelationships,
  truncated:observations.truncated||sequences.truncated,limitPerFileType:MAX_FILES};
}
