import * as T from 'three';
const ids=['wet_rock','dark_stone','lichen_rock','cave_mud','dirt'];
const loader=new T.TextureLoader();
function setTexture(t,color=false){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(color)t.colorSpace=T.SRGBColorSpace;return t;}
function stylize(image,id){
 const c=document.createElement('canvas');c.width=c.height=768;const g=c.getContext('2d',{willReadFrequently:true});
 const tmp=document.createElement('canvas');tmp.width=tmp.height=320;const ctx=tmp.getContext('2d');ctx.drawImage(image,0,0,320,320);
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(tmp,0,0,768,768);
 const im=g.getImageData(0,0,768,768),p=im.data,ground=['cave_mud','grit','pebbles','dirt','mud','trail'].includes(id);
 for(let i=0;i<p.length;i+=4){const r=p[i],b=p[i+2],gg=p[i+1],lum=.2126*r+.7152*gg+.0722*b;
   const tone=Math.max(0,Math.min(255,((lum-110)*.91+119))),soft=tone*.78+Math.round(tone/12)*12*.22;
   p[i]=soft+(r-lum)*.36+(ground?8:2);p[i+1]=soft+(gg-lum)*.36+(ground?2:1);p[i+2]=soft+(b-lum)*.36+(ground?-7:0);
 }g.putImageData(im,0,0);return setTexture(new T.CanvasTexture(c),true);
}
export async function loadMaterials(){
 const results=await Promise.all(ids.map(async id=>{
   const c=await loader.loadAsync('./textures/'+id+'_color.webp');
   const color=stylize(c.image,id);c.dispose();return [id,{color}];
 }));
 const a=Object.fromEntries(results);
 const installed=await fetch('./textures/horror-installed.json').then(r=>r.ok?r.json():null).catch(()=>null);
 // Use original colour maps as-is, no photographic stylization or recolouring.
 for(const [key,dest] of [['cliff005','wet_rock'],['cliff003','dark_stone'],['rockfloor','cave_mud']]){
  const item=installed?.stylized?.[key];if(!item)continue;
  try{const t=await loader.loadAsync('./textures/'+item.file);const c=document.createElement('canvas');c.width=c.height=1024;c.getContext('2d').drawImage(t.image,0,0,1024,1024);t.dispose();const g=c.getContext('2d',{willReadFrequently:true}),im=g.getImageData(0,0,c.width,c.height),p=im.data;for(let i=0;i<p.length;i+=4){const l=.2126*p[i]+.7152*p[i+1]+.0722*p[i+2];const shade=dest==='cave_mud'?.88:.94;p[i]=(l+(p[i]-l)*.42)*shade;p[i+1]=(l+(p[i+1]-l)*.42)*shade*1.025;p[i+2]=(l+(p[i+2]-l)*.42)*shade*1.06;}g.putImageData(im,0,0);a[dest].color.dispose();a[dest].color=setTexture(new T.CanvasTexture(c),true);a[dest].original=key;}catch(e){console.warn('Original map unavailable',key,e);}
 }return a;
}
export function surfaceMaterial(assets,primary,second,third,{tint=0xffffff}={}){
 const a=assets[primary];
 const m=new T.MeshLambertMaterial({color:tint,map:a.color,side:T.FrontSide});
 m.onBeforeCompile=shader=>{
   shader.uniforms.caveGround={value:assets.dirt.color};shader.uniforms.caveRoof={value:assets.dark_stone.color};
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 cavePos; varying vec3 caveN;').replace('#include <begin_vertex>','#include <begin_vertex>\n cavePos=position; caveN=normal;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 cavePos; varying vec3 caveN; uniform sampler2D caveGround; uniform sampler2D caveRoof;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
     vec3 n=normalize(caveN), w=pow(abs(n),vec3(5.0)); w/=max(dot(w,vec3(1.0)),.0001);
     vec3 p=cavePos*.26;
     // World coordinates preserve rock size even on wide chambers and uneven roofs.
     vec4 rockX=texture2D(map,p.zy),rockY=texture2D(map,p.xz),rockZ=texture2D(map,p.xy);
     vec4 stone=rockX*w.x+rockY*w.y+rockZ*w.z;
     vec4 soil=texture2D(caveGround,cavePos.xz*.54);
     vec4 roof=texture2D(caveRoof,cavePos.xz*.27);
     stone=mix(stone,roof,smoothstep(.35,.91,-n.y)*.78);
     float ground=smoothstep(.57,.91,n.y);
     diffuseColor*=mix(stone,soil,ground);
   `);
 };
 m.customProgramCacheKey=()=> 'cave-world-projection-v10';
 return m;
}
export function propMaterial(assets,id,color=0xffffff){return new T.MeshLambertMaterial({map:assets[id].color,color,side:T.DoubleSide});}
