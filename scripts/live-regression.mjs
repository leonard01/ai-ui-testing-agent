import {randomGenerationCases,generationChecks} from "./random-generation-cases.mjs";
import {createServer} from "node:http";
import {createCapabilityServer} from "./capability-site.mjs";
import {capabilityCases,checkCapabilityDraft,auditCapabilityIdentity} from "./capability-generation-cases.mjs";
import {extendedCapabilityCases} from "./extended-capability-generation-cases.mjs";
import {externalGenerationCases,externalVariantGenerationCases} from "./external-generation-sites.mjs";
import {randomExternalGenerationCases,externalRandomCorpusVersion} from "./random-external-generation-cases.mjs";
import {readFile,mkdir,writeFile} from "node:fs/promises";
import {existsSync} from "node:fs";
import {loadEnvFile} from "node:process";
import {join} from "node:path";
import {randomUUID} from "node:crypto";
import {execFileSync} from "node:child_process";
import {setTimeout as delay} from "node:timers/promises";
import {pathToFileURL} from "node:url";

const catalogue=JSON.parse(await readFile(new URL("./live-regression-cases.json",import.meta.url),"utf8"));

export function classifyLocal(id,definition,report,states) {
  const actions=definition.steps.map(s=>s.action);
  const matches=(state,names,done)=>state && JSON.stringify(state.names)===JSON.stringify(names) && JSON.stringify(state.done)===JSON.stringify(done);
  const sequence=(expected)=>{let cursor=0;for(const state of states)if(cursor<expected.length&&matches(state,...expected[cursor]))cursor++;return cursor===expected.length;};
  const expected=id==="F01"?[[["Review report"],[]],[["Review report"],["Review report"]],[[],[]]]:id==="F02"||id==="F03"?[[["Alpha"],[]]]:id==="F04"?[[[],[]]]:null;
  if(!expected)return {outcome:"IE",reason:"No independent oracle"};
  if(report.status!=="passed")return {outcome:"EF",reason:"Runner did not pass",states};
  if(!states.length)return {outcome:"IE",reason:"No independent state evidence",states};
  const assertion=(text)=>actions.some(a=>a.kind==="assert-text"&&a.expected===text&&(a.match??"exact")==="exact");
  const visible=(text)=>actions.some(a=>a.kind==="assert-visible"&&a.target?.by==="text"&&a.target.value===text);
  const coverage=id==="F01"?assertion("1 task, 1 completed")&&assertion("0 tasks, 0 completed")&&visible("Review report"):id==="F04"?assertion("0 tasks, 0 completed"):visible("Alpha");
  if(!sequence(expected)||!matches(states.at(-1),...expected.at(-1))||!coverage)return {outcome:"FP",reason:"Passing runner did not satisfy independent state/explicit assertion checks",states};
  return {outcome:"IE",reason:"Primary state and assertion checks passed; draft fidelity and negative/edit variants still require independent review",states,primaryOraclePassed:true};
}

export function safeLocalPlan(definition,base) {
  return definition.steps.every(({action:a})=>{
    if(a.kind==="navigate")return a.url===base;
    if(a.kind==="fill")return ["Alpha","Review report"].includes(a.value);
    return ["click","check","uncheck","press","hover","assert-text","assert-visible","assert-count","assert-url"].includes(a.kind);
  });
}

