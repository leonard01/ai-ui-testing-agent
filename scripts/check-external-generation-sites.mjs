// Read-only initial inspection of public benchmark candidates.
// No model requests, credentials, form submission, clicks, or raw DOM exports.
import {writeFile} from "node:fs/promises";
import {chromium} from "playwright";
import {inspectApplication} from "../dist/inspect.js";
import {externalSites,checkExternalSiteSnapshot} from "./external-generation-sites.mjs";

const browser=await chromium.launch();
const rows=[];
try{
 for(const site of externalSites){
  try{
   const snapshot=await inspectApplication(site.url,browser);
   rows.push(checkExternalSiteSnapshot(site,snapshot));
  }catch{
   // Exception messages can contain URLs, private values or page text.
   rows.push({id:site.id,outcome:"INSPECTION-ERROR",httpStatus:null});
  }
  console.log(site.id,rows.at(-1).outcome);
 }
}finally{await browser.close();}
await writeFile("external-site-preflight.json",JSON.stringify({mode:"initial-inspection-only",rows},null,2)+"\n");
console.log(JSON.stringify(rows,null,2));
// A missing candidate is incomplete coverage, not a model failure.
if(rows.some(r=>r.outcome!=="INITIAL-CONTROLS-FOUND"))process.exitCode=1;
