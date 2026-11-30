import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { z } from "zod";
import { discoveryAccountSchema, discoveryFlowDraftSchema } from "./discovery-flow.js";

const scopeSchema = discoveryAccountSchema.pick({origin:true,environmentId:true}).strict();
const workspaceSchema = scopeSchema.extend({
  schemaVersion:z.literal(1),
  version:z.number().int().nonnegative().safe(),
  accounts:z.array(discoveryAccountSchema).max(100),
  flows:z.array(discoveryFlowDraftSchema).max(100),
}).strict().superRefine((value,ctx)=>{
  for (const [kind,records] of [["accounts",value.accounts],["flows",value.flows]] as const) {
    if (new Set(records.map(x=>x.id)).size!==records.length ||
        new Set(records.map(x=>x.name.toLowerCase())).size!==records.length)
      ctx.addIssue({code:z.ZodIssueCode.custom,path:[kind],message:"Duplicate identity or name"});
    if (records.some(x=>x.origin!==value.origin||x.environmentId!==value.environmentId))
      ctx.addIssue({code:z.ZodIssueCode.custom,path:[kind],message:"Scope mismatch"});
  }
  const accounts=new Set(value.accounts.map(a=>a.id));
  if(value.flows.some(f=>f.defaultAccountId&&!accounts.has(f.defaultAccountId)))
    ctx.addIssue({code:z.ZodIssueCode.custom,path:["flows"],message:"Default account is missing"});
});
const writeSchema = z.object({expectedVersion:z.number().int().nonnegative().safe(),workspace:workspaceSchema}).strict();
type Scope=z.infer<typeof scopeSchema>;
export type DiscoveryFlowWorkspace=z.infer<typeof workspaceSchema>;
const maxBytes=1024*1024;
export class DiscoveryFlowStorageError extends Error {
  constructor(public readonly status:400|409|500,message:string){super(message);}
}
function fileFor(root:string,scope:Scope){
  return join(resolve(root),"discovery-flows",createHash("sha256").update(JSON.stringify([scope.origin,scope.environmentId])).digest("hex")+".json");
}
function empty(scope:Scope):DiscoveryFlowWorkspace{
  return {...scope,schemaVersion:1,version:0,accounts:[],flows:[]};
}
async function read(root:string,scope:Scope):Promise<DiscoveryFlowWorkspace>{
  const file=fileFor(root,scope);
  try{
    const info=await stat(file);
    if(!info.isFile()||info.size>maxBytes)throw Error("Invalid size");
    const data=workspaceSchema.parse(JSON.parse(await readFile(file,"utf8")));
    if(data.origin!==scope.origin||data.environmentId!==scope.environmentId)throw Error("Scope mismatch");
    return data;
  }catch(error){
    if((error as NodeJS.ErrnoException)?.code==="ENOENT")return empty(scope);
    throw new DiscoveryFlowStorageError(500,"Saved discovery flow workspace is invalid or unavailable; not overwritten");
  }
}
export async function readDiscoveryFlowWorkspace(root:string,input:unknown){
  const parsed=scopeSchema.safeParse(input);
  if(!parsed.success)throw new DiscoveryFlowStorageError(400,"Invalid application or environment");
  return read(root,parsed.data);
}
// Single review-server process. Reject overlapping writes rather than silently losing edits.
// A future multi-process deployment needs an inter-process transaction/lock.
const busy=new Set<string>();
export async function saveDiscoveryFlowWorkspace(root:string,input:unknown){
  const parsed=writeSchema.safeParse(input);
  if(!parsed.success)throw new DiscoveryFlowStorageError(400,"Invalid discovery flow workspace; check names, scope and account references");
  const {workspace:proposed,expectedVersion}=parsed.data;
  const scope={origin:proposed.origin,environmentId:proposed.environmentId};
  const file=fileFor(root,scope);
  if(busy.has(file))throw new DiscoveryFlowStorageError(409,"Another discovery edit is in progress");
  busy.add(file);
  let temp:string|undefined;
  try{
    const current=await read(root,scope);
    if(current.version!==expectedVersion||proposed.version!==expectedVersion)
      throw new DiscoveryFlowStorageError(409,"Discovery workspace changed; reload before saving");
    const oldFlows=new Map(current.flows.map(f=>[f.id,f]));
    const oldAccounts=new Map(current.accounts.map(a=>[a.id,a]));
    const accounts=proposed.accounts.map(a=>{
      const old=oldAccounts.get(a.id);
      if(a.credentialRevision!==(old?.credentialRevision??1))
        throw new DiscoveryFlowStorageError(409,"Credential revision cannot be changed by draft editing");
      return a;
    });
    const flows=proposed.flows.map(f=>{
      const old=oldFlows.get(f.id);
      if(f.revision!==(old?.revision??1))
        throw new DiscoveryFlowStorageError(409,"Flow revision changed; reload before saving");
      return old&&JSON.stringify(old)!==JSON.stringify(f)?{...f,revision:f.revision+1}:f;
    });
    const next=workspaceSchema.parse({...proposed,version:current.version+1,accounts,flows});
    const bytes=JSON.stringify(next,null,2)+"\n";
    if(Buffer.byteLength(bytes)>maxBytes)throw new DiscoveryFlowStorageError(400,"Discovery workspace exceeds storage limit");
    await mkdir(join(resolve(root),"discovery-flows"),{recursive:true,mode:0o700});
    temp=file+"."+randomUUID()+".tmp";
    await writeFile(temp,bytes,{mode:0o600,flag:"wx"});
    await rename(temp,file);
    return next;
  }finally{
    if(temp)await rm(temp,{force:true}).catch(()=>{});
    busy.delete(file);
  }
}
