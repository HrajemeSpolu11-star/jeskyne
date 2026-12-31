import {center,floor,floorAt,ceilingAt,walkBounds,wallSpan,supportAt,safeBarrier,rng,pillars} from './world.js';
// Authored landmarks: depth, side, base height, height, length, inward relief, material.
const landmarks=[
 [5.4,-1,0,2.25,2.1,1.18,0],[6.3,1,0,1.65,2.2,1.05,1],[7.1,-1,1.72,1.65,2.6,.93,0],[8.2,1,.06,2.35,1.9,.92,0],
 [10.5,-1,.05,1.60,1.6,.66,1],[12.2,1,1.35,1.30,1.8,.72,0],[16.4,-1,.05,2.4,2.8,1.25,0],[18.8,1,.10,2.6,2.7,1.35,1],
 [21,-1,.06,3.8,3.5,1.65,0],[24,1,.06,3.6,3.4,1.80,1],[26.8,-1,2,2.8,3,1.45,0],[29.3,1,.08,2.9,3,1.30,0],
 [33.4,-1,0,1.8,2,.95,1],[36.2,1,0,2,1.8,.84,0],[39.2,-1,0,1.8,2.3,.86,0],[44.8,1,0,2.5,2.5,1.12,1],
 [47.1,-1,1.3,1.4,1.9,.78,0],[51.8,1,0,2.3,1.8,.85,0],[55.2,-1,.1,3.1,2.9,1.45,1],[58.9,1,.05,3.9,3.7,1.75,0],
 [61.5,-1,.05,3.6,3.6,1.75,1],[64.2,1,2,2.8,3.1,1.55,0],[68,-1,0,2.8,3.1,1.35,0],[72.4,1,0,1.8,1.9,.95,1],
 [75.8,-1,1.1,1.55,2.1,.83,0],[79.7,1,0,2.7,2.8,1.1,1],[83.3,-1,0,2.7,2.9,1.3,0],[86.6,1,.1,1.7,1.9,.85,0]];
export function sceneLayout(){
 const r=rng(73158),blocks=[],loose=[],roots=[],formations=[],barriers=[];
 function addBlock(d,side,lower,h,len,inward,palette,seed){
  const y0=floor(d)+lower,span=wallSpan(d,y0+h*.49);if(!span)return;
  const edge=span[side<0?0:1],d0=d-len/2,d1=d+len/2;
  let front=edge-side*inward;
  if(lower<2.2){let lim=side>0?-Infinity:Infinity;for(let z=d0-.4;z<=d1+.45;z+=.05)lim=side>0?Math.max(lim,center(z)+1.08):Math.min(lim,center(z)-1.08);front=side>0?Math.max(front,lim):Math.min(front,lim);}
  if((edge-front)*side<.28)return;
  const back=edge+side*.65,b={x0:Math.min(front,back),x1:Math.max(front,back),y0,y1:y0+h,d0,d1,palette,seed,side,wall:true};
  if(lower<2.2&&!safeBarrier(b))return;
  blocks.push(b);if(lower<2.2)barriers.push(b);
 }
 for(const spec of landmarks)addBlock(...spec,Math.floor(r()*100000));
 for(const [d,side,lower,h,len,inward,pal] of landmarks)if(h>=2)addBlock(d+.26,side,lower+h*.61,h*.55,len*.84,inward*.83,pal,Math.floor(r()*100000));
 function groundMass(d,side,w,h,len,palette,seed){
  const [l,rr]=walkBounds(d),edge=side>0?rr:l;
  for(const s of [1,.75,.55]){
   const radius=Math.max(w,len)*s*.5,x=edge-side*(radius+.18),d0=d-len*s*.5,d1=d+len*s*.5;
   if(Math.abs(x-center(d))<radius+1.12||pillars.some(p=>Math.hypot(x-center(p.d)-p.offset,d-p.d)<radius+Math.max(p.rx,p.rz)*1.5))continue;
   const g=supportAt(x,d,radius,.30);if(!g||ceilingAt(x,d)-g.max<h*s+.3)continue;
   const b={x0:x-w*s*.5,x1:x+w*s*.5,y0:g.min-.08,y1:g.min+h*s,d0,d1,palette,seed,side,wall:false};
   if(!safeBarrier(b)||barriers.some(o=>o.x0<b.x1&&o.x1>b.x0&&o.d0<b.d1&&o.d1>b.d0))continue;
   blocks.push(b);if(h*s>.25)barriers.push(b);return;
  }
 }
 for(const d of [5.2,6.6,8.5,11,14,17,20,23,26,29,34,38,41,46,49,53,56,59,62,65,68,71,75,78,81,84,86])for(const side of [-1,1])groundMass(d,side,.75+r()*.65,.35+r()*.65,.65+r()*.65,r()<.5?0:1,Math.floor(r()*100000));
 for(const [d,side] of [[5.9,-1],[7.9,1],[10.1,-1],[17.7,1],[26,-1],[36.8,1],[45.5,-1],[56.7,1],[67.6,-1],[77.4,1],[83.1,-1]]){
  const [l,rr]=walkBounds(d),edge=side>0?rr:l,ax=edge-side*.18,top=ceilingAt(ax,d);
  if(top-floorAt(ax,d)<2.6)continue;
  const endY=Math.max(floorAt(ax,d)+1.15,top-2.4-r()*.5),endX=ax-side*.32;
  if(Math.abs(endX-center(d))<1.12)continue;
  roots.push({d,side,x:ax,y:top+.22,endX,endY,seed:Math.floor(r()*100000)});
 }
 for(const [d,count] of [[7.2,3],[18.4,4],[23.6,6],[28,4],[35,3],[52,3],[59.1,7],[64,6],[80.6,4]]){
  const [l,rr]=walkBounds(d);
  for(let i=0;i<count;i++){const dd=d+(r()-.5)*1.8,x=l+(rr-l)*(.15+.7*r()),top=ceilingAt(x,dd),h=Math.min(.65+r()*1.75,top-floorAt(x,dd)-2.38);if(h>.45)formations.push({x,d:dd,y:top+.18,h,rad:.16+r()*.30,seed:Math.floor(r()*100000)});}
 }
 for(const d of [5.7,8.4,16.9,21.5,25.9,33.6,40.5,45.4,56.9,60.9,65.1,72.7,81.1,85.2])for(const side of [-1,1])for(let i=0;i<16;i++){
  const dd=d+(r()-.5)*2.1,[l,rr]=walkBounds(dd),edge=side>0?rr:l,s=.075+r()*.20,x=edge-side*(.30+r()*.60+s);
  const g=supportAt(x,dd,s,.20);if(g)loose.push({x,d:dd,y:g.min-.035,s,seed:Math.floor(r()*100000),palette:r()<.7?0:1});
 }
 return {blocks,loose,roots,formations,barriers};
}
