import {test} from 'node:test';import assert from 'node:assert/strict';import {rng,center,width,floor,ring,legal,stepPosition,walkBounds,floorAt,START,END} from '../src/world.js';
test('seed is deterministic',()=>{const a=rng(5),b=rng(5);for(let i=0;i<100;i++)assert.equal(a(),b());});
test('entire centerline is walkable and finite',()=>{for(let d=START;d<=END;d+=.1){assert.ok(legal(center(d),d));assert.ok(width(d)>1.5);assert.ok(Number.isFinite(floor(d)));for(let j=0;j<24;j++)assert.ok(ring(d,j*Math.PI/12).every(Number.isFinite));}});
test('rubble and end prevent passage',()=>{const a=stepPosition({x:center(START),d:START},0,-100),b=stepPosition({x:center(END),d:END},0,20);assert.ok(a.d>=START-.8);assert.ok(b.d<=END);});
test('walls prevent lateral escape',()=>{for(let d=START;d<END;d+=2){const p=stepPosition({x:center(d),d},30,0);assert.ok(legal(p.x,p.d));}});
test('small forward steps can traverse corridor',()=>{let p={x:center(START),d:START};while(p.d<77.9){const d=p.d+.1;const n=stepPosition(p,center(d)-p.x,.1);assert.ok(n.d>p.d);p=n;}assert.ok(p.d>=77.9);});

test('closed cross sections and safe floor/headroom',()=>{for(let d=START;d<=END;d+=.25){const a=ring(d,-Math.PI/2),b=ring(d,3*Math.PI/2);assert.ok(Math.hypot(...a.map((v,i)=>v-b[i]))<1e-8);assert.ok(Math.abs(a[1]-floor(d))<.001);assert.ok(ring(d,Math.PI/2)[1]-floor(d)>2.5);}});

test('collision envelope follows sampled rock and preserves central passage',()=>{for(let d=START;d<=END;d+=.2){const [l,r]=walkBounds(d);assert.ok(r-l>1.3);assert.ok(center(d)>l&&center(d)<r);assert.ok(!legal(l-.02,d)&&!legal(r+.02,d));assert.ok(Number.isFinite(floorAt(center(d),d)));}});
