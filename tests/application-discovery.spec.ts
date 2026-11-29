import {test,expect} from "@playwright/test";
import {createServer,type Server} from "node:http";
import type {AddressInfo} from "node:net";
import {mkdtemp,readFile,readdir,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {createReviewServer} from "../src/review-server.js";
import {discoverApplication,discoveryLimits,saveApplicationDiscovery} from "../src/application-discovery.js";

async function listen(server:Server){
 await new Promise<void>(resolve=>server.listen(0,"127.0.0.1",resolve));
 return "http://127.0.0.1:"+(server.address() as AddressInfo).port;
}
async function close(server:Server){
 server.closeAllConnections();
 await new Promise<void>(resolve=>server.close(()=>resolve()));
}

test("independent discovery inventories a page, blocks writes and saves only structural fingerprints @sanity",async({browser,page})=>{
 const workspace=await mkdtemp(join(tmpdir(),"application-discovery-"));
 const received:string[]=[];
 const site=createServer((req,res)=>{
  received.push(req.method+" "+req.url);
  res.writeHead(200,{"Content-Type":"text/html"});
  res.end(`<!doctype html><title>Private fixture title</title>
   <h1>Fixture</h1><form action="/submit" method="post">
   <label>Private field label<input value="PRIVATE_VALUE"></label>
   <input type="password" value="PRIVATE_PASSWORD">
   <input type="hidden" value="PRIVATE_HIDDEN">
   <button>Save</button><button disabled>Disabled</button>
   <select><option value="PRIVATE_OPTION">Choice</option></select></form>
   <a href="/next?token=PRIVATE_TOKEN">Next</a><a href="https://example.test">External</a>
   <script>try{const x=new XMLHttpRequest();x.open("POST","/write",false);x.send("PRIVATE_BODY");}catch{}</script>`);
 });
 const url=await listen(site);
 let providerCalls=0;
 const review=await createReviewServer(workspace,browser,async()=>{providerCalls++;throw Error("Discovery must not invoke AI");});
 const base=await listen(review);
 try{
  await page.goto(base);
  await page.locator("#base-url").fill(url+"/");
  await page.getByRole("button",{name:"Discover application",exact:true}).click();
  await expect(page.locator("#discovery-status")).toContainText("Observation saved locally",{timeout:20000});
  expect(providerCalls).toBe(0);
  expect(received.some(s=>s.startsWith("POST "))).toBe(false);
  expect(received.some(s=>s.includes("/next")||s.includes("/submit"))).toBe(false);
  const root=join(workspace,"application-discovery");
  const folders=await readdir(root);
  expect(folders).toHaveLength(1);
  const folder=join(root,folders[0]),files=await readdir(folder);
  expect(files).toHaveLength(1);
  const raw=await readFile(join(folder,files[0]),"utf8");
  for(const privateValue of ["PRIVATE_VALUE","PRIVATE_PASSWORD","PRIVATE_HIDDEN","PRIVATE_OPTION","PRIVATE_TOKEN","PRIVATE_BODY","Private field label","Private fixture title"])expect(raw).not.toContain(privateValue);
  const report=JSON.parse(raw);
  expect(report.status).toBe("partial");
  expect(report.blockedRequests).toBeGreaterThan(0);
  expect(report.controls).toEqual(expect.arrayContaining([
    expect.objectContaining({tag:"input",kind:"input",inputType:"password",container:"form"}),
    expect.objectContaining({tag:"button",disabled:true}),
    expect.objectContaining({tag:"select",optionCount:1}),
    expect.objectContaining({kind:"link",link:{scope:"same-origin",destinationFingerprint:expect.stringMatching(/^[a-f0-9]{64}$/)}}),
    expect.objectContaining({kind:"link",link:{scope:"external"}})
  ]));
  expect(report.controls.some((c:any)=>c.inputType==="hidden")).toBe(false);
  await expect(page.locator("#discovery-summary")).toContainText("button: 2");
  await page.locator("#base-url").fill("https://other.test/");
  await expect(page.locator("#discovery-summary")).toBeHidden();
 }finally{
  await close(review);await close(site);await rm(workspace,{recursive:true,force:true});
 }
});

test("discovery reports limits and HTTP errors rather than implying complete knowledge",async({browser})=>{
 const site=createServer((req,res)=>{
  if(req.url==="/denied"){res.writeHead(403,{"Content-Type":"text/html"});res.end("<button>Not real</button>");return;}
  res.writeHead(200,{"Content-Type":"text/html"});
  res.end("<!doctype html>"+'<button>Repeated</button>'.repeat(discoveryLimits.controls+5)+"<iframe srcdoc='child'></iframe><div id='shadow'></div><script>document.querySelector('#shadow').attachShadow({mode:'open'}).innerHTML='<button>Hidden in shadow</button>'</script>");
 });
 const url=await listen(site);
 const workspace=await mkdtemp(join(tmpdir(),"discovery-limits-"));
 try{
  const result=await discoverApplication(url,browser);
  expect(result.status).toBe("partial");
  expect(result.controls).toHaveLength(discoveryLimits.controls);
  expect(result.frameCount).toBe(1);
  expect(result.openShadowRootCount).toBe(1);
  expect(result.limitations.join(" ")).toContain("Inventory limit reached");
  const denied=await discoverApplication(url+"/denied",browser);
  expect(denied.status).toBe("blocked");
  expect(denied.documentStatus).toBe(403);
  expect(denied.controls).toEqual([]);
  await expect(saveApplicationDiscovery(workspace,denied)).rejects.toThrow(/Only completed/);
 }finally{await close(site);await rm(workspace,{recursive:true,force:true});}
});
