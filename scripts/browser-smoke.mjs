import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
const server=spawn(process.execPath,['scripts/serve.mjs'],{stdio:'inherit'});
let browser;
try{
 for(let i=0;i<40;i++){try{if((await fetch('http://127.0.0.1:4173/')).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.goto('http://127.0.0.1:4173/?qa=1',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__caveQA,{},{timeout:60000});
 await mkdir('qa-screens',{recursive:true});const results=[];
 for(const [name,d,yaw,pitch] of [['awakening',4.5,0,0],['collapse',4.5,Math.PI,0],['roots',5.5,.42,.18],['hall',21.5,-.35,.10],['mine',40,-.45,0],['deep-hall',59,.35,.08]]){
  const result=await page.evaluate(([d,a,p])=>window.__caveQA.view(d,a,p),[d,yaw,pitch]);results.push({name,...result});
  await page.screenshot({path:'qa-screens/'+name+'.jpg',type:'jpeg',quality:86});
  if(result.glError!==0||result.max<12||result.calls<1||result.triangles<100)throw Error('Unrendered scene: '+JSON.stringify(result));
 }
 await page.setViewportSize({width:480,height:270});await page.evaluate(()=>window.__caveQA.view(4.5,0,0));
 console.log('CAVE_JPEG_START '+(await page.screenshot({type:'jpeg',quality:55})).toString('base64')+' CAVE_JPEG_END');
 const report={results,errors,geology:await page.evaluate(()=>window.__caveQA.geology)};console.log(JSON.stringify(report));await writeFile('qa-screens/report.json',JSON.stringify(report,null,2));
 if(errors.length)throw Error(errors.join('\n'));
}finally{await browser?.close();server.kill();}
