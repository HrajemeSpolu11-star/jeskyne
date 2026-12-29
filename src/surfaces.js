// Explicit material coordinates independent of triangle winding and camera.
export const clamp01=n=>Math.max(0,Math.min(1,n));
export function smooth(a,b,n){const t=clamp01((n-a)/(b-a));return t*t*(3-2*t);}
export function surfaceWeights(y){
  const floor=smooth(.34,.82,-y),ceiling=smooth(.38,.86,y);
  return [floor,1-floor-ceiling,ceiling];
}
export function crossSection(angle,s,roofHeight){
  const profile=.61+.10*Math.sin(s*.19)+.05*Math.cos(s*.71);
  const shape=v=>Math.sign(v)*Math.pow(Math.abs(v),profile);
  const x=shape(Math.cos(angle)),y=shape(Math.sin(angle));
  // Flat walkable sediment bed blends into rounded walls.
  const flat=smooth(.54,.91,-y);
  const elevation=(1+y)*roofHeight*.5*(1-flat*.94);
  return {x,y,elevation,weights:surfaceWeights(y)};
}
export const isLowPassage=s=>(s>=12.5&&s<=19.5)||(s>=51.5&&s<=58.5);
