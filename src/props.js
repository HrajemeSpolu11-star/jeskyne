import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {center,floorAt,walkBounds,ring} from './world.js';
const loader=new GLTFLoader(),draco=new DRACOLoader();
draco.setDecoderPath('./vendor/addons/libs/draco/gltf/');draco.setWorkerLimit(2);loader.setDRACOLoader(draco);loader.setMeshoptDecoder(MeshoptDecoder);
const ids=["rock_face_a","rock_chunk_a","boulder_large","earth_roots_a","pickaxe_old","stalagmite_tall","ribcage","skull_a","broken_cart","lantern"];
export async function loadProps(){
 const pairs=await Promise.all(ids.map(async id=>{try{
 const {scene}=await loader.loadAsync('./models/'+id+'.glb');scene.updateMatrixWorld(true);
 scene.traverse(o=>{if(o.isMesh){const convert=m=>new T.MeshLambertMaterial({color:m.color||0xffffff,map:m.map||null,vertexColors:!!o.geometry.attributes.color,side:m.side,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest||0});o.material=Array.isArray(o.material)?o.material.map(convert):convert(o.material);o.castShadow=false;o.receiveShadow=false;}});
 return [id,scene];
 }catch(e){console.error('Cave model '+id,e);return [id,null];}}));draco.dispose();return Object.fromEntries(pairs);
}
// All authored placement sizes are in metres, independent of source model coordinates.
export function dress(scene,props){
 const placed=[];
 function place(id,x,d,dimensions,rot=0,y=null){
  const source=props[id];if(!source)return;
  const obj=source.clone(true);obj.updateMatrixWorld(true);
  const box=new T.Box3().setFromObject(obj),size=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3());if(Math.min(size.x,size.y,size.z)<.00001)return;
  const pivot=new T.Group();obj.position.sub(c);pivot.add(obj);pivot.scale.set(dimensions[0]/size.x,dimensions[1]/size.y,dimensions[2]/size.z);
  pivot.rotation.y=rot;pivot.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(pivot);
  pivot.position.set(x,(y??floorAt(x,d))-.07-bounds.min.y,-d);pivot.userData.depth=d;scene.add(pivot);placed.push(pivot);return pivot;
 }
 // Real scan fragments at the blocked entrance. The existing collision and embedded slabs remain behind.
 place('rock_chunk_a',center(1.2)-1.15,1.2,[2.35,2.2,1.35],.65);
 place('rock_chunk_a',center(1.1)+1.15,1.1,[2.25,2.55,1.2],-1.1);
 place('boulder_large',center(2.0)+.10,2.0,[1.45,.76,1.05],.8);
 // Natural rock-face scans embedded in the shell, not free-floating props. Keep beyond walk envelope.
 for(const [d,side,a] of [[6,-1,3.8],[11,1,.6],[19,-1,3.8],[25,1,.6],[35,-1,3.8],[43,1,.6],[56,-1,3.8],[62,1,.6],[69,-1,3.8],[82,1,.6]]){
  // Ring coordinates: right lower wall ~ -0.5, left lower wall ~ 3.6.
  const p=ring(d,side>0?-.5:3.6),[l,r]=walkBounds(d),edge=side>0?r:l;
  const x=side>0?Math.max(p[0],edge+1.15):Math.min(p[0],edge-1.15);
  place('rock_face_a',x,d,[1.35,2.7,2.45],side>0?.25:Math.PI+.25,p[1]-.65);
 }
 function edge(d,side,clear=.8){const [l,r]=walkBounds(d);return side<0?l-clear:r+clear;}
 place('lantern',edge(5.5,-1,.12),5.5,[.25,.43,.25],.4);
 place('pickaxe_old',edge(12,1,.30),12,[.75,.15,.32],.6);
 place('broken_cart',edge(42,1,.9),42,[1.30,1.10,1.7],.5);
 place('ribcage',edge(62,-1,.52),62,[.72,.35,1.1],.9);
 place('skull_a',edge(62.5,-1,.30),62.5,[.23,.29,.26],1);
 for(const [d,side] of [[21,1],[27,-1],[57,1],[64,-1],[79,1]])place('stalagmite_tall',edge(d,side,1.02),d,[.55,1.55,.65],d);
 for(const [d,side] of [[16,-1],[49,1],[72,-1]]){const x=edge(d,side,1.0);place('earth_roots_a',x,d,[1.25,1.65,.8],side<0?.3:2.9,floorAt(x,d)+.5);}
 return {update(depth){for(const p of placed)p.visible=Math.abs(depth-p.userData.depth)<29;},count:placed.length};
}
