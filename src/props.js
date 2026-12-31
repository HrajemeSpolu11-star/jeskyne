import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {center,floorAt,walkBounds,supportAt,registerObstacle,ceilingAt,legal} from './world.js';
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
// Footprint-aware placement; no wall-hanging cart or unattached floating models.
export function dress(scene,props){
 const placed=[];
 function place(id,d,side,dimensions,rot=0,blocking=false){
  const source=props[id];if(!source)return;
  const obj=source.clone(true);obj.updateMatrixWorld(true);
  const box=new T.Box3().setFromObject(obj),size=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3());
  if(![size.x,size.y,size.z].every(v=>Number.isFinite(v)&&v>.00001))return;
  const pivot=new T.Group();obj.position.sub(c);pivot.add(obj);pivot.scale.set(dimensions[0]/size.x,dimensions[1]/size.y,dimensions[2]/size.z);
  pivot.rotation.y=rot;pivot.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(pivot),s=bounds.getSize(new T.Vector3());
  const radius=Math.max(s.x,s.z)*.5,collisionRadius=Math.hypot(s.x,s.z)*.5;
  for(const delta of [0,.5,-.5,1,-1,1.5,-1.5,2,-2]){
   const dd=d+delta,[l,r]=walkBounds(dd),edge=side<0?l:r;
   for(const margin of [.12,.3,.5,.75,1]){
    const x=edge-side*(radius+margin),ground=supportAt(x,dd,radius,.14);
    if(!ground||ceilingAt(x,dd)-ground.max<s.y+.12||Math.abs(x-center(dd))<collisionRadius+1.05)continue;
    if(placed.some(p=>Math.hypot(p.position.x-x,p.userData.depth-dd)<p.userData.radius+collisionRadius+.12))continue;
    if(!legal(x,dd))continue;if(blocking&&!registerObstacle(x,dd,collisionRadius))continue;
    pivot.position.set(x,ground.min-.018-bounds.min.y,-dd);pivot.userData.depth=dd;pivot.userData.radius=collisionRadius;
    scene.add(pivot);placed.push(pivot);return pivot;
   }
  }
  console.info('Skipped unsupported cave prop',id,d);
 }
 place('lantern',5.5,-1,[.25,.43,.25],.4);
 place('pickaxe_old',12,1,[.75,.15,.32],.6);
 place('broken_cart',43,1,[1.15,.85,1.35],.3,true);
 place('ribcage',62,-1,[.72,.35,1.1],.9);
 place('skull_a',63,-1,[.23,.29,.26],1);
 for(const [d,side] of [[21,1],[27,-1],[57,1],[64,-1],[79,1]])place('stalagmite_tall',d,side,[.55,1.55,.65],d,true);
 for(const [d,side] of [[19,-1],[26,1],[58,-1],[67,1],[82,1]])place('rock_chunk_a',d,side,[1.15,.85,.85],d,true);
 for(const [d,side] of [[8,1],[24,-1],[44,1],[60,1],[70,-1]])place('rock_face_a',d,side,[.9,.8,1.2],d,true);
 return {update(depth){for(const p of placed)p.visible=Math.abs(depth-p.userData.depth)<29;},count:placed.length};
}
