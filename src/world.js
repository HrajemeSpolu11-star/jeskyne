// Art-directed connected limestone chambers and passage. Metres; depth increases along -Z.
export const LENGTH=90, START=4.5, BACK=3.0, END=89, GOAL=88.5, EYE=1.64, BODY=.32, SIDES=48, ROWS=360;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function rng(seed=7341){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
function hash(x,y,seed){let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(seed,69069);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295*2-1;}
function noise(x,y,seed){const i=Math.floor(x),j=Math.floor(y),u=smooth(0,1,x-i),v=smooth(0,1,y-j);return mix(mix(hash(i,j,seed),hash(i+1,j,seed),u),mix(hash(i,j+1,seed),hash(i+1,j+1,seed),u),v);}
// depth, centre, left reach, right reach, roof, floor. Deliberate asymmetry, not a repeating tube.
const stations=[[0,0.05,2.4,2.4,3.8,0.12],[2,0.15,3.2,2.8,4,0.04],[4.5,0,3.8,4.2,5.1,0],[7,-0.35,3.6,4.8,5.2,-0.08],[10,-0.85,2.6,2.65,3.65,-0.03],[13,-1.25,2.5,2.5,3.6,0.12],[16,-0.65,3.2,2.7,4.1,0.18],[20,0.4,6.6,4.3,6.7,0.03],[24,1.2,7.8,6.2,8.2,-0.12],[28,1.9,5.5,6.9,7.3,0.02],[32,2.65,2.6,2.8,3.9,0.25],[36,3.8,2.5,2.6,3.7,0.35],[40,4.1,3,4.7,4.5,0.2],[44,3.5,2.8,5.5,5,0.03],[48,2.2,2.7,2.8,3.8,-0.05],[52,0.8,2.8,2.9,3.9,0.07],[56,-0.5,4.5,6.4,6.7,0.15],[61,-1.2,7.3,7.6,8.6,0.02],[66,-0.3,7.1,5.2,7.4,-0.14],[70,1.5,3.5,3.9,4.8,0.05],[74,2.8,2.6,2.7,3.7,0.28],[78,3.8,2.8,4.1,4.4,0.15],[82,4.2,4.9,4,5.6,0.04],[86,4.7,2.8,2.7,3.9,0.25],[90,6.1,2.6,2.7,3.9,0.5]];
function section(d){d=clamp(d,0,LENGTH);let i=0;while(i<stations.length-2&&d>stations[i+1][0])i++;const a=stations[i],b=stations[i+1],t=smooth(0,1,(d-a[0])/(b[0]-a[0]));return a.slice(1).map((v,j)=>mix(v,b[j+1],t));}
export const center=d=>section(d)[0];
export const width=d=>Math.min(section(d)[1],section(d)[2]);
export const floor=d=>section(d)[4];
export const height=d=>section(d)[3];
// Authored broken bedding profile, clockwise from bottom centre, with deep undercuts, shoulders and overhangs.
const profile=[[0,0],[0.3,0.002],[0.64,0.006],[0.88,0.014],[1,0.12],[0.86,0.24],[1.04,0.36],[0.92,0.52],[1.01,0.67],[0.76,0.76],[0.58,0.87],[0.31,0.94],[0.03,1],[-0.27,0.91],[-0.58,0.96],[-0.78,0.82],[-0.96,0.72],[-0.81,0.59],[-1.02,0.46],[-0.92,0.3],[-1,0.14],[-0.88,0.02],[-0.61,0.008],[-0.29,0.002],[0,0]];
export function ring(d,a){
 const u=((a+Math.PI/2)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)/(2*Math.PI)*(profile.length-1),i=Math.min(profile.length-2,Math.floor(u)),t=u-i;
 const px=mix(profile[i][0],profile[i+1][0],t),py=mix(profile[i][1],profile[i+1][1],t);
 const [cx,l,r,h,f]=section(d),side=px>=0?1:0,wall=smooth(.08,.30,py)*(1-smooth(.83,1,py)),roof=smooth(.64,.95,py);
 const bed=py*h+.22*d+.27*noise(d*.55,py*2.6,41);
 const fracture=Math.pow(Math.abs(Math.sin(bed*4.9)),7);
 const relief=wall*(.65*noise(d*.54,py*4.6,9+side)+.28*noise(d*1.35,py*8,18+side)-.27*fracture);
 const x=cx+px*((px>=0?r:l)+relief);
 const top=roof*(.36*noise(d*.7,px*3,92)+.14*noise(d*2,px*7,93)-.18*Math.pow(Math.abs(Math.sin(px*7+d*.38)),6));
 const ground=(1-smooth(.025,.20,py))*(.10*noise(d*1.3,px*5,12)+.045*noise(d*3,px*11,18))*Math.min(1,Math.abs(px)*3);
 return [x,f+py*h+top+ground,-d];
}
const cache=new Map();
export function slice(i){i=clamp(i,0,ROWS);let r=cache.get(i);if(r)return r;const d=i/ROWS*LENGTH;r=Array.from({length:SIDES+1},(_,j)=>ring(d,-Math.PI/2+j/SIDES*Math.PI*2));cache.set(i,r);return r;}
function atHeight(r,y){const xs=[];for(let j=0;j<SIDES;j++){const a=r[j],b=r[j+1];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))xs.push(mix(a[0],b[0],(y-a[1])/(b[1]-a[1])));}return xs.length>=2?[Math.min(...xs),Math.max(...xs)]:null;}
const boundsCache=new Map();
function rowBounds(i){i=clamp(i,0,ROWS);if(boundsCache.has(i))return boundsCache.get(i);const d=i/ROWS*LENGTH,f=floor(d),r=slice(i);let lo=-Infinity,hi=Infinity;for(const h of [.30,.55,.85,1.15,1.45,1.75,2.05]){const v=atHeight(r,f+h);if(!v){lo=Infinity;hi=-Infinity;break;}lo=Math.max(lo,v[0]);hi=Math.min(hi,v[1]);}const b=[lo,hi];boundsCache.set(i,b);return b;}
export function walkBounds(d){const i=Math.floor(d/LENGTH*ROWS),rr=[-2,-1,0,1,2,3].map(k=>rowBounds(i+k));return [Math.max(...rr.map(a=>a[0]))+BODY+.08,Math.min(...rr.map(a=>a[1]))-BODY-.08];}
function floorRow(x,i){const r=slice(i);let y=Infinity;for(let j=0;j<SIDES;j++){const a=r[j],b=r[j+1];if((a[0]<=x&&b[0]>x)||(b[0]<=x&&a[0]>x))y=Math.min(y,mix(a[1],b[1],(x-a[0])/(b[0]-a[0])));}return Number.isFinite(y)?y:floor(i/ROWS*LENGTH);}
export function floorAt(x,d){const t=clamp(d/LENGTH*ROWS,0,ROWS),i=Math.floor(t);return mix(floorRow(x,i),floorRow(x,Math.min(ROWS,i+1)),t-i);}
export const pillars=[{d:23.6,offset:-3.35,rx:.92,rz:1.04},{d:27.5,offset:3.2,rx:.77,rz:.94},{d:60.5,offset:3.6,rx:1.04,rz:1.15},{d:64.2,offset:-3.5,rx:.92,rz:1.05}];
export function ceilingAt(x,d){const t=clamp(d/LENGTH*ROWS,0,ROWS),i=Math.floor(t);function upper(row){const r=slice(row);let y=-Infinity;for(let j=0;j<SIDES;j++){const a=r[j],b=r[j+1];if((a[0]<=x&&b[0]>x)||(b[0]<=x&&a[0]>x))y=Math.max(y,mix(a[1],b[1],(x-a[0])/(b[0]-a[0])));}return Number.isFinite(y)?y:floor(d)+height(d);}return mix(upper(i),upper(Math.min(ROWS,i+1)),t-i);}
// Sample only genuine floor surfaces; never silently place a prop on an outside fallback.
export function supportAt(x,d,radius=.25,maxSlope=.20){
 if(![x,d,radius].every(Number.isFinite)||radius<0||d-radius<0||d+radius>LENGTH)return null;
 const heights=[];
 for(const dz of [-radius,0,radius])for(const dx of [-radius,0,radius]){
  const xx=x+dx,dd=d+dz,[l,r]=walkBounds(dd);
  if(xx<l-.12||xx>r+.12)return null;
  const y=floorAt(xx,dd);if(!Number.isFinite(y)||ceilingAt(xx,dd)-y<1.6)return null;heights.push(y);
 }
 const min=Math.min(...heights),max=Math.max(...heights);
 return max-min<=maxSlope?{min,max,y:(min+max)*.5}:null;
}
export function wallSpan(d,y){
 const t=clamp(d/LENGTH*ROWS,0,ROWS),i=Math.floor(t),a=slice(i),b=slice(Math.min(ROWS,i+1));
 return atHeight(a.map((p,j)=>p.map((v,k)=>mix(v,b[j][k],t-i))),y);
}
export const rockBarriers=[];
export function safeBarrier(b){
 if(![b.x0,b.x1,b.d0,b.d1].every(Number.isFinite)||b.x0>=b.x1||b.d0>=b.d1)return false;
 for(let d=Math.max(BACK,b.d0-BODY);d<=Math.min(END,b.d1+BODY)+.0001;d+=.05){
  const c=center(d);if(c>=b.x0-BODY-.65&&c<=b.x1+BODY+.65)return false;
 }return true;
}
export function registerRockBarrier(b){if(!safeBarrier(b))return false;rockBarriers.push(b);return true;}
export const obstacles=[];
export function registerObstacle(x,d,r){
 if(![x,d,r].every(Number.isFinite)||r<=0||Math.abs(x-center(d))<r+BODY+1)return false;
 obstacles.push({x,d,r});return true;
}
export function legal(x,d){if(!Number.isFinite(x)||!Number.isFinite(d)||d<BACK||d>END)return false;const [l,r]=walkBounds(d);return x>=l&&x<=r&&!rockBarriers.some(b=>x>b.x0-BODY&&x<b.x1+BODY&&d>b.d0-BODY&&d<b.d1+BODY)&&!obstacles.some(o=>Math.hypot(x-o.x,d-o.d)<o.r+BODY)&&!pillars.some(p=>((x-center(p.d)-p.offset)/(p.rx*1.35+BODY))**2+((d-p.d)/(p.rz*1.35+BODY))**2<1);}
export function stepPosition(p,dx,dd){if(![p.x,p.d,dx,dd].every(Number.isFinite))return p;let x=p.x,d=p.d;const n=Math.max(1,Math.ceil(Math.hypot(dx,dd)/.08));for(let i=0;i<n;i++){if(legal(x+dx/n,d+dd/n)){x+=dx/n;d+=dd/n;}else{if(legal(x+dx/n,d))x+=dx/n;if(legal(x,d+dd/n))d+=dd/n;}}return {x,d};}
export function nearby(d,target,r=2){return Math.abs(d-target)<=r;}