// Independent hand-authored controls: never use model output to define expected behavior.
export function localControlCases(base) {
  const step=(kind,fields={})=>({kind,...fields});
  const role=(role,name)=>({by:"role",role,...(name?{name}:{})});
  const text=value=>({by:"text",value});
  const nav=step("navigate",{url:base});
  const fill=step("fill",{target:{by:"label",value:"Task"},value:"Alpha"});
  const add=step("click",{target:role("button","Add")});
  const visible=step("assert-visible",{target:text("Alpha"),provenance:"requirements"});
  const status=(expected,match="exact")=>step("assert-text",{target:role("status"),expected,match,provenance:"requirements"});
  const cases=[
    ["F02-valid",[nav,fill,add,visible],null,["Alpha"]],
    ["F02-wrong-name",[nav,fill,step("click",{target:role("button","Ad")}),visible],2,[]],
    ["F02-wrong-role",[nav,fill,step("click",{target:role("textbox","Add")}),visible],2,[]],
    ["F02-wrong-intent",[nav,fill,step("click",{target:{by:"intent",role:"button",value:"ADD"}}),visible],2,[]],
    ["F03-placeholder",[nav,step("fill",{target:{by:"placeholder",value:"Task"},value:"Alpha"}),add,visible],1,[]],
    ["F03-missing-label",[nav,step("fill",{target:{by:"label",value:"Nonexistent field"},value:"Alpha"}),add,visible],1,[]],
    ["F04-exact-short",[nav,status("0 tasks")],1,[]],
    ["F04-contains",[nav,status("0 tasks","contains")],null,[]],
    ["F04-exact-full",[nav,status("0 tasks, 0 completed")],null,[]],
  ];
  return cases.map(([id,actions,failAt,names])=>({id,failAt,names,definition:{schemaVersion:1,id,title:id,version:1,steps:actions.map((action,i)=>({id:"step"+(i+1),description:action.kind,action}))}}));
}
export function classifyControl(c,report,states) {
  if(!states.length)return {outcome:"IE",reason:"No independent fixture state"};
  const expectedState=states.every(s=>Array.isArray(s.names)&&Array.isArray(s.done))&&JSON.stringify(states.at(-1).names)===JSON.stringify(c.names)&&states.every(s=>s.done.length===0);
  // A failed negative must not briefly create an unintended task and then remove it.
  const noUnexpectedState=states.every(s=>s.names.every(n=>c.names.includes(n))&&s.names.length<=c.names.length);
  const steps=report.steps??[];
  const correctLength=steps.length===c.definition.steps.length;
  const correctVerdict=c.failAt===null?report.status==="passed"&&steps.every(s=>s.status==="passed"):
    report.status!=="passed"&&steps.slice(0,c.failAt).every(s=>s.status==="passed")&&
    steps[c.failAt]?.status===(c.id==="F04-exact-short"?"assertion-failed":"execution-error")&&steps.slice(c.failAt+1).every(s=>s.status==="skipped");
  return {outcome:expectedState&&noUnexpectedState&&correctLength&&correctVerdict?"CONTROL-PASS":"CONTROL-FAIL",states,runnerStatus:report.status};
}

// Synthetic local cases only: omit raw provider HTTP bodies, prompts and snapshots.
export function failureDetails(definition,report) {
  const index=(report.steps??[]).findIndex(s=>s.status!=="passed"&&s.status!=="skipped");
  if(index<0)return {runnerError:report.error??null};
  const step=report.steps[index];
  return {stepNumber:index+1,stepId:step.id,description:step.description,
    action:definition.steps.find(s=>s.id===step.id)?.action??null,
    status:step.status,error:step.error??null,expected:step.expected??null,observed:step.observed??null,
    locatorAlternatives:step.locatorAlternatives??null,assertionAlternatives:step.assertionAlternatives??null,
    ambiguity:step.ambiguity??null,blockedClick:step.blockedClick??null,
    elementSearchAvailable:step.elementSearchAvailable??false};
}
// Only fixed schema vocabulary and value types are safe for external diagnostics.
const diagnosticFields=new Set(["schemaVersion","id","title","version","steps","requirementNotes","requirementIds","memoryPrerequisite","description","action","kind","target","by","role","name","value","within","text","hasText","nth","expected","match","scope","provenance","key","url","rolePolicy","instructionCoverage","requirements","sourceUrl","sourceInstructions","workingInstructions","intent","selector","comparison","availability","issue"]);
const diagnosticEnum=(value,allowed)=>allowed.includes(value)?value:(value===undefined?null:"other");
const valueType=v=>v===null?"null":Array.isArray(v)?"array":typeof v;
const safeKeys=v=>v&&typeof v==="object"&&!Array.isArray(v)?Object.keys(v).slice(0,32).map(k=>diagnosticFields.has(k)?k:"[other]"):[];
function safeValidation(value){
  if(typeof value!=="string")return undefined;
  if(value==="Passed generator validation; human review required.")return value;
  return value.split("; ").slice(0,12).map(part=>{
    const m=part.match(/^([A-Za-z0-9_.\[\]]{1,160}): (unrecognized_keys|invalid_type|invalid_value|invalid_union|too_small|too_big|custom|invalid_format|invalid_enum_value|invalid_literal)(.*)$/);
    if(!m)return "[other validation]";
    const path=m[1].replace(/[A-Za-z_][A-Za-z0-9_]*/g,k=>diagnosticFields.has(k)||k==="test"?k:"[other]");
    const keys=m[2]==="unrecognized_keys"?m[3].match(/\(([^)]*)\)/)?.[1].split(", ").map(k=>diagnosticFields.has(k)?k:"[other]"):[];
    return path+": "+m[2]+(keys?.length?" ("+keys.join(", ")+")":"");
  }).join("; ");
}
export function responseShape(usage,{external=false}={}) {
  return (usage?.responseDiagnostics??[]).map(r=>{
    let parsed;try{parsed=JSON.parse(r.repairedJSON??r.raw??"");}catch{}
    const keys=external?safeKeys:v=>v&&typeof v==="object"&&!Array.isArray(v)?Object.keys(v):[];
    const actions=["navigate","click","hover","check","uncheck","select-option","press","fill","assert-text","assert-visible","assert-url","assert-count"];
    const strategies=["role","label","placeholder","text","intent","id","testid","css","xpath"];
    const roles=["button","textbox","checkbox","radio","combobox","heading","status","listitem","article","row","group","textarea","link"];
    const scopeShape=v=>({type:valueType(v),keys:keys(v),role:diagnosticEnum(v?.role,roles),textType:valueType(v?.text)});
    return {call:r.call,mode:r.mode,validation:external?safeValidation(r.validation):r.validation,accepted:r.accepted,
      finishReason:external?diagnosticEnum(r.finishReason,["stop","length","content_filter","tool_calls"]):r.finishReason,repairs:external?undefined:r.repairs,repairCount:r.repairs?.length??0,
      rootKeys:keys(parsed),
      stepKeys:Array.isArray(parsed?.steps)?parsed.steps.slice(0,100).map((s,i)=>({step:i+1,keys:keys(s),actionKind:diagnosticEnum(s?.action?.kind,actions),actionKeys:keys(s?.action),targetKeys:keys(s?.action?.target),targetBy:diagnosticEnum(s?.action?.target?.by,strategies),targetRole:diagnosticEnum(s?.action?.target?.role,roles),...("within" in (s?.action&&typeof s.action==="object"?s.action:{})?{actionScope:scopeShape(s.action.within)}:{}),...("within" in (s?.action?.target&&typeof s.action.target==="object"?s.action.target:{})?{targetScope:scopeShape(s.action.target.within)}:{})})):[]};
  });
}

