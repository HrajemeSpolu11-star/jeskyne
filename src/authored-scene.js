import * as T from 'three';
import {rng,registerRockBarrier,center,floorAt,walkBounds} from './world.js';
import {sceneLayout} from './scene-layout.js';
const TAU=Math.PI*2;
const buffer=()=>({p:[],uv:[],c:[]});
function tri(out,a,b,c,shade=1){
 const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();if(n.lengthSq()<.5)return;
 const ax=[Math.abs(n.x),Math.abs(n.y),Math.abs(n.z)],k=ax.indexOf(Math.max(...ax));
 for(const p of [a,b,c]){out.p.push(p.x,p.y,p.z);out.uv.push((k===0?p.z:p.x)*.36,(k===1?p.z:p.y)*.36);out.c.push(shade,shade,shade);}
}
function mass(out,b){
 const r=rng(b.seed),n=5+Math.floor(r()*3),cx=(b.x0+b.x1)*.5,cz=-(b.d0+b.d1)*.5,rx=(b.x1-b.x0)*.5,rz=(b.d1-b.d0)*.5,h=b.y1-b.y0;
 const angle=Array.from({length:n},(_,i)=>(i+(r()-.5)*.24)*TAU/n),radii=angle.map(()=>.77+r()*.22),rings=[];
 for(const [t,s] of [[0,.75],[.19,1],[.68,.96],[1,.64]]){
  const dx=(r()-.5)*.18,dz=(r()-.5)*.20;
  rings.push(angle.map((a,i)=>new T.Vector3(cx+rx*T.MathUtils.clamp(Math.cos(a)*radii[i]*s+dx,-1,1),b.y0+h*T.MathUtils.clamp(t+(r()-.5)*.13,0,1),cz+rz*T.MathUtils.clamp(Math.sin(a)*radii[i]*s+dz,-1,1))));
 }
 if(b.wall)for(let k=1;k<3;k++){
  const side=b.side,ring=rings[k];let best=ring[0],front=ring[0];for(const v of ring){if(v.x*side>best.x*side)best=v;if(v.x*side<front.x*side)front=v;}
  best.x=side>0?b.x1:b.x0;front.x=side>0?b.x0:b.x1;
 }
 for(let i=0;i<n;i++){const j=(i+1)%n;for(let k=0;k<3;k++){const s=k===0?.73:k===2?.99:.91;tri(out,rings[k][i],rings[k+1][i],rings[k][j],s);tri(out,rings[k][j],rings[k+1][i],rings[k+1][j],s);}}
 for(let i=1;i<n-1;i++){tri(out,rings[0][0],rings[0][i],rings[0][i+1],.68);tri(out,rings[3][0],rings[3][i+1],rings[3][i],1);}
}
function tube(out,points,radius,tip,sides,phase,wood=false){
 const path=new T.CatmullRomCurve3(points),steps=points.length*3,frames=path.computeFrenetFrames(steps,false),rings=[];
 for(let i=0;i<=steps;i++){const t=i/steps,p=path.getPointAt(t),rad=radius*Math.pow(1-t,wood?.8:1.15)+tip*t,ring=[];
  for(let j=0;j<sides;j++){const a=j/sides*TAU,rr=rad*(1+.16*Math.sin(a*3+phase));ring.push(p.clone().addScaledVector(frames.normals[i],Math.cos(a)*rr).addScaledVector(frames.binormals[i],Math.sin(a)*rr));}rings.push(ring);}
 for(let i=0;i<steps;i++)for(let j=0;j<sides;j++){const k=(j+1)%sides,s=.76+.20*Math.sin(j/sides*TAU+phase)**2;tri(out,rings[i][j],rings[i][k],rings[i+1][j],s);tri(out,rings[i][k],rings[i+1][k],rings[i+1][j],s);}
}
export function authoredScene(scene,assets){
 const layout=sceneLayout(),chunks=new Map(),stone=['wet_rock','dark_stone'].map((id,i)=>new T.MeshLambertMaterial({map:assets[id].color,color:[0xe0ded4,0xc9c9b9][i],vertexColors:true,side:T.DoubleSide}));
 const wood=new T.MeshLambertMaterial({color:0x725039,vertexColors:true,side:T.DoubleSide}),calcite=new T.MeshLambertMaterial({map:assets.dark_stone.color,color:0xd9d3b6,vertexColors:true,side:T.DoubleSide});
 function zone(d){const id=Math.floor(d/10);if(!chunks.has(id))chunks.set(id,{id,stone:[buffer(),buffer()],roots:buffer(),calcite:buffer()});return chunks.get(id);}
 for(const b of layout.blocks)mass(zone((b.d0+b.d1)*.5).stone[b.palette],b);
 for(const f of layout.loose){const s=f.s;mass(zone(f.d).stone[f.palette],{x0:f.x-s,x1:f.x+s,y0:f.y,y1:f.y+s*.68,d0:f.d-s*.8,d1:f.d+s*.8,seed:f.seed});}
 for(const b of layout.barriers)if(!registerRockBarrier(b))throw Error('Unsafe authored rock collision');
 const v=(x,y,d)=>new T.Vector3(x,y,-d);
 for(const f of layout.roots){const r=rng(f.seed),out=zone(f.d).roots,path=[v(f.x,f.y,f.d),v(f.x-f.side*.14,f.y-.46,f.d+.17),v(f.x+f.side*.08,(f.y+f.endY)*.5,f.d-.22),v(f.endX,f.endY,f.d+.14)];
  tube(out,path,.125,.006,8,f.seed,true);const curve=new T.CatmullRomCurve3(path);
  for(let i=0;i<5;i++){const a=curve.getPoint(.18+i*.15),b=a.clone().add(new T.Vector3(f.side*(.08+r()*.38),-.30-r()*.48,(r()-.5)*.8));b.y=Math.max(f.endY-.10,b.y);tube(out,[a,a.clone().lerp(b,.45).add(new T.Vector3(-f.side*.08,.05,.13)),b],.041-i*.005,.003,6,i,true);}
 }
 for(const f of layout.formations){const r=rng(f.seed),a=v(f.x,f.y,f.d),out=zone(f.d).calcite;tube(out,[a,a.clone().add(new T.Vector3(.08,-f.h*.23,.03)),a.clone().add(new T.Vector3((r()-.5)*.20,-f.h*.67,-.05)),a.clone().add(new T.Vector3(.12,-f.h,0))],f.rad,.008,8,f.seed);}
 const waterMat=new T.MeshPhongMaterial({color:0x30494b,specular:0x98b4bd,shininess:38,transparent:true,opacity:.48,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 for(const [d,side] of [[24,1],[61,-1]]){
  const [l,h]=walkBounds(d),x=center(d)+side*Math.min(2.2,Math.abs((side>0?h:l)-center(d))*.44),r=rng(21+Math.floor(d)),pos=[x,floorAt(x,d)+.023,-d],idx=[],n=18;
  for(let j=0;j<n;j++){const a=j/n*TAU,rr=.75+r()*.20,xx=x+Math.cos(a)*rr,dd=d+Math.sin(a)*rr*1.35;pos.push(xx,floorAt(xx,dd)+.027,-dd);}
  for(let j=0;j<n;j++)idx.push(0,1+j,1+(j+1)%n);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,waterMat);m.userData.minDepth=d-2;m.userData.maxDepth=d+2;scene.add(m);
 }
 let draws=0,triangles=0;
 for(const z of chunks.values()){const group=new T.Group();group.userData.minDepth=z.id*10-3;group.userData.maxDepth=(z.id+1)*10+3;
  for(const [data,mat] of [...z.stone.map((s,i)=>[s,stone[i]]),[z.roots,wood],[z.calcite,calcite]])if(data.p.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(data.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(data.c,3));g.computeVertexNormals();g.computeBoundingSphere();group.add(new T.Mesh(g,mat));draws++;triangles+=data.p.length/9;}scene.add(group);
 }
 return {blocks:layout.blocks.length,loose:layout.loose.length,roots:layout.roots.length,formations:layout.formations.length,draws,triangles};
}
