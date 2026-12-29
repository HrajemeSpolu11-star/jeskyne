import {build} from "esbuild";
import {readFileSync,writeFileSync,mkdirSync,rmSync} from "node:fs";
const read=p=>readFileSync(p,"utf8");
const result=await build({entryPoints:["src/main.js"],bundle:true,minify:true,write:false,format:"iife",legalComments:"inline"});
rmSync("dist",{recursive:true,force:true});mkdirSync("dist",{recursive:true});
const html=read("index.html").replace("<!--game-->",()=>"<script>/*! "+read("node_modules/three/LICENSE")+" */\n"+result.outputFiles[0].text+"</script>");
writeFileSync("dist/index.html",html);writeFileSync("dist/Jeskyne-"+JSON.parse(read("package.json")).version+".html",html);
writeFileSync("dist/_headers","/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  X-Frame-Options: DENY\n  Cache-Control: no-cache\n");
