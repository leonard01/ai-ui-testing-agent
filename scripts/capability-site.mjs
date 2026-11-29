import {createServer} from "node:http";
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
const home=readFileSync(new URL("../tests/capabilities/site/index.html",import.meta.url),"utf8");
const native=readFileSync(new URL("../tests/capabilities/site/native.html",import.meta.url),"utf8");
const widgets=readFileSync(new URL("../tests/capabilities/site/widgets.html",import.meta.url),"utf8");
const details='<!doctype html><html lang="en"><meta charset="utf-8"><title>Details</title><h1>Details page</h1><p id="summary">Details ready</p><a href="/">Return to laboratory</a></html>';
export function createCapabilityServer(){
 return createServer((req,res)=>{
  const path=new URL(req.url,"http://127.0.0.1").pathname;
  if(req.method!=="GET"||!["/","/next","/native","/widgets","/sample.txt"].includes(path)){res.writeHead(404).end("Not found");return;}
  if(path==="/sample.txt"){res.writeHead(200,{"Content-Type":"text/plain; charset=utf-8","Content-Disposition":"attachment; filename=sample.txt","Cache-Control":"no-store"}).end("Synthetic capability fixture\n");return;}
  res.writeHead(200,{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","Content-Security-Policy":"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: 'self'; form-action 'self'; base-uri 'none'"});
  res.end(path==="/"?home:path==="/native"?native:path==="/widgets"?widgets:details);
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const port=Number(process.env.CAPABILITY_PORT??3200);
 if(!Number.isInteger(port)||port<1||port>65535)throw Error("Invalid CAPABILITY_PORT");
 createCapabilityServer().listen(port,"127.0.0.1",()=>console.log("Capability laboratory: http://127.0.0.1:"+port));
}
