import {center,ring,floorAt,ceilingAt,walkBounds,supportAt,rng,LENGTH,pillars} from './world.js';
export function featurePlan(){
 const r=rng(84193),rocks=[],roots=[],spikes=[],debris=[],colliders=[];
 const overlap=(x,d,rad)=>colliders.some(p=>Math.hypot(x-p.x,d-p.d)<rad+p.r+.25)||pillars.some(p=>Math.hypot(x-center(p.d)-p.offset,d-p.d)<rad+Math.max(p.rx,p.rz)*1.5);
 for(const d of [5.4,6.8,8.2,10.5,13,16,19,21,24,27,30,34,37,40,43,46,50,54,57,60,63,66,69,72,76,80,83,86])for(const side of [-1,1]){
  const [l,h]=walkBounds(d),edge=side<0?l:h;
  for(const size of [.65+r()*.32,.42,.26]){
   const rad=size*.95,x=edge-side*(rad+.12);
   if(Math.abs(x-center(d))<rad+1.55||overlap(x,d,rad))continue;
   const g=supportAt(x,d,rad,.30);if(!g||ceilingAt(x,d)-g.max<size*1.5+.25)continue;
   rocks.push({x,d,y:g.min-.04,s:size,kind:Math.floor(r()*3),side,seed:Math.floor(r()*100000),yaw:r()*6.28,rad});colliders.push({x,d,r:rad});break;
  }
 }
 // Embedded shoulders and layered broken rock ledges. Low ledges stay behind the walk envelope.
 for(const d of [4.8,6.2,7.8,9.5,12,15,18,21,24,27,31,34,38,41,44,48,51,55,58,61,65,68,72,75,79,82,85])for(const side of [-1,1]){
  for(const tier of [0,1]){
   const a=side>0?(tier?.58:-.12):(tier?2.56:3.26),p=ring(d,a),sx=.58+r()*.43,sy=.55+r()*.65,sz=.65+r()*.70;
   const [l,h]=walkBounds(d),edge=side>0?h:l;
   const x=tier?p[0]+side*sx*.15:side>0?Math.max(p[0]+sx*.12,edge+sx+.12):Math.min(p[0]-sx*.12,edge-sx-.12);
   if(tier&&p[1]-sy<floorAt(center(d),d)+2.2)continue;
   rocks.push({x,d,y:p[1],s:1,kind:3,side,seed:Math.floor(r()*100000),yaw:(r()-.5)*.8,sx,sy,sz});
  }
 }
 for(const [d,side] of [[5.8,-1],[7.2,1],[9.1,-1],[15.2,1],[20.7,-1],[27.2,1],[36.3,-1],[43.5,1],[56.6,-1],[64.7,1],[73.7,-1],[81.3,1]]){
  const [l,h]=walkBounds(d),x=center(d)+side*Math.min(1.35,Math.abs((side<0?l:h)-center(d))*.56),top=ceilingAt(x,d);
  if(top-floorAt(x,d)<2.9)continue;
  const edge=side<0?l:h,endX=x+side*Math.min(1,Math.abs(edge-x)*.55),endY=Math.max(floorAt(endX,d)+2.28,top-1.6-r()*.7);
  roots.push({d,x,y:top+.16,endX,endY,side,seed:Math.floor(r()*100000)});
 }
 for(const d of [6.8,8.9,14,19,22,25,28,33,38,44,49,56,59,63,66,73,78,83])for(const side of [-1,1]){
  const x=center(d)+side*(.35+r()*.85),top=ceilingAt(x,d),h=Math.min(.55+r()*1.25,top-floorAt(x,d)-2.4);
  if(h>.32)spikes.push({x,d,y:top+.12,h,r:.14+r()*.22,seed:Math.floor(r()*100000)});
 }
 for(let i=0;i<420;i++){
  const d=3.1+r()*(LENGTH-5),[l,h]=walkBounds(d),side=r()<.5?-1:1,s=.055+r()*.125,x=(side<0?l:h)-side*(s+.1+r()*.45);
  const g=supportAt(x,d,s,.20);if(g)debris.push({x,d,y:g.min-.025,s,kind:i%3,seed:i,yaw:r()*6.28});
 }
 return {rocks,roots,spikes,debris,colliders};
}
