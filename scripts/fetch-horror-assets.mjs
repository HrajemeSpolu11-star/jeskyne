import {mkdir,readFile,writeFile} from 'node:fs/promises';
const manifest=JSON.parse(await readFile('assets/horror-assets.json','utf8'));
await mkdir('dist/models',{recursive:true});await mkdir('dist/textures',{recursive:true});
const installed={models:[],stylized:{}};
async function request(url,limit=20000){const r=await fetch(url,{signal:AbortSignal.timeout(limit)});if(!r.ok)throw Error('HTTP '+r.status);return r;}
await Promise.all(manifest.models.map(async m=>{const b=Buffer.from(await (await request(m.url)).arrayBuffer());if(b.length<20||b.length>8e6||b.toString('ascii',0,4)!=='glTF'||b.readUInt32LE(4)!==2||b.readUInt32LE(8)!==b.length)throw Error('Invalid GLB: '+m.id);await writeFile('dist/models/'+m.id+'.glb',b);installed.models.push(m.id);}));
function imageType(b){if(b.length<10000||b.length>24000000)return null;if(b[0]===137&&b.toString('ascii',1,4)==='PNG')return 'png';if(b[0]===255&&b[1]===216&&b[2]===255)return 'jpg';if(b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP')return 'webp';return null;}
async function texture(folder){
 // Public Google Drive folder published by the CC0 author. Only actual colour files, never previews.
 try{const html=await (await request('https://drive.google.com/embeddedfolderview?id='+folder.folder,10000)).text();
 const matches=[...html.matchAll(/id=["']entry-([A-Za-z0-9_-]+)["'][\s\S]*?class=["']flip-entry-title["'][^>]*>([^<]+)</gi)];
 const found=matches.find(m=>/(?:base.?colou?r|diffuse|albedo|_color|_colour)/i.test(m[2])&&/\.(?:png|jpe?g|webp)$/i.test(m[2]));
 if(!found)throw Error('No public colour file in folder listing');
 const r=await request('https://drive.usercontent.google.com/download?id='+found[1]+'&export=download&confirm=t',15000);
 const b=Buffer.from(await r.arrayBuffer()),ext=imageType(b);if(!ext)throw Error('Not a valid colour image');
 const file=folder.id+'.'+ext;await writeFile('dist/textures/'+file,b);installed.stylized[folder.id]={file,sourceName:found[2]};console.log('Installed original stylized texture: '+folder.id+' '+found[2]);
 }catch(e){console.warn('Optional stylized texture '+folder.id+': '+e.message+'; retained existing local material.');}
}
await Promise.all(manifest.stylized.map(texture));
installed.models.sort();await writeFile('dist/textures/horror-installed.json',JSON.stringify(installed,null,2));
console.log('Validated GLB assets: '+installed.models.length+'; original stylized textures: '+Object.keys(installed.stylized).length);
