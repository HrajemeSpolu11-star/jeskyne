import {mkdir,writeFile,readFile} from 'node:fs/promises';
const manifest=JSON.parse(await readFile('assets/materials.json','utf8'));
await mkdir('dist/textures',{recursive:true});
const jobs=manifest.flatMap(m=>Object.entries(m.files).map(([kind,url])=>({id:m.id,kind,url})));
async function download(j){
 for(let attempt=0;attempt<3;attempt++){try{
   const r=await fetch(j.url,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('HTTP '+r.status);
   const b=Buffer.from(await r.arrayBuffer());
   if(b.length<1000||b.length>12_000_000||b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP')throw Error('Invalid WebP');
   await writeFile('dist/textures/'+j.id+'_'+j.kind+'.webp',b);return;
 }catch(e){if(attempt===2)throw Error(j.id+' '+j.kind+': '+e.message);}}
}
for(let i=0;i<jobs.length;i+=5)await Promise.all(jobs.slice(i,i+5).map(download));
await writeFile('dist/textures/sources.json',JSON.stringify(manifest,null,2));
console.log('Verified '+jobs.length+' WebP maps from '+manifest.length+' CC0 materials');
