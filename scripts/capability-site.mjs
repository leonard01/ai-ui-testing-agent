import {createServer} from "node:http";
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
const home=readFileSync(new URL("../tests/capabilities/site/index.html",import.meta.url),"utf8");
const native=readFileSync(new URL("../tests/capabilities/site/native.html",import.meta.url),"utf8");
const widgets=readFileSync(new URL("../tests/capabilities/site/widgets.html",import.meta.url),"utf8");
const interactions=readFileSync(new URL("../tests/capabilities/site/interactions.html",import.meta.url),"utf8");
const contexts=readFileSync(new URL("../tests/capabilities/site/contexts.html",import.meta.url),"utf8");
function frame(level){
 const label=level==="outer"?"Outer":level==="nested"?"Nested":"Sandbox";
 const child=level==="outer"?'<iframe title="Nested fixture frame" src="/frame?level=nested"></iframe>':"";
 return '<!doctype html><html lang="en"><meta charset="utf-8"><title>Fixture frame</title><button id="frame-action">'+label+' frame action</button><output id="frame-status" role="status">Not clicked</output>'+child+'<script>document.getElementById("frame-action").onclick=()=>{const message=document.getElementById("frame-action").textContent;document.getElementById("frame-status").textContent=message;parent.postMessage(message,"*")};</script></html>';
}
const details='<!doctype html><html lang="en"><meta charset="utf-8"><title>Details</title><h1>Details page</h1><p id="summary">Details ready</p><a href="/">Return to laboratory</a></html>';
export function createCapabilityServer(){
 return createServer((req,res)=>{
  const url=new URL(req.url,"http://127.0.0.1");
  const path=url.pathname;
  if(req.method!=="GET"||!["/","/next","/native","/widgets","/interactions","/contexts","/frame","/sample.txt"].includes(path)){res.writeHead(404).end("Not found");return;}
  if(path==="/sample.txt"){res.writeHead(200,{"Content-Type":"text/plain; charset=utf-8","Content-Disposition":"attachment; filename=sample.txt","Cache-Control":"no-store"}).end("Synthetic capability fixture\n");return;}
  res.writeHead(200,{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","Content-Security-Policy":"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: 'self'; frame-src 'self'; form-action 'self'; base-uri 'none'"});
  res.end(path==="/"?home:path==="/native"?native:path==="/widgets"?widgets:path==="/interactions"?interactions:path==="/contexts"?contexts:path==="/frame"?frame(["outer","nested","sandbox"].includes(url.searchParams.get("level"))?url.searchParams.get("level"):"nested"):details);
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const port=Number(process.env.CAPABILITY_PORT??3200);
 if(!Number.isInteger(port)||port<1||port>65535)throw Error("Invalid CAPABILITY_PORT");
 createCapabilityServer().listen(port,"127.0.0.1",()=>console.log("Capability laboratory: http://127.0.0.1:"+port));
}
