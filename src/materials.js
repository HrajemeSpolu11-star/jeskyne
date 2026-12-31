import * as T from 'three';
const ids=['wet_rock','dark_stone','lichen_rock','cave_mud'];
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
  try{const t=await loader.loadAsync('./textures/'+item.file);const c=document.createElement('canvas');c.width=c.height=1024;c.getContext('2d').drawImage(t.image,0,0,1024,1024);t.dispose();a[dest].color.dispose();a[dest].color=setTexture(new T.CanvasTexture(c),true);a[dest].original=key;}catch(e){console.warn('Original map unavailable',key,e);}
 }return a;
}
export function surfaceMaterial(assets,primary,second,third,{tint=0xffffff}={}){
 const a=assets[primary],b=assets[second];
 const m=new T.MeshLambertMaterial({color:tint,map:a.color,side:T.FrontSide});
 m.onBeforeCompile=shader=>{
   shader.uniforms.caveTexB={value:b.color};shader.uniforms.caveGround={value:assets.cave_mud.color};
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 cavePos; varying vec3 caveN; varying float caveBlend;').replace('#include <begin_vertex>','#include <begin_vertex>\n cavePos=position; caveN=normal; caveBlend=.5+.5*sin(position.z*.46+position.x*.63+position.y*1.4);');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 cavePos; varying vec3 caveN; varying float caveBlend; uniform sampler2D caveTexB; uniform sampler2D caveGround;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    vec4 stone=mix(texture2D(map,vMapUv),texture2D(caveTexB,vMapUv*.76+vec2(.31,.17)),smoothstep(.1,.9,caveBlend)*.32);
    vec4 soil=texture2D(caveGround,cavePos.xz*.72);
    float ground=smoothstep(.43,.88,normalize(caveN).y);
    diffuseColor*=mix(stone,soil,ground*.89);
   `);
 };
 m.customProgramCacheKey=()=> 'cave-lambert-v7';
 return m;
}
export function propMaterial(assets,id,color=0xffffff){return new T.MeshLambertMaterial({map:assets[id].color,color,side:T.DoubleSide});}
