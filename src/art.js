import * as T from 'three';
import {rng,ring,center,width,floor,height,LENGTH,SIDES} from './world.js';
const TAU=Math.PI*2;
import {surfaceMaterial,propMaterial} from './materials.js';
function canvas(n){const c=document.createElement('canvas');c.width=c.height=n;return c;}
function profileMesh(assets){
 const pos=[[],[],[]],uv=[[],[],[]],norm=[[],[],[]],N=SIDES,rows=224;
 function vertex(d,j){
   const a=-Math.PI/2+j/N*TAU,p=ring(d,a),eps=.006;
   const tangent=new T.Vector3(...ring(d,a+eps)).sub(new T.Vector3(...ring(d,a-eps)));
   const along=new T.Vector3(...ring(d+eps,a)).sub(new T.Vector3(...ring(d-eps,a)));
   const n=tangent.cross(along).normalize();
   return {p,n:[n.x,n.y,n.z],a,d};
 }
 function tri(k,a,b,c){for(const v of [a,b,c]){pos[k].push(...v.p);norm[k].push(...v.n);uv[k].push(k===1?v.p[0]*.52:v.a*1.25,v.d*.52);}}
 const group=new T.Group();
 for(let i=0;i<rows;i++){const d=i/rows*LENGTH,e=(i+1)/rows*LENGTH;for(let j=0;j<N;j++){const a=vertex(d,j),b=vertex(d,j+1),c=vertex(e,j),f=vertex(e,j+1);const s=Math.sin((a.a+b.a)*.5),k=s<-.67?1:s>.57?2:0;if((i+j)%2){tri(k,a,b,c);tri(k,b,f,c);}else{tri(k,a,b,f);tri(k,a,f,c);}}}
 const mats=[surfaceMaterial(assets,'wet_rock','dark_stone','lichen_rock'),surfaceMaterial(assets,'cave_mud','trail','grit',{roughness:.96,normal:.16}),surfaceMaterial(assets,'dark_stone','wet_rock','lichen_rock',{tint:0xd9e1e3})];
 for(let k=0;k<3;k++){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos[k],3));g.setAttribute('normal',new T.Float32BufferAttribute(norm[k],3));g.setAttribute('uv',new T.Float32BufferAttribute(uv[k],2));group.add(new T.Mesh(g,mats[k]));}
 return group;
}
function taperedGeo(seed){
 const r=rng(seed),p=[],uv=[],n=8,levels=[{y:0,r:1},{y:.24,r:.86},{y:.55,r:.53},{y:.84,r:.19},{y:1,r:.035}];
 function v(i,j){const a=j/n*TAU,l=levels[i],q=l.r*(.82+.25*Math.sin(a*3+seed));return [Math.cos(a)*q+.16*l.y,l.y,Math.sin(a)*q];}
 for(let i=0;i<levels.length-1;i++)for(let j=0;j<n;j++){const vs=[v(i,j),v(i,j+1),v(i+1,j),v(i+1,j+1)];for(const k of [0,2,1,1,2,3]){p.push(...vs[k]);uv.push((j+(k%2))/n,levels[i+(k>=2?1:0)].y);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
}
export function cave(scene,assets){
 const r=rng(841);
 scene.add(profileMesh(assets));
 const rockGeo=new T.IcosahedronGeometry(1,2),rockGeo2=new T.IcosahedronGeometry(1,1);
 const rockMats=['wet_rock','dark_stone','lichen_rock','moss_rock','pebbles','dirt','mud'].map(id=>propMaterial(assets,id,0xe5e0d7));
 const groups=new Map();
 function rock(x,y,d,sx,sy,sz,rot=0){const mat=rockMats[Math.floor(r()*rockMats.length)],geo=r()<.55?rockGeo:rockGeo2,key=mat.uuid+geo.uuid;let entry=groups.get(key);if(!entry){entry={geo,mat,matrices:[]};groups.set(key,entry);}const o=new T.Object3D();o.position.set(x,y,-d);o.scale.set(sx,sy,sz);o.rotation.set((r()-.5)*.5,rot+(r()-.5)*.7,(r()-.5)*.5);o.updateMatrix();entry.matrices.push(o.matrix.clone());}
 // Collapse: overlapping angular slabs with dark backing, rather than a flat visible wall.
 const capMat=propMaterial(assets,'dark_stone',0xa3a5a8);
 for(const d of [.28,82.5]){const cap=new T.Mesh(new T.PlaneGeometry(12,9),capMat);cap.position.set(center(d),3,-d);scene.add(cap);}
 for(let j=0;j<5;j++)for(let i=0;i<10;i++){const d=.8+r()*.45,x=center(1)+(i-4.5)*.78+(r()-.5)*.24;rock(x,floor(d)+.35+j*.85,d,.68+r()*.45,.60+r()*.32,.55+r()*.24,r()*TAU);}
 for(let i=0;i<19;i++){const d=1.2+r()*.25;rock(center(d)+(r()-.5)*5.5,floor(d)+.2,d,.32+r()*.45,.25+r()*.3,.42+r()*.18,r()*TAU);}
 // Thick strata and wall ledges, outside the conservative walkable core.
 for(let i=0;i<48;i++){const d=5+r()*75,side=r()<.5?-1:1,w=width(d),x=center(d)+side*w*(.98+r()*.10);rock(x,floor(d)+.4+r()*2.0,d,.29+r()*.30,.23+r()*.45,.45+r()*.68,side*.5);}
 for(let i=0;i<108;i++){const d=5+r()*75,side=r()<.5?-1:1,x=center(d)+side*width(d)*(.78+r()*.15);rock(x,floor(d)+.08,d,.16+r()*.28,.14+r()*.32,.22+r()*.5,r()*TAU);}
 for(const {geo,mat,matrices} of groups.values()){const mesh=new T.InstancedMesh(geo,mat,matrices.length);matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();scene.add(mesh);}
 const stalMat=propMaterial(assets,'wet_rock',0xc8c6b8);
 const stalGeo=taperedGeo(4);
 function spike(x,y,d,h,w,down){const m=new T.Mesh(stalGeo,stalMat);m.position.set(x,y,-d);m.scale.set(w,h,w*.85);m.rotation.set(0,r()*TAU,down?Math.PI:0);scene.add(m);}
 for(let i=0;i<48;i++){const d=7+r()*70;const a=.65+r()*1.8;const p=ring(d,a);const h=Math.min(.5+r()*1.05,Math.max(.15,p[1]-floor(d)-2.15));spike(p[0],p[1]+.06,d,h,.13+r()*.26,true);}
 for(let i=0;i<44;i++){const d=8+r()*69,side=r()<.5?-1:1;spike(center(d)+side*width(d)*.81,floor(d),d,.25+r()*.75,.13+r()*.2,false);}
 // Crystals built as faceted hexagonal prisms with a pointed tip.
 const crystalMat=new T.MeshStandardMaterial({color:0x86d9d3,emissive:0x17675d,emissiveIntensity:.72,roughness:.35,flatShading:true});
 const crystalGeo=new T.CylinderGeometry(.17,.24,1,6),tipGeo=new T.ConeGeometry(.17,.42,6);
 for(const d of [15,29,44,58,72]){const side=r()<.5?-1:1,x=center(d)+side*width(d)*.81;for(let j=0;j<7;j++){const m=new T.Group(),h=.36+r()*.83,body=new T.Mesh(crystalGeo,crystalMat),tip=new T.Mesh(tipGeo,crystalMat);body.position.y=.5;tip.position.y=1.21;m.add(body,tip);m.scale.set(.55+r()*.6,h,.55+r()*.6);m.position.set(x+(r()-.5)*.28,floor(d),-d+(r()-.5)*.8);m.rotation.z=(r()-.5)*.58;scene.add(m);}}
 // Small irregular water surfaces away from the player path.
 const waterMat=new T.MeshStandardMaterial({color:0x496b70,emissive:0x102e35,emissiveIntensity:.24,roughness:.24,metalness:.1,side:T.DoubleSide});
 for(const d of [23,48,68]){const x=center(d)+width(d)*.45;const g=new T.CircleGeometry(.65,13),m=new T.Mesh(g,waterMat);m.rotation.x=-Math.PI/2;m.scale.set(.65,1.5,1);m.position.set(x,floor(d)+.04,-d);scene.add(m);}
 for(const [d,side,color] of [[11,-1,0xcba078],[29,1,0x65bcb7],[47,-1,0x8eb5bc],[70,1,0x63c7c3]]){const l=new T.PointLight(color,10,12,2);l.position.set(center(d)+side*width(d)*.62,floor(d)+1.5,-d);scene.add(l);}
 const dustPos=[];for(let i=0;i<230;i++){const d=4+r()*76;dustPos.push(center(d)+(r()-.5)*width(d),floor(d)+.45+r()*2.3,-d);}const dg=new T.BufferGeometry();dg.setAttribute('position',new T.Float32BufferAttribute(dustPos,3));
 const dc=canvas(32),ctx=dc.getContext('2d'),grad=ctx.createRadialGradient(16,16,0,16,16,15);grad.addColorStop(0,'rgba(255,255,255,.9)');grad.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,32,32);scene.add(new T.Points(dg,new T.PointsMaterial({color:0xc5c3a7,map:new T.CanvasTexture(dc),size:.04,transparent:true,opacity:.38,depthWrite:false})));
 const beacon=new T.Mesh(new T.OctahedronGeometry(.42),new T.MeshStandardMaterial({color:0xf0c378,emissive:0xc78337,emissiveIntensity:1.8,roughness:.42}));beacon.position.set(center(78),floor(78)+1.1,-78);scene.add(beacon);
 const light=new T.PointLight(0xf4b668,15,12,2);light.position.copy(beacon.position);scene.add(light);return beacon;
}