export function shouldStopProvider(data) {
  return [401,403,429].includes(data.providerStatus)||["rate-limit","authentication","quota"].includes(data.category);
}
async function listen(server,port=0){await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(port,"127.0.0.1",resolve);});return "http://127.0.0.1:"+server.address().port;}
async function close(server){if(server?.listening)await new Promise(resolve=>server.close(resolve));}
async function api(base,path,body){const response=await fetch(base+path,{method:body===undefined?"GET":"POST",...(body===undefined?{}:{headers:{"content-type":"application/json"},body:JSON.stringify(body)}),signal:AbortSignal.timeout(240000)});return {status:response.status,data:await response.json()};}
export function redact(value){const key=process.env.GROQ_API_KEY?.trim();return JSON.stringify(value,(k,v)=>typeof v==="string"&&key?v.split(key).join("[REDACTED]"):v,2);}
// Original capability cases have a separate identity oracle; extended cases
// encode named-target requirements directly in their structural checks.
export function classifyGeneration(staticChecks,identityAudit,requiresIdentityAudit=false){
  return staticChecks?.passed===true&&(!requiresIdentityAudit||identityAudit?.passed===true)
    ?"GEN-VALID":"GEN-FIDELITY-FAIL";
}

// Schema acceptance alone cannot establish fidelity on external websites.
export function classifyExternalGeneration(staticChecks){
  if(staticChecks?.passed!==true&&staticChecks?.passed!==false)return "GEN-UNASSESSED";
  return classifyGeneration(staticChecks,null);
}

// Publish only indices of failed hand-authored expectations, never generated values.
export function summarizeExternalChecks(checks,expected){
  return {passed:checks.passed,missingCount:checks.issues.length,missingChecks:checks.issues.map(issue=>expected.indexOf(issue.missing)+1).filter(index=>index>0),scope:"Ordered expected actions and target descriptions; no runtime verification"};
}

