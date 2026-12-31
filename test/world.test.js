import {test} from 'node:test';import assert from 'node:assert/strict';import {rng,center,width,floor,ring,slice,legal,stepPosition,walkBounds,floorAt,START,BACK,END,GOAL,ROWS,SIDES} from '../src/world.js';
test('seed deterministic',()=>{const a=rng(5),b=rng(5);for(let i=0;i<100;i++)assert.equal(a(),b());});
test('all sections finite and closed',()=>{for(let i=0;i<=ROWS;i++){const s=slice(i);assert.equal(s.length,SIDES+1);assert.ok(s.every(p=>p.every(Number.isFinite)));assert.ok(Math.hypot(...s[0].map((v,j)=>v-s[SIDES][j]))<1e-8);}});
test('clear central path and finite floor',()=>{for(let d=BACK;d<=END;d+=.05){const [l,r]=walkBounds(d);assert.ok(r-l>1.3);assert.ok(legal(center(d),d));assert.ok(Number.isFinite(floorAt(center(d),d)));assert.ok(!legal(l-.02,d)&&!legal(r+.02,d));}});
test('collapsed end blocks backward travel',()=>{const p=stepPosition({x:center(START),d:START},0,-100);assert.ok(p.d>=BACK);});
test('far boundary blocks escape',()=>{const p=stepPosition({x:center(END),d:END},0,20);assert.ok(p.d<=END);});
test('complete scene traversable',()=>{let p={x:center(START),d:START};for(let i=0;i<500&&p.d<GOAL;i++){const d=p.d+.1,n=stepPosition(p,center(d)-p.x,.1);assert.ok(n.d>p.d);p=n;}assert.ok(p.d>=GOAL);});
