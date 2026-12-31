// Metres; positive depth travels along -Z. Geometry and collision share a sampled shell.
export const LENGTH=84,START=3,END=80,EYE=1.64,BODY=.32,SIDES=72,ROWS=420;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function rng(seed=7341){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const bell=(d,c,w)=>Math.exp(-((d-c)**2)/w);
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
function hash(x,y,seed){let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(seed,69069);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295*2-1;}
function noise(x,y,seed){const i=Math.floor(x),j=Math.floor(y),u=smooth(0,1,x-i),v=smooth(0,1,y-j);return mix(mix(hash(i,j,seed),hash(i+1,j,seed),u),mix(hash(i,j+1,seed),hash(i+1,j+1,seed),u),v);}
export function center(d){return 1.8*Math.sin(d*.115)+.85*Math.sin(d*.23)+.42*Math.sin(d*.39);}
export function width(d){return 2.85+.38*Math.sin(d*.28)+1.55*bell(d,5,21)+1.35*bell(d,26,38)+1.9*bell(d,72,48)-.32*bell(d,42,12);}
export function floor(d){return .26*Math.sin(d*.12)+.14*Math.sin(d*.27)+.065*Math.sin(d*.61);}
export function height(d){return 4.1+.48*Math.cos(d*.17)+.25*Math.sin(d*.38)+1.2*bell(d,25,32)+1.7*bell(d,72,60);}
export function ring(d,a){
 const s=Math.sin(a),c=Math.cos(a),w=width(d),h=height(d),f=floor(d);
 const y0=s<0?Math.max(0,1.14+1.67*s):1.14+(h-1.14)*Math.pow(s,.76);
 const mask=smooth(-.86,-.38,s),side=c>=0?17:71;
 // Continuous fractured beds: metre-scale cavities, projecting ledges and erosion.
 const layer=y0+.25*Math.sin(d*.48)+.22*noise(d*.38,y0*.42,93);
 const phase=layer*2.7+.58*noise(d*.7,layer*.74,side+11);
 const ridged=Math.pow(Math.abs(Math.sin(phase)),2.8);
 const relief=.72*noise(d*.66,layer*.9,side)+.38*noise(d*1.6,layer*1.95,side+1)+.14*noise(d*3.1,layer*3.3,side+2)-.48*ridged;
 const x=center(d)+c*(w+mask*relief+.15*Math.sin(a*4+d*.25));
 const roofMask=smooth(.15,.83,s);
 const roofRelief=roofMask*(.57*noise(d*.55,c*2.8,31)+.29*noise(d*1.35,c*5,32)-.25*Math.pow(Math.abs(Math.sin(d*1.14+c*4)),4));
 const floorRough=(s<0?.075*Math.sin(d*1.7+c*7)*c*c:0);
 return [x,f+y0+roofRelief+floorRough,-d];
}
const cache=new Map();
export function slice(i){i=clamp(i,0,ROWS);let r=cache.get(i);if(r)return r;const d=i/ROWS*LENGTH;r=Array.from({length:SIDES+1},(_,j)=>ring(d,-Math.PI/2+j/SIDES*Math.PI*2));cache.set(i,r);return r;}
function atHeight(r,y){const xs=[];for(let j=0;j<SIDES;j++){const a=r[j],b=r[j+1];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))xs.push(mix(a[0],b[0],(y-a[1])/(b[1]-a[1])));}return xs.length>=2?[Math.min(...xs),Math.max(...xs)]:null;}
const boundsCache=new Map();
function rowBounds(i){i=clamp(i,0,ROWS);if(boundsCache.has(i))return boundsCache.get(i);const d=i/ROWS*LENGTH,f=floor(d),r=slice(i);let lo=-Infinity,hi=Infinity;for(const h of [.30,.65,1.05,1.45,1.85,2.0]){const v=atHeight(r,f+h);if(!v){lo=Infinity;hi=-Infinity;break;}lo=Math.max(lo,v[0]);hi=Math.min(hi,v[1]);}const b=[lo,hi];boundsCache.set(i,b);return b;}
export function walkBounds(d){const i=Math.floor(d/LENGTH*ROWS),a=rowBounds(i),b=rowBounds(i+1),c=rowBounds(i-1),e=rowBounds(i+2);return [Math.max(a[0],b[0],c[0],e[0])+BODY+.08,Math.min(a[1],b[1],c[1],e[1])-BODY-.08];}
export function floorAt(x,d){const i=Math.floor(clamp(d/LENGTH*ROWS,0,ROWS)),r=slice(i);let y=Infinity;for(let j=0;j<SIDES;j++){const a=r[j],b=r[j+1];if((a[0]<=x&&b[0]>x)||(b[0]<=x&&a[0]>x))y=Math.min(y,mix(a[1],b[1],(x-a[0])/(b[0]-a[0])));}return Number.isFinite(y)?y:floor(d);}
export function legal(x,d){if(!Number.isFinite(x)||!Number.isFinite(d)||d<START-.8||d>END)return false;const [l,r]=walkBounds(d);return x>=l&&x<=r;}
export function stepPosition(p,dx,dd){if(![p.x,p.d,dx,dd].every(Number.isFinite))return p;let x=p.x,d=p.d;const n=Math.max(1,Math.ceil(Math.hypot(dx,dd)/.08));for(let i=0;i<n;i++){if(legal(x+dx/n,d+dd/n)){x+=dx/n;d+=dd/n;}else{if(legal(x+dx/n,d))x+=dx/n;if(legal(x,d+dd/n))d+=dd/n;}}return {x,d};}
export function nearby(d,target,r=2){return Math.abs(d-target)<=r;}
