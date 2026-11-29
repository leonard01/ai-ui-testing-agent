// Read-only initial inspection of public benchmark candidates.
// No model requests, credentials, form submission, clicks, or raw DOM exports.
import {writeFile} from "node:fs/promises";
import {chromium} from "playwright";
import {inspectApplication} from "../dist/inspect.js";
import {installBrowserRequestPolicy} from "../dist/browser-request-policy.js";
import {externalSites,externalInspectionVariants,externalReserveSites,checkExternalSiteSnapshot} from "./external-generation-sites.mjs";

// Independent diagnostic only: examine whether required controls are present
// outside the bounded production snapshot. Do not change the browser policy,
// expand the model context, or claim frame support from this diagnostic.
async function diagnose(site,browser){
 const origin=new URL(site.url).origin;
 const context=await browser.newContext({serviceWorkers:"block"});
 context.setDefaultNavigationTimeout(10000);
 const counters={allowedCrossOriginRequests:0,blockedCrossOriginRequests:0,blockedRequestKinds:{}};
 try{
  await installBrowserRequestPolicy(context,origin,counters);
  const page=await context.newPage();
  const response=await page.goto(site.url,{waitUntil:"domcontentloaded"});
  const sameOrigin=frame=>{try{return new URL(frame.url()).origin===origin;}catch{return false;}};
  if(!sameOrigin(page.mainFrame()))return {outcome:"ORIGIN-MISMATCH"};
  const frames=page.frames().filter(sameOrigin);
  const checks=[];
  for(const r of site.required){
   const role=r.kind==="select"?"combobox":r.kind;
   const counts=[];
   for(const frame of frames){
    let visible=0;
    for(const name of r.names){
     let target=frame.getByRole(role,{name,exact:true});
     if(r.kind==="textbox")target=target.or(frame.getByLabel(name,{exact:true})).or(frame.getByPlaceholder(name,{exact:true})).and(frame.locator("input,textarea,[contenteditable=true],[role=textbox]"));
     if(r.type)target=target.and(frame.locator("input[type="+r.type+"]"));
     const n=Math.min(await target.count(),50);
     for(let i=0;i<n;i++)if(await target.nth(i).isVisible()&&await target.nth(i).isEnabled())visible++;
    }
    counts.push(visible);
   }
   checks.push({topLevelMatches:counts[0]??0,sameOriginChildFrameMatches:counts.slice(1).reduce((sum,n)=>sum+n,0)});
  }
  return {outcome:"DIAGNOSTIC",httpStatus:response?.status()??null,frameCount:page.frames().length,sameOriginFrameCount:frames.length,blockedCrossOriginRequests:counters.blockedCrossOriginRequests,checks};
 }catch{return {outcome:"DIAGNOSTIC-ERROR",blockedCrossOriginRequests:counters.blockedCrossOriginRequests};}
 finally{await context.close();}
}
const browser=await chromium.launch();
const rows=[],diagnostics=[],variants=[],reserves=[];
async function inspect(site){
 try{return checkExternalSiteSnapshot(site,await inspectApplication(site.url,browser));}
 catch{return {id:site.id,outcome:"INSPECTION-ERROR",httpStatus:null};}
}
try{
 for(const site of externalSites){
  rows.push(await inspect(site));
  console.log(site.id,rows.at(-1).outcome);
 }
 const gaps=new Set(rows.filter(r=>r.outcome!=="INITIAL-CONTROLS-FOUND").map(r=>r.id));
 for(const site of externalSites.filter(s=>gaps.has(s.id)))diagnostics.push({id:site.id,...await diagnose(site,browser)});
 for(const site of externalInspectionVariants.filter(s=>gaps.has(s.parentId))){
  const result=await inspect(site);
  variants.push({...result,parentId:site.parentId});
  console.log(site.id,result.outcome);
 }
 for(const site of externalReserveSites){
  const result=await inspect(site);
  reserves.push(result);
  console.log(site.id,result.outcome);
 }
}finally{await browser.close();}
const report={mode:"initial-inspection-only",rows,diagnostics,variants,reserves};
await writeFile("external-site-preflight.json",JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify(report,null,2));
// A missing candidate is incomplete coverage, not a model failure.
if(rows.some(r=>r.outcome!=="INITIAL-CONTROLS-FOUND"))process.exitCode=1;
