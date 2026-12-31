import * as T from 'three';
import {rng,registerObstacle} from './world.js';
import {featurePlan} from './feature-plan.js';
const TAU=Math.PI*2;
function rockGeometry(seed,kind){
 const r=rng(seed),n=kind===1?5:7,verts=[],positions=[],uv=[],colors=[];
 const ang=Array.from({length:n},(_,i)=>(i+(r()-.5)*.25)*TAU/n),radius=ang.map(()=>.70+r()*.24);
 for(const [y,s,dx,dz] of [[-.5,.63,-.12,.08],[-.31,1,0,0],[.22,.96,.13,-.09],[.5,.57,.20,-.13]])verts.push(ang.map((a,i)=>new T.Vector3(Math.cos(a)*radius[i]*s+dx,y+(r()-.5)*.13,Math.sin(a)*radius[i]*s+dz)));
 function tri(a,b,c){const normal=b.clone().sub(a).cross(c.clone().sub(a)).normalize(),axis=[Math.abs(normal.x),Math.abs(normal.y),Math.abs(normal.z)],k=axis.indexOf(Math.max(...axis)),shade=.88+.12*r();for(const v of [a,b,c]){positions.push(v.x,v.y,v.z);uv.push((k===0?v.z:v.x)*.58+.5,(k===1?v.z:v.y)*.58+.5);colors.push(shade,shade,shade);}}
 for(let i=0;i<n;i++){const j=(i+1)%n;for(let k=0;k<3;k++){tri(verts[k][i],verts[k+1][i],verts[k][j]);tri(verts[k][j],verts[k+1][i],verts[k+1][j]);}}
 for(let i=1;i<n-1;i++){tri(verts[0][0],verts[0][i],verts[0][i+1]);tri(verts[3][0],verts[3][i+1],verts[3][i]);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
}
function tube(out,points,radius,tip,sides,phase){
 const path=new T.CatmullRomCurve3(points),steps=Math.max(6,points.length*3),frames=path.computeFrenetFrames(steps,false),rings=[];
 for(let i=0;i<=steps;i++){const t=i/steps,p=path.getPointAt(t),rad=radius*(1-t)+tip*t,ring=[];
  for(let j=0;j<sides;j++){const a=j/sides*TAU,rr=rad*(1+.12*Math.sin(a*3+phase));ring.push({p:p.clone().addScaledVector(frames.normals[i],Math.cos(a)*rr).addScaledVector(frames.binormals[i],Math.sin(a)*rr),u:j/sides,v:t,shade:.72+.25*(.5+.5*Math.sin(a*2+phase))});}rings.push(ring);}
 function tri(a,b,c){for(const v of [a,b,c]){out.p.push(v.p.x,v.p.y,v.p.z);out.uv.push(v.u,v.v);out.c.push(v.shade,v.shade,v.shade);}}
 for(let i=0;i<steps;i++)for(let j=0;j<sides;j++){const k=(j+1)%sides;tri(rings[i][j],rings[i][k],rings[i+1][j]);tri(rings[i][k],rings[i+1][k],rings[i+1][j]);}
}
export function geologicalDressing(scene,assets){
 const plan=featurePlan(),zones=new Map(),geos=Array.from({length:12},(_,i)=>rockGeometry(401+i*19,i%3));
 const mats=['dark_stone','wet_rock','lichen_rock'].map((id,i)=>new T.MeshLambertMaterial({map:assets[id].color,color:[0xc9c7bc,0xc0c1bb,0xb7b9a5][i],vertexColors:true,side:T.DoubleSide}));
 const rootMat=new T.MeshLambertMaterial({color:0x725037,vertexColors:true,side:T.DoubleSide}),calcite=new T.MeshLambertMaterial({map:assets.dark_stone.color,color:0xbcb7a1,vertexColors:true,side:T.DoubleSide});
 function zone(d){const id=Math.floor(d/10);if(!zones.has(id))zones.set(id,{id,rocks:new Map(),root:{p:[],uv:[],c:[]},calcite:{p:[],uv:[],c:[]}});return zones.get(id);}
 function addRock(f){
  const z=zone(f.d),r=rng(f.seed),kind=f.kind===3?1:f.kind,gid=(f.seed%4)*3+kind,geo=geos[gid],mat=mats[(f.seed+kind)%3],key=gid+':'+mat.uuid;
  const obj=new T.Object3D(),s=f.s,wall=f.kind===3;
  obj.scale.set(wall?f.sx:s*(kind===1?1.15:.72),wall?f.sy:s*(kind===0?1.15:kind===1?.49:.83),wall?f.sz:s*(kind===2?.55:.81));
  obj.rotation.set((r()-.5)*.40,f.yaw,(r()-.5)*.38);obj.updateMatrix();
  let low=Infinity;const p=new T.Vector3(),a=geo.attributes.position;
  for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(obj.matrix);low=Math.min(low,p.y);}
  obj.position.set(f.x,wall?f.y:f.y-low,-f.d);obj.updateMatrix();
  if(!z.rocks.has(key))z.rocks.set(key,{geo,mat,matrices:[]});z.rocks.get(key).matrices.push(obj.matrix.clone());
 }
 for(const f of plan.rocks)addRock(f);for(const f of plan.debris)addRock(f);for(const o of plan.colliders)registerObstacle(o.x,o.d,o.r);
 for(const root of plan.roots){
  const r=rng(root.seed),z=zone(root.d),p=(x,y,d)=>new T.Vector3(x,y,-d);
  const main=[p(root.x,root.y,root.d),p(root.x-.17*root.side,root.y-.38,root.d+.13),p((root.x+root.endX)*.5,root.endY+.38,root.d-.20),p(root.endX,root.endY,root.d+.16)];
  tube(z.root,main,.10,.009,7,root.seed);
  const curve=new T.CatmullRomCurve3(main);
  for(let j=0;j<4;j++){const t=.23+j*.15,base=curve.getPoint(t),tip=base.clone().add(new T.Vector3((r()-.5)*.8,-.25-r()*.40,(r()-.5)*.5));tip.y=Math.max(tip.y,root.endY);tube(z.root,[base,base.clone().lerp(tip,.45).add(new T.Vector3(.08,-.08,.12)),tip],.034-j*.004,.004,5,j);}
 }
 for(const s of plan.spikes){const r=rng(s.seed),z=zone(s.d),a=new T.Vector3(s.x,s.y,-s.d);tube(z.calcite,[a,a.clone().add(new T.Vector3(.07,-s.h*.3,.03)),a.clone().add(new T.Vector3((r()-.5)*.18,-s.h*.7,.04)),a.clone().add(new T.Vector3(.10,-s.h,0))],s.r,.009,7,s.seed);}
 let drawGroups=0;
 for(const z of zones.values()){
  const group=new T.Group();group.userData.minDepth=z.id*10-2;group.userData.maxDepth=(z.id+1)*10+2;
  for(const {geo,mat,matrices} of z.rocks.values()){const mesh=new T.InstancedMesh(geo,mat,matrices.length);matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();group.add(mesh);drawGroups++;}
  for(const [data,material] of [[z.root,rootMat],[z.calcite,calcite]])if(data.p.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(data.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(data.c,3));g.computeVertexNormals();group.add(new T.Mesh(g,material));drawGroups++;}
  scene.add(group);
 }
 return {rocks:plan.rocks.length,roots:plan.roots.length,spikes:plan.spikes.length,debris:plan.debris.length,drawGroups};
}
