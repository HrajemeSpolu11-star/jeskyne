import {build} from "esbuild";
import {readFileSync,writeFileSync,mkdirSync,rmSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import {textureManifest,validJpeg} from "./src/texture-manifest.js";
const read=p=>readFileSync(p,"utf8");
const cache="node_modules/.cache/cave-photo-textures";
mkdirSync(cache,{recursive:true});
const entries=await Promise.all(textureManifest.map(async({key,url})=>{
  const file=cache+"/"+key+".jpg";let bytes;
  if(existsSync(file)){const b=readFileSync(file);if(validJpeg(b))bytes=b;}
  if(!bytes){
    let last;
    for(let i=0;i<2&&!bytes;i++){
      try{
        const r=await fetch(url,{signal:AbortSignal.timeout(25000),redirect:"error",headers:{"User-Agent":"Jeskyne-build/0.4.0"}});
        if(!r.ok)throw new Error("HTTP "+r.status);
        const b=Buffer.from(await r.arrayBuffer());
        if(!validJpeg(b))throw new Error("invalid JPEG");
        bytes=b;writeFileSync(file,b);
      }catch(e){last=e;}
    }
    if(!bytes)throw new Error("Required texture "+key+" failed: "+last);
  }
  console.log("Texture OK",key,bytes.length,"bytes SHA256",createHash("sha256").update(bytes).digest("hex"));
  return [key,"data:image/jpeg;base64,"+bytes.toString("base64")];
}));
const result=await build({entryPoints:["src/main.js"],bundle:true,minify:true,write:false,format:"iife",legalComments:"inline"});
rmSync("dist",{recursive:true,force:true});mkdirSync("dist",{recursive:true});
const html=read("index.html").replace("<!--textures-->",()=>'<script type="application/json" id="texture-assets">'+JSON.stringify(Object.fromEntries(entries))+'</script>').replace("<!--game-->",()=>"<script>/*! "+read("node_modules/three/LICENSE")+" */\n"+result.outputFiles[0].text+"</script>");
if(Buffer.byteLength(html)>24_000_000)throw new Error("Offline HTML exceeds asset budget");
writeFileSync("dist/index.html",html);writeFileSync("dist/Jeskyne-"+JSON.parse(read("package.json")).version+".html",html);
writeFileSync("dist/_headers","/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  X-Frame-Options: DENY\n  Cache-Control: no-cache\n");
console.log("Embedded",entries.length,"JPEG textures; HTML",Buffer.byteLength(html),"bytes");
