import * as T from 'three';
const ids=['wet_rock','dark_stone','lichen_rock','moss_rock','cave_mud','grit','pebbles','dirt','mud','trail'];
const loader=new T.TextureLoader();
function setTexture(t,color=false){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(color)t.colorSpace=T.SRGBColorSpace;return t;}
function stylize(image,id){
 const c=document.createElement('canvas');c.width=c.height=768;const g=c.getContext('2d',{willReadFrequently:true});
 const tmp=document.createElement('canvas');tmp.width=tmp.height=320;const ctx=tmp.getContext('2d');ctx.drawImage(image,0,0,320,320);
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(tmp,0,0,768,768);
 const im=g.getImageData(0,0,768,768),p=im.data,ground=['cave_mud','grit','pebbles','dirt','mud','trail'].includes(id);
 for(let i=0;i<p.length;i+=4){const r=p[i],b=p[i+2],gg=p[i+1],lum=.2126*r+.7152*gg+.0722*b;
   const tone=Math.max(0,Math.min(255,((lum-110)*.82+132))),soft=tone*.72+Math.round(tone/14)*14*.28;
   p[i]=soft+(r-lum)*.58+(ground?10:1);p[i+1]=soft+(gg-lum)*.58+(ground?2:3);p[i+2]=soft+(b-lum)*.58+(ground?-9:7);
 }g.putImageData(im,0,0);return setTexture(new T.CanvasTexture(c),true);
}
export async function loadMaterials(){
 const results=await Promise.all(ids.map(async id=>{
   const [c,n]=await Promise.all(['color','normal'].map(k=>loader.loadAsync('./textures/'+id+'_'+k+'.webp')));
   const color=stylize(c.image,id);c.dispose();return [id,{color,normal:setTexture(n)}];
 }));return Object.fromEntries(results);
}
export function surfaceMaterial(assets,primary,second,third,{roughness=.91,tint=0xffffff,normal=.24}={}){
 const a=assets[primary],b=assets[second],c=assets[third];
 const m=new T.MeshStandardMaterial({color:tint,map:a.color,normalMap:a.normal,normalScale:new T.Vector2(normal,normal),roughness,metalness:0,side:T.DoubleSide});
 m.onBeforeCompile=shader=>{
   shader.uniforms.caveTexB={value:b.color};shader.uniforms.caveTexC={value:c.color};shader.uniforms.caveGround={value:assets.cave_mud.color};shader.uniforms.caveGravel={value:assets.trail.color};
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 cavePos; varying vec3 caveN;').replace('#include <begin_vertex>','#include <begin_vertex>\n cavePos=position; caveN=normal;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 cavePos; varying vec3 caveN; uniform sampler2D caveTexB; uniform sampler2D caveTexC; uniform sampler2D caveGround; uniform sampler2D caveGravel;\nvec4 triCave(sampler2D t,vec3 p,vec3 w){return texture2D(t,p.zy)*w.x+texture2D(t,p.xz)*w.y+texture2D(t,p.xy)*w.z;}');
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
     vec3 w=pow(abs(normalize(caveN)),vec3(4.0)); w/=max(dot(w,vec3(1.0)),0.0001);
     vec3 p=cavePos*0.52;
     float f=sin(cavePos.z*.31+cavePos.x*.72)+.55*sin(cavePos.y*1.6+cavePos.z*.85);
     float j=sin(cavePos.z*.17-cavePos.y*.8)+.4*cos(cavePos.x*1.2+cavePos.z*.51);
     vec4 ca=triCave(map,p,w), cb=triCave(caveTexB,p*.81+vec3(.21,.41,.13),w), cc=triCave(caveTexC,p*1.15+vec3(.31,.11,.73),w);
     vec4 mixed=mix(ca,cb,smoothstep(-.4,.85,f)*.72);
     mixed=mix(mixed,cc,smoothstep(.15,1.1,j)*.56);
     float ground=smoothstep(.36,.88,normalize(caveN).y);
     vec4 soil=mix(texture2D(caveGround,p.xz),texture2D(caveGravel,p.xz*.78+vec2(.31,.22)),smoothstep(-.4,.8,f));
     mixed=mix(mixed,soil,ground*.92);
     mixed.rgb*=mix(.83,1.04,smoothstep(-.6,.8,j));
     diffuseColor*=mixed;
   `);
 };
 m.customProgramCacheKey=()=> 'cave-triplanar-v4';
 return m;
}
export function propMaterial(assets,id,color=0xffffff){const a=assets[id];return new T.MeshStandardMaterial({map:a.color,normalMap:a.normal,normalScale:new T.Vector2(.2,.2),color,roughness:.92,flatShading:false,side:T.DoubleSide});}
