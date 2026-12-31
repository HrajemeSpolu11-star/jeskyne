import * as T from 'three';
import {rng,ring,center,width,floor,height,LENGTH,SIDES,ROWS,slice,floorAt,walkBounds} from './world.js';
const TAU=Math.PI*2;
import {surfaceMaterial,propMaterial} from './materials.js';
function canvas(n){const c=document.createElement('canvas');c.width=c.height=n;return c;}
function profileMesh(assets){
 const pos=[],uv=[],norm=[],N=SIDES,rows=ROWS,idx=[];
 const v=(i,j)=>new T.Vector3(...slice(i)[(j+N)%N]);
 // Derive normals from real mesh neighbours; share the same normal at the wrapped seam.
 for(let i=0;i<=rows;i++)for(let j=0;j<=N;j++){
   const p=v(i,j),t=v(i,j+1).sub(v(i,j-1)),along=v(Math.min(rows,i+1),j).sub(v(Math.max(0,i-1),j)),n=t.cross(along).normalize();
   pos.push(p.x,p.y,p.z);norm.push(n.x,n.y,n.z);uv.push(j/N*5,i/rows*LENGTH*.48);
 }
 for(let i=0;i<rows;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+1,c=a+N+1,d=c+1;if((i+j)%2)idx.push(a,b,c,b,d,c);else idx.push(a,b,d,a,d,c);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
 return new T.Mesh(g,surfaceMaterial(assets,'wet_rock','dark_stone','lichen_rock',{roughness:.94,normal:.16}));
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
 const rockGeo=new T.IcosahedronGeometry(1,1),rockGeo2=new T.DodecahedronGeometry(1,0);
 const rockMats=['wet_rock','dark_stone','lichen_rock'].map(id=>propMaterial(assets,id,0xc2c0ba));
 const groups=new Map();
 function rock(x,y,d,sx,sy,sz,rot=0){const mat=rockMats[Math.floor(r()*rockMats.length)],geo=r()<.55?rockGeo:rockGeo2,key=mat.uuid+geo.uuid;let entry=groups.get(key);if(!entry){entry={geo,mat,matrices:[]};groups.set(key,entry);}const o=new T.Object3D();o.position.set(x,y,-d);o.scale.set(sx,sy,sz);o.rotation.set((r()-.5)*.5,rot+(r()-.5)*.7,(r()-.5)*.5);o.updateMatrix();entry.matrices.push(o.matrix.clone());}
 // Collapse: overlapping angular slabs with dark backing, rather than a flat visible wall.
 const capMat=propMaterial(assets,'dark_stone',0xa3a5a8);
 for(const d of [.28,82.5]){const cap=new T.Mesh(new T.PlaneGeometry(12,9),capMat);cap.position.set(center(d),3,-d);scene.add(cap);}
 for(let j=0;j<5;j++)for(let i=0;i<10;i++){const d=.8+r()*.45,x=center(1)+(i-4.5)*.78+(r()-.5)*.24;rock(x,floor(d)+.35+j*.85,d,.68+r()*.45,.60+r()*.32,.55+r()*.24,r()*TAU);}
 for(let i=0;i<19;i++){const d=1.2+r()*.25;rock(center(d)+(r()-.5)*5.5,floor(d)+.2,d,.32+r()*.45,.25+r()*.3,.42+r()*.18,r()*TAU);}
 // The shell itself supplies wall relief. No floating wall props. Ground stones stay outside the walking envelope.
 for(let i=0;i<115;i++){const d=5+r()*72,side=r()<.5?-1:1,limits=walkBounds(d),x=side<0?limits[0]-.30-r()*.18:limits[1]+.30+r()*.18;
  const sx=.10+r()*.14,sy=.10+r()*.15,sz=.15+r()*.20;
  rock(x,floorAt(x,d)+sy*.22,d,sx,sy,sz,r()*TAU);
 }
 for(const {geo,mat,matrices} of groups.values()){const mesh=new T.InstancedMesh(geo,mat,matrices.length);matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();scene.add(mesh);}
 const stalMat=propMaterial(assets,'wet_rock',0xc8c6b8);
 const stalGeo=taperedGeo(4);
 function spike(x,y,d,h,w,down){const m=new T.Mesh(stalGeo,stalMat);m.position.set(x,y,-d);m.scale.set(w,h,w*.85);m.rotation.set(0,r()*TAU,down?Math.PI:0);scene.add(m);}
 for(let i=0;i<34;i++){const d=7+r()*70;const a=.85+r()*1.4;const p=ring(d,a);const h=Math.min(.5+r()*1.05,p[1]-floor(d)-2.38);if(h>.22)spike(p[0],p[1]+.14,d,h,.15+r()*.24,true);}
 for(let i=0;i<32;i++){const d=8+r()*69,side=r()<.5?-1:1,b=walkBounds(d),x=side<0?b[0]-.45:b[1]+.45;spike(x,floorAt(x,d)-.12,d,.3+r()*.55,.12+r()*.13,false);}
 // Crystals built as faceted hexagonal prisms with a pointed tip.
 const crystalMat=new T.MeshStandardMaterial({color:0x72a9a5,emissive:0x10413a,emissiveIntensity:.40,roughness:.35,flatShading:true});
 const crystalGeo=new T.CylinderGeometry(.17,.24,1,6),tipGeo=new T.ConeGeometry(.17,.42,6);
 for(const d of [15,29,44,58,72]){const side=r()<.5?-1:1,b=walkBounds(d),x=side<0?b[0]-.48:b[1]+.48;for(let j=0;j<7;j++){const m=new T.Group(),h=.36+r()*.83,body=new T.Mesh(crystalGeo,crystalMat),tip=new T.Mesh(tipGeo,crystalMat);body.position.y=.5;tip.position.y=1.21;m.add(body,tip);m.scale.set(.55+r()*.6,h,.55+r()*.6);const xx=x+(r()-.5)*.18,dd=d+(r()-.5)*.35;m.position.set(xx,floorAt(xx,dd)-.13,-dd);m.rotation.z=(r()-.5)*.58;scene.add(m);}}
 // Moisture is blended into the shell shader; no detached blue discs.
 for(const [d,side,color] of [[11,-1,0xcba078],[29,1,0x65bcb7],[47,-1,0x8eb5bc],[70,1,0x63c7c3]]){const l=new T.PointLight(color,10,12,2);l.position.set(center(d)+side*width(d)*.62,floor(d)+1.5,-d);scene.add(l);}
 const dustPos=[];for(let i=0;i<230;i++){const d=4+r()*76;dustPos.push(center(d)+(r()-.5)*width(d),floor(d)+.45+r()*2.3,-d);}const dg=new T.BufferGeometry();dg.setAttribute('position',new T.Float32BufferAttribute(dustPos,3));
 const dc=canvas(32),ctx=dc.getContext('2d'),grad=ctx.createRadialGradient(16,16,0,16,16,15);grad.addColorStop(0,'rgba(255,255,255,.9)');grad.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,32,32);scene.add(new T.Points(dg,new T.PointsMaterial({color:0xc5c3a7,map:new T.CanvasTexture(dc),size:.04,transparent:true,opacity:.38,depthWrite:false})));
 const beacon=new T.Mesh(new T.OctahedronGeometry(.42),new T.MeshStandardMaterial({color:0xf0c378,emissive:0xc78337,emissiveIntensity:1.8,roughness:.42}));beacon.position.set(center(78),floor(78)+1.1,-78);scene.add(beacon);
 const light=new T.PointLight(0xf4b668,15,12,2);light.position.copy(beacon.position);scene.add(light);return beacon;
}
