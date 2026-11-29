import { createHash, randomUUID } from "node:crypto";
import { mkdir, rename, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { ApplicationDiscovery } from "./application-discovery.js";

const fingerprint=/^[a-f0-9]{64}$/;
export const MAX_GUIDED_CAPTURES=20;

interface StateReference {
 pageFingerprint:string;
 stateFingerprint:string;
}
interface CaptureReference extends StateReference {
 capture:number;
 observedAt:string;
 status:"observed"|"partial";
}
interface ObservedRelationship {
 from:StateReference;
 to:StateReference;
 fromCapture:number;
 toCapture:number;
 kind:"same-url-structural-change"|"different-url-observed";
 evidence:"consecutive-human-captures";
}
export interface DiscoverySequence {
 schemaVersion:1;
 source:"guided-capture-order";
 siteOrigin:string;
 /** Random evidence identifier; never the live browser session ID. */
 evidenceId:string;
 captures:CaptureReference[];
 relationships:ObservedRelationship[];
}
export function newDiscoverySequence(siteOrigin:string):DiscoverySequence{
 const url=new URL(siteOrigin);
 if(!["http:","https:"].includes(url.protocol)||url.origin!==siteOrigin||url.username||url.password)
  throw Error("Invalid application scope.");
 return {schemaVersion:1,source:"guided-capture-order",siteOrigin,evidenceId:randomUUID(),captures:[],relationships:[]};
}
const ref=(r:StateReference):StateReference=>({pageFingerprint:r.pageFingerprint,stateFingerprint:r.stateFingerprint});

/** Only persisted, explicitly captured observations qualify. A failed or
 * unsaved capture creates a gap (capture numbers must be consecutive).
 * This records order, NOT a causal action, direct transition, or runnable path.
 * Multiple unobserved states/actions may have occurred between captures.
 */
export function appendDiscoveryCapture(sequence:DiscoverySequence,report:ApplicationDiscovery,capture:number):DiscoverySequence{
 if(report.source!=="guided-dom-observation"||report.siteOrigin!==sequence.siteOrigin||
    !["observed","partial"].includes(report.status)||
    !fingerprint.test(report.pageFingerprint)||!fingerprint.test(report.stateFingerprint??"")||
    !Number.isInteger(capture)||capture<1||capture>MAX_GUIDED_CAPTURES||
    !Number.isFinite(Date.parse(report.observedAt)))
  throw Error("Invalid guided observation reference.");
 const previous=sequence.captures.at(-1);
 if(previous&&capture<=previous.capture)throw Error("Capture order must increase.");
 const next:CaptureReference={pageFingerprint:report.pageFingerprint,stateFingerprint:report.stateFingerprint!,
   capture,observedAt:report.observedAt,status:report.status as CaptureReference["status"]};
 const relationships=[...sequence.relationships];
 if(previous&&previous.capture+1===capture&&
    (previous.pageFingerprint!==next.pageFingerprint||previous.stateFingerprint!==next.stateFingerprint)){
  relationships.push({from:ref(previous),to:ref(next),fromCapture:previous.capture,toCapture:capture,
   kind:previous.pageFingerprint===next.pageFingerprint?"same-url-structural-change":"different-url-observed",
   evidence:"consecutive-human-captures"});
 }
 return {...sequence,captures:[...sequence.captures,next],relationships};
}

/** One bounded, atomically replaced evidence file per guided sequence.
 * Kept separate from individual page observations and generation memory.
 */
export async function saveDiscoverySequence(workspace:string,sequence:DiscoverySequence):Promise<void>{
 if(!/^[a-f0-9-]{36}$/.test(sequence.evidenceId))throw Error("Invalid discovery evidence ID.");
 const scope=createHash("sha256").update(sequence.siteOrigin).digest("hex");
 const folder=join(workspace,"application-discovery-sequences",scope);
 await mkdir(folder,{recursive:true});
 const path=join(folder,sequence.evidenceId+".json"),temporary=path+"."+randomUUID()+".tmp";
 try{await writeFile(temporary,JSON.stringify(sequence,null,2)+"\n",{mode:0o600});await rename(temporary,path);}
 finally{await unlink(temporary).catch(()=>{});}
}
