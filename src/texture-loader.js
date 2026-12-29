import * as T from "three";
import {textureManifest} from "./texture-manifest.js";
export async function loadPhotoTextures(uniforms,renderer,onProgress=()=>{}){
  const node=document.getElementById("texture-assets");
  if(!node)throw new Error("Chybí balík obrazových textur");
  const data=JSON.parse(node.textContent),loader=new T.TextureLoader();
  let loaded=0;const created=[];
  const settled=await Promise.allSettled(textureManifest.map(async({key})=>{
    if(typeof data[key]!=="string"||!data[key].startsWith("data:image/jpeg;base64,"))throw new Error("Chybí textura "+key);
    const t=await loader.loadAsync(data[key]);created.push(t);
    if(!t.image||t.image.width!==1024||t.image.height!==1024)throw new Error("Neplatný rozměr "+key);
    t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
    t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    t.colorSpace=T.NoColorSpace;t.needsUpdate=true;
    onProgress(++loaded,textureManifest.length);
    return [key,t];
  }));
  const failure=settled.find(x=>x.status==="rejected");
  if(failure){created.forEach(t=>t.dispose());throw failure.reason;}
  for(const entry of settled){const [key,t]=entry.value;uniforms[key].value.dispose();uniforms[key].value=t;}
  uniforms.photosReady.value=1;
  node.remove();
  return loaded;
}