// Do not simulate populated memory by manufacturing successful-run records.
export function generationMemoryCondition(args){
  const flags=args.filter(arg=>arg.startsWith("--memory-condition="));
  if(flags.length>1)throw Error("Choose exactly one memory condition");
  const condition=flags[0]?.slice("--memory-condition=".length)??"off";
  if(!["off","empty"].includes(condition))throw Error("Supported memory conditions: off, empty; populated requires verified memory evidence");
  if(condition==="empty"&&(!args.includes("--live")||!args.includes("--generation-only")||args.includes("--controls")))throw Error("Empty memory comparison requires generation-only live mode");
  return condition;
}

export async function main(){
  const args=process.argv.slice(2);
  const memoryCondition=generationMemoryCondition(args);
  const extended=args.includes("--capability-extended");
  const capability=args.includes("--capability")||extended;
  const focused=args.includes("--focused");
  if(focused&&(!capability||extended))throw Error("--focused requires the original --capability profile");
  if(extended&&args.includes("--capability"))throw Error("Choose one capability profile");
  const moduleByCase={C01:"locator",C02:"form",C03:"locator",C04:"locator",C05:"form",C06:"form",C07:"form",C08:"form",C09:"scope",C10:"scope",C11:"scope",C12:"scope",C13:"ambiguity",C14:"dynamic",C15:"assertion",C16:"ambiguity",C17:"navigation",C18:"workflow"};
  const externalRandomArg=args.find(a=>a.startsWith("--external-random="));
  const externalBenchmark=args.includes("--external-benchmark")||!!externalRandomArg;
  if(externalRandomArg&&args.some(a=>a.startsWith("--cases=")))throw Error("External randomized cases cannot be combined with --cases");
  if(externalBenchmark&&(!args.includes("--live")||!args.includes("--generation-only")||!args.includes("--external-generation")||capability||args.includes("--controls")||args.some(a=>a.startsWith("--random="))))throw Error("External benchmark requires explicit external generation-only live opt-in");
  const available=externalBenchmark?[...externalGenerationCases,...externalVariantGenerationCases]:extended?extendedCapabilityCases:capability?capabilityCases:catalogue.cases;
  if(args.includes("--list")){console.table(available.map(({id,title,mode})=>({id,title,mode})));return;}
  const controls=args.includes("--controls");
  if(controls&&args.includes("--live"))throw Error("Choose --controls or --live, not both");
  if(!controls&&!args.includes("--live"))throw Error("Explicit --live or --controls required; use --list to inspect catalogue");
  if(!controls&&existsSync(".env"))loadEnvFile(".env");
  if(!controls&&!process.env.GROQ_API_KEY?.trim())throw Error("Configure GROQ_API_KEY in local .env; never paste it into reports");
  const ids=args.find(a=>a.startsWith("--cases="))?.slice(8).split(",");
  const limit=Number(args.find(a=>a.startsWith("--limit="))?.slice(8)??4);
  const interval=Number(args.find(a=>a.startsWith("--interval-ms="))?.slice(14)??60000);
  if(!Number.isInteger(limit)||limit<1||limit>32||!Number.isFinite(interval)||interval<0)throw Error("Invalid limit/interval");
  if(ids?.some(id=>!available.some(c=>c.id===id)))throw Error("Unknown case ID");
  const generationOnly=args.includes("--generation-only");
  const randomArg=args.find(a=>a.startsWith("--random="));
  const seed=Number(args.find(a=>a.startsWith("--seed="))?.slice(7)??42);
  if(capability&&(!generationOnly||controls||randomArg))throw Error("Capability cases require --live --generation-only without --random");
  if(randomArg&&(!generationOnly||controls||ids))throw Error("Random cases require --live --generation-only without --cases");
  const selected=externalRandomArg?randomExternalGenerationCases(seed,Number(externalRandomArg.slice("--external-random=".length))):randomArg?randomGenerationCases(seed,Number(randomArg.slice(9))):available.filter(c=>!ids||ids.includes(c.id));
  const output=join("regression-history","live-"+new Date().toISOString().replace(/[:.]/g,"-")+"-"+randomUUID().slice(0,8));
  await mkdir(output,{recursive:true});
  let sha="unknown";try{sha=execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim();}catch{}
  const summary={sha,mode:controls?"deterministic-controls":generationOnly?"generation-only":"live",seed:randomArg||externalRandomArg?seed:null,externalRandomCorpusVersion:externalRandomArg?externalRandomCorpusVersion:null,capability,focused,extended,responsePolicy:process.env.GROQ_RESPONSE_POLICY??"default",reasoningEffort:process.env.GROQ_REASONING_EFFORT??"default",completionBudget:process.env.GROQ_MAX_COMPLETION_TOKENS??"default",model:process.env.GROQ_MODEL??"openai/gpt-oss-20b",memory:memoryCondition!=="off",memoryCondition,startedAt:new Date().toISOString(),rows:[],providerOperations:0};
  const persist=()=>writeFile(join(output,"summary.json"),redact(summary)+"\n");
  const states=[];
  const html=await readFile(new URL("../demo/index.html",import.meta.url),"utf8");
  // Harness-only observer of actual UI state after application event handlers.
  // Synchronous local delivery prevents loss when the runner closes its context.
  const probe='<script>(()=>{const record=()=>{const rows=[...document.querySelectorAll("ul li")];const x=new XMLHttpRequest();x.open("POST","/__harness_state",false);x.setRequestHeader("Content-Type","application/json");x.send(JSON.stringify({names:rows.map(r=>r.querySelector("span").textContent),done:rows.filter(r=>r.querySelector("input").checked).map(r=>r.querySelector("span").textContent),status:document.querySelector("[role=status]").textContent}));};record();for(const e of ["submit","change","click"])document.addEventListener(e,record);})();</script>';
  const fixture=createServer((req,res)=>{
    if(req.method==="POST"&&req.url==="/__harness_state"){let body="";req.on("data",chunk=>{body+=chunk;if(body.length>16000)req.destroy();});req.on("end",()=>{try{states.push(JSON.parse(body));res.writeHead(204).end();}catch{res.writeHead(400).end();}});return;}
    if(req.method==="GET"&&(req.url==="/"||req.url==="/index.html")){res.writeHead(200,{"Content-Type":"text/html"}).end(html+probe);return;}
    res.writeHead(404).end();
  });
  let review,capabilitySite;
  try{
    const local=(await listen(fixture))+"/";
    const capabilityBase=capability?(await listen(capabilitySite=createCapabilityServer()))+"/":null;
    const {createReviewServer}=await import("../dist/review-server.js");
    const {runTest}=await import("../dist/runner.js");
    const {assertInstructionCoverageReviewed}=await import("../dist/requirement-preservation.js");
    if(controls){
      summary.mode="deterministic-controls";
      for(const c of localControlCases(local)){
        states.length=0;
        const report=await runTest(c.definition,{baseURL:local,outputDir:join(output,c.id),timeoutMs:2000});
        const row={id:c.id,...classifyControl(c,report,states.slice())};summary.rows.push(row);await persist();console.log(c.id,row.outcome);
      }
      console.log("Evidence:",output);if(summary.rows.some(r=>r.outcome!=="CONTROL-PASS"))process.exitCode=1;return;
    }
    const workspace=join(output,"workspace");
    const {getApplicationMemory}=await import("../dist/application-memory.js");
    review=await createReviewServer(workspace,undefined,undefined,undefined,false,{experimentalMemory:memoryCondition==="empty"});
    const base=await listen(review);
    let stop=false;
    for(const c of selected){
      const row={id:c.id,title:c.title,...(externalRandomArg?{siteCaseId:c.siteCaseId,family:c.family}:{}),...(c.mode==="local"?{instructions:c.instructions,expected:c.expected??null}:{}),outcome:"IE",startedAt:new Date().toISOString()};
      summary.rows.push(row);
      try{
        if(stop||summary.providerOperations>=limit){row.reason="Not attempted: provider stop or operation limit";continue;}
        if(!c.instructions||!c.url){row.reason="Manual variant or exact live controls must be frozen before generation";continue;}
        if(c.mode!=="local"&&!args.includes("--external-generation")){row.reason="External generation opt-in not selected";continue;}
        if(summary.providerOperations)await delay(interval);
        const url=c.mode==="local"?(capabilityBase?(extended?new URL(c.fixturePath,capabilityBase).href:focused?new URL("focused?module="+moduleByCase[c.id],capabilityBase).href:capabilityBase):local):c.url;
        if(memoryCondition==="empty"&&(await getApplicationMemory(workspace,url)!==null||["control-memory","application-discovery","application-discovery-sequences","application-discovery-names"].some(dir=>existsSync(join(workspace,dir))))){row.reason="Unexpected persisted memory in empty condition";stop=true;continue;}
        summary.providerOperations++;
        const {status,data}=await api(base,"/api/generate",{baseURL:url,requirements:c.instructions,provider:"groq",useApplicationMemory:memoryCondition!=="off"});
        row.memorySuggestionCount=Array.isArray(data.memorySuggestions)?data.memorySuggestions.length:null;
        row.controlMemoryHintCount=Number.isInteger(data.controlMemoryHintCount)?data.controlMemoryHintCount:null;
        row.discoveryMemoryHintCount=Number.isInteger(data.discoveryMemoryHintCount)?data.discoveryMemoryHintCount:null;
        if(row.memorySuggestionCount>0||row.controlMemoryHintCount>0||row.discoveryMemoryHintCount>0){row.reason="Unexpected memory suggestion in off/empty condition";stop=true;continue;}
        row.httpStatus=status;row.generationAttempts=data.generationAttempts??data.attempts??null;
        row.usage=data.aiUsage?.summary??null;row.category=data.category??null;row.firstAttemptAccepted=data.generationAttempts===1&&status===200;
        const diagnostics=data.aiUsage?.responseDiagnostics??[];
        row.firstResponseClean=row.firstAttemptAccepted&&diagnostics.length===1&&diagnostics[0].accepted===true&&!(diagnostics[0].repairs?.length)&&!diagnostics[0].repairedJSON;row.providerCalls=data.aiUsage?.modelCalls??null;
        // Local-only evidence. External pages can contain arbitrary sensitive text:
        // retain summary metadata, not raw page/model payloads for external cases.
        row.responseShape=responseShape(data.aiUsage,{external:c.mode!=="local"});
        if(c.mode==="local"){row.generatedSteps=data.definition?.steps??null;row.coverageIssues=data.definition?.instructionCoverage?.entries?.filter(e=>e.issue||!e.stepIds?.length).map(e=>({id:e.id,issue:e.issue,availability:e.availability,stepIds:e.stepIds}))??null;row.validationProblems=data.problems??null;await writeFile(join(output,c.id+"-generation.json"),redact(data)+"\n");}
        if(status!==200||!data.definition){row.outcome=data.source==="inspection"?"UA":"GF";row.reason=c.mode==="local"?(data.error??"No definition"):"External generation failed; inspect privately in application";if(shouldStopProvider(data))stop=true;continue;}
        if(generationOnly){row.staticChecks=capability||externalBenchmark?checkCapabilityDraft(data.definition,c.expected,url):generationChecks(data.definition,c.expected);if(externalBenchmark&&row.staticChecks)row.staticChecks=summarizeExternalChecks(row.staticChecks,c.expected);if(capability&&!extended)row.identityAudit=auditCapabilityIdentity(c.id,data.definition);row.outcome=c.mode==="local"?classifyGeneration(row.staticChecks,row.identityAudit,capability&&!extended):classifyExternalGeneration(row.staticChecks);row.reason=row.outcome==="GEN-VALID"?"Generation checks passed; runtime behaviour not evaluated":row.outcome==="GEN-UNASSESSED"?"Schema accepted; independent fidelity oracle not supplied; runtime behaviour not evaluated":"Schema accepted but generation fidelity checks failed; runtime behaviour not evaluated";continue;}
        if(c.mode!=="local"){row.reason="Generated; external execution requires reviewed draft and independent oracle";continue;}
        if(data.diagnostics?.blockingCredentialSteps?.length||!safeLocalPlan(data.definition,url)){row.outcome="SR";row.reason="Unsafe or unsupported automated execution plan";continue;}
        try{assertInstructionCoverageReviewed(data.definition);}catch{row.outcome="SR";row.reason="Unresolved instruction coverage; no automatic acknowledgement";continue;}
        states.length=0;
        const report=await runTest(data.definition,{baseURL:url,outputDir:join(output,c.id),timeoutMs:5000});
        Object.assign(row,classifyLocal(c.id,data.definition,report,states.slice()));row.runnerStatus=report.status;if(report.status!=="passed")row.failure=failureDetails(data.definition,report);
      }catch(error){row.outcome="IE";row.reason=c.mode==="local"?String(error?.message??error):"External operation failed; inspect privately";stop=true;}
      finally{row.finishedAt=new Date().toISOString();await persist();console.log(c.id,row.outcome,row.reason??"");}
    }
  }finally{await close(review);await close(capabilitySite);await close(fixture);await persist();}
  console.log("Evidence:",output);
  if(summary.rows.some(r=>r.outcome!==(generationOnly?"GEN-VALID":"UP")))process.exitCode=1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error(e.message);process.exitCode=2;});
