import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import {surfaceWeights,crossSection,isLowPassage} from "../src/surfaces.js";
import {world} from "../src/world.js";
test("podlaha, stěna a strop mají jednoznačně odlišné váhy",()=>{
  assert.deepEqual(surfaceWeights(-1),[1,0,0]);assert.deepEqual(surfaceWeights(0),[0,1,0]);assert.deepEqual(surfaceWeights(1),[0,0,1]);
  for(let i=0;i<=200;i++){const w=surfaceWeights(i/100-1);assert.ok(w.every(n=>n>=0&&n<=1));assert.ok(Math.abs(w.reduce((a,b)=>a+b,0)-1)<1e-10);}
});
test("průřez má rovné dno a bezpečný korunový profil",()=>{
  for(let s=0;s<68;s+=.2){assert.ok(crossSection(1.5*Math.PI,s,2.7).elevation<.001);assert.ok(crossSection(.5*Math.PI,s,2.7).elevation>2.69);}
  for(const s of [14,16,18,53,55,57])assert.ok(isLowPassage(s));
});
test("skutečná geometrie: tři materiálové zóny, segmenty a částice",()=>{
  const scene=new T.Scene(),built=world(scene);let meshes=0,seen=[false,false,false];
  scene.traverse(m=>{if(m.material!==built.stone)return;meshes++;const p=m.geometry.getAttribute("position"),w=m.geometry.getAttribute("surfaceWeights");
    assert.ok(w);assert.equal(p.count,w.count);
    for(let i=0;i<w.count;i++){const a=w.getX(i),b=w.getY(i),c=w.getZ(i);assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)));assert.ok(Math.abs(a+b+c-1)<1e-5);if(a>.8)seen[0]=true;if(b>.8)seen[1]=true;if(c>.8)seen[2]=true;}
  });
  assert.ok(meshes>=15);assert.deepEqual(seen,[true,true,true]);assert.equal(built.stone.uniforms.stone.value.image.width,512);assert.equal(built.stone.uniforms.sediment.value.image.width,256);assert.notEqual(built.stone.uniforms.sediment.value,built.stone.uniforms.ceilingMap.value);built.airFX.update(.1,true);
});
