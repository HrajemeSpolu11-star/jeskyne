// Deterministic corridor geometry and collision in world metres. Depth grows toward -Z.
export const LENGTH=84, START=3, END=80, EYE=1.64, BODY=.32;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function rng(seed=7341){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
export function center(d){return 1.65*Math.sin(d*.115)+.85*Math.sin(d*.23);}
export function width(d){return 2.45+.36*Math.sin(d*.28)+1.4*Math.exp(-((d-6)**2)/35)+1.5*Math.exp(-((d-72)**2)/75);}
export function floor(d){return .22*Math.sin(d*.12)+.13*Math.sin(d*.27);}
export function height(d){return 2.45+.38*Math.cos(d*.17)+.7*Math.exp(-((d-72)**2)/65);}
export function ring(d,a){const s=Math.sin(a), c=Math.cos(a);return [center(d)+width(d)*c*(1+.045*Math.sin(a*7+d*.7)),floor(d)+Math.max(0,1.35+height(d)*s+.12*Math.sin(a*5+d*.42)), -d];}
export function legal(x,d){return Number.isFinite(x)&&Number.isFinite(d)&&d>=START-0.8&&d<=END&&Math.abs(x-center(d))<=width(d)*.60-BODY;}
export function stepPosition(p,dx,dd){let x=p.x,d=p.d;const n=Math.max(1,Math.ceil(Math.hypot(dx,dd)/.10));for(let i=0;i<n;i++){if(legal(x+dx/n,d+dd/n)){x+=dx/n;d+=dd/n;}else{if(legal(x+dx/n,d))x+=dx/n;if(legal(x,d+dd/n))d+=dd/n;}}return {x,d};}
export function nearby(d,target,r=2){return Math.abs(d-target)<=r;}
