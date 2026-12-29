export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const END=67.6;
export const center=s=>1.35*Math.sin(s*.32)+.64*Math.cos(s*.52)-.64;
const dome=s=>Math.exp(-(((s-43)/6)**2));
export const width=s=>1.54+.23*Math.cos(s*.76)+.17*Math.sin(s*1.41)+.42*Math.cos(s*.42)+3.6*dome(s);
export const floor=s=>.11*Math.sin(s*.88)-s*.032;
export const low=s=>(s>14&&s<18)||(s>53&&s<57);
const pinch=s=>Math.max(0,Math.min(s-14,18-s)*1.8,Math.min(s-53,57-s)*1.8);
export const height=s=>{const roof=2.78+.22*Math.sin(s*1.6)+.19*Math.cos(s*.7)+4.2*dome(s);return roof+(1.33-roof)*clamp(pinch(s),0,1);};
export const pickups=[{id:"fuse",s:8,x:-.52},{id:"cell",s:21,x:.48},{id:"card",s:44,x:1.55},{id:"cell2",s:60,x:-.65}];
export const obstacles=[{s:11,x:.65,r:.36},{s:25,x:-.65,r:.43},{s:37,x:1.2,r:.65},{s:46,x:-1.45,r:.75},{s:50,x:.65,r:.36},{s:62,x:.55,r:.38}];
export const fresh=()=>({s:0,x:0,air:100,power:75,on:true,duck:false,fuse:false,cell:false,card:false,cell2:false,vent:false,phase:"play",stamina:100,mode:"wide"});
export function move(p,dx,ds){
  if(p.phase!=="play"||!Number.isFinite(dx)||!Number.isFinite(ds))return;
  const steps=Math.max(1,Math.min(1000,Math.ceil(Math.hypot(dx,ds)/.12)));
  const blocked=(x,s)=>obstacles.some(o=>Math.hypot(x-center(o.s)-o.x,s-o.s)<o.r+.27)||pickups.some(o=>!p[o.id]&&Math.hypot(x-center(o.s)-o.x,s-o.s)<.49);
  for(let i=0;i<steps;i++){
    let s=clamp(p.s+ds/steps,-1.45,END);
    if((low(s)&&!p.duck)||(!p.vent&&s>30.8))s=p.s;
    const c=center(s),r=Math.max(.35,width(s)-.54),x=clamp(p.x+dx/steps,c-r,c+r);
    if(!blocked(x,s)){p.x=x;p.s=s;}
    else {const xx=clamp(p.x,c-r,c+r);if(!blocked(xx,s)){p.x=xx;p.s=s;}else {const cc=center(p.s),rr=width(p.s)-.54,side=clamp(p.x+dx/steps,cc-rr,cc+rr);if(!blocked(side,p.s))p.x=side;}}
  }
}
export function tick(p,dt,rush){
  if(p.phase!=="play"||!Number.isFinite(dt)||dt<0)return;
  p.stamina=clamp(p.stamina+dt*(rush?-16:11),0,100);
  p.air=clamp(p.air+dt*(p.vent?(rush?.7:2.1):-(rush?1.55:.78)),0,100);
  if(p.on)p.power=clamp(p.power-dt*(p.mode==="focus"?1.25:.85),0,100);
  if(!p.power)p.on=false;if(!p.air)p.phase="lost";
}
export function near(p){
  let nearest=null,dist=1.65;
  for(const o of pickups){const d=Math.hypot(p.x-center(o.s)-o.x,p.s-o.s);if(!p[o.id]&&d<dist){dist=d;nearest=o.id;}}
  if(nearest)return nearest;
  if(!p.vent&&Math.hypot(p.x-center(29)-.9,p.s-29)<1.9)return "fan";
  if(p.s>66&&Math.abs(p.x-center(67))<1.6)return "lift";
}
export function use(p){
  switch(near(p)){
    case "fuse":p.fuse=true;break;
    case "cell":p.cell=true;p.power=100;p.on=true;break;
    case "cell2":p.cell2=true;p.power=100;p.on=true;break;
    case "card":p.card=true;break;
    case "fan":if(p.fuse){p.vent=true;p.air=100;}break;
    case "lift":if(p.card&&p.vent)p.phase="won";break;
  }
}
