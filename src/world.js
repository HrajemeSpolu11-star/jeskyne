// Metres; positive depth travels along -Z. All geometry and traversal use the same profile.
export const LENGTH=84, START=3, END=80, EYE=1.64, BODY=.32, SIDES=40;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function rng(seed=7341){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const bell=(d,c,w)=>Math.exp(-((d-c)**2)/w);
export function center(d){return 1.8*Math.sin(d*.115)+.85*Math.sin(d*.23)+.42*Math.sin(d*.39);}
export function width(d){return 2.45+.36*Math.sin(d*.28)+1.55*bell(d,5,21)+1.05*bell(d,26,38)+1.65*bell(d,72,48)-.32*bell(d,42,12);}
export function floor(d){return .26*Math.sin(d*.12)+.14*Math.sin(d*.27)+.065*Math.sin(d*.61);}
export function height(d){return 3.65+.48*Math.cos(d*.17)+.25*Math.sin(d*.38)+1.2*bell(d,25,32)+1.7*bell(d,72,60);}
export function ring(d,a){
 const s=Math.sin(a),c=Math.cos(a),w=width(d),h=height(d);
 const rough=.09*Math.sin(a*5+d*.47)+.06*Math.sin(a*9-d*.83)+.025*Math.cos(a*15+d*1.72);
 const x=center(d)+w*c*(1+rough+.08*Math.sin(d*.25+a*2));
 // Flatten the lower arch into a genuinely walkable floor; taller, asymmetric ceiling above.
 const y=s<0?floor(d)+Math.max(0,1.12+1.65*s)+.045*Math.sin(d*1.4+a*7)*(1+s):floor(d)+1.12+(h-1.12)*Math.pow(s,.76)+.25*s*Math.sin(a*6+d*.46)+.11*s*Math.cos(a*11-d*1.16);
 return [x,y,-d];
}
export function legal(x,d){return Number.isFinite(x)&&Number.isFinite(d)&&d>=START-.8&&d<=END&&Math.abs(x-center(d))<=width(d)*.53-BODY;}
export function stepPosition(p,dx,dd){if(![p.x,p.d,dx,dd].every(Number.isFinite))return p;let x=p.x,d=p.d;const n=Math.max(1,Math.ceil(Math.hypot(dx,dd)/.08));for(let i=0;i<n;i++){if(legal(x+dx/n,d+dd/n)){x+=dx/n;d+=dd/n;}else{if(legal(x+dx/n,d))x+=dx/n;if(legal(x,d+dd/n))d+=dd/n;}}return {x,d};}
export function nearby(d,target,r=2){return Math.abs(d-target)<=r;}
