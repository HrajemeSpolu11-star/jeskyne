// One art-directed limestone chamber and passage. Metres; depth increases along -Z.
export const LENGTH=31, START=4.5, BACK=3.0, END=28, GOAL=26.2, EYE=1.64, BODY=.32, SIDES=64, ROWS=310;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function rng(seed=7341){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
function hash(x,y,seed){let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(seed,69069);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295*2-1;}
function noise(x,y,seed){const i=Math.floor(x),j=Math.floor(y),u=smooth(0,1,x-i),v=smooth(0,1,y-j);return mix(mix(hash(i,j,seed),hash(i+1,j,seed),u),mix(hash(i,j+1,seed),hash(i+1,j+1,seed),u),v);}
// depth, centre, left reach, right reach, roof, floor. Deliberate asymmetry, not a repeating tube.
const stations=[[0,.05,2.4,2.1,3.8,.12],[2,.15,3.2,2.8,4.0,.04],[4.5,0,3.0,3.5,4.5,0],[6.5,-.35,2.7,3.0,4.0,-.08],[9,-.85,2.1,2.45,3.45,-.03],[11.5,-1.25,1.9,1.8,3.15,.12],[14,-.65,2.35,1.95,3.55,.18],[16.5,.4,2.75,2.2,4.1,.03],[19,1.2,2.25,2.6,3.7,-.12],[21.5,1.9,2.0,1.85,3.1,.02],[24,2.65,1.75,1.95,3.25,.25],[27,3.8,1.85,2.1,3.5,.35],[31,6.1,2.1,2.25,3.55,.50]];
function section(d){d=clamp(d,0,LENGTH);let i=0;while(i<stations.length-2&&d>stations[i+1][0])i++;const a=stations[i],b=stations[i+1],t=smooth(0,1,(d-a[0])/(b[0]-a[0]));return a.slice(1).map((v,j)=>mix(v,b[j+1],t));}
export const center=d=>section(d)[0];
export const width=d=>Math.min(section(d)[1],section(d)[2]);
export const floor=d=>section(d)[4];
export const height=d=>section(d)[3];
// Authored broken bedding profile, clockwise from bottom centre, with deep undercuts, shoulders and overhangs.
const profile=[[0,0],[.30,.015],[.64,.045],[.88,.12],[1,.25],[.86,.34],[1.04,.45],[.92,.55],[1.01,.67],[.76,.76],[.58,.87],[.31,.94],[.03,1],[-.27,.91],[-.58,.96],[-.78,.82],[-.96,.72],[-.81,.59],[-1.02,.52],[-.92,.40],[-1,.29],[-.85,.17],[-.61,.07],[-.29,.025],[0,0]];
export function ring(d,a){
 const u=((a+Math.PI/2)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)/(2*Math.PI)*(profile.length-1),i=Math.min(profile.length-2,Math.floor(u)),t=u-i;
 const px=mix(profile[i][0],profile[i+1][0],t),py=mix(profile[i][1],profile[i+1][1],t);
 const [cx,l,r,h,f]=section(d),side=px>=0?1:0,wall=smooth(.08,.30,py)*(1-smooth(.83,1,py)),roof=smooth(.64,.95,py);
 const bed=py*h+.22*d+.27*noise(d*.55,py*2.6,41);
 const fracture=Math.pow(Math.abs(Math.sin(bed*4.9)),7);
 const relief=wall*(.50*noise(d*.72,py*5.2,9+side)+.24*noise(d*2.0,py*12,18+side)-.24*fracture);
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
export function legal(x,d){if(!Number.isFinite(x)||!Number.isFinite(d)||d<BACK||d>END)return false;const [l,r]=walkBounds(d);return x>=l&&x<=r;}
export function stepPosition(p,dx,dd){if(![p.x,p.d,dx,dd].every(Number.isFinite))return p;let x=p.x,d=p.d;const n=Math.max(1,Math.ceil(Math.hypot(dx,dd)/.08));for(let i=0;i<n;i++){if(legal(x+dx/n,d+dd/n)){x+=dx/n;d+=dd/n;}else{if(legal(x+dx/n,d))x+=dx/n;if(legal(x,d+dd/n))d+=dd/n;}}return {x,d};}
export function nearby(d,target,r=2){return Math.abs(d-target)<=r;}
