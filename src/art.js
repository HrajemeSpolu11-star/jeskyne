import * as T from 'three';
import {rng,ring,center,width,floor,height,LENGTH,SIDES} from './world.js';
const TAU=Math.PI*2;
const palette={wall:['#4c5153','#64666a','#777470','#858079','#9a8b7b','#515b61'],floor:['#554b42','#68594b','#796954','#887762','#9c8568','#5b5750'],roof:['#424c50','#545e60','#686d6b','#777975','#85847c','#475254']};
function canvas(n){const c=document.createElement('canvas');c.width=c.height=n;return c;}
function texture(c){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;}
function polygon(g,p,fill){g.fillStyle=fill;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();}
export function paintedTexture(seed=91,kind='wall'){
 const r=rng(seed),c=canvas(1024),g=c.getContext('2d'),n=1024,cols=8,rows=9;
 const pal=palette[kind];g.fillStyle=pal[0];g.fillRect(0,0,n,n);
 // Periodic irregular slab faces: dark seams, hand-painted upper edges and faceted interiors.
 const points=Array.from({length:rows},(_,j)=>Array.from({length:cols},(_,i)=>[(i+(j%2)*.48+(r()-.5)*.49)*n/cols,(j+(r()-.5)*.42)*n/rows]));
 function at(i,j){const x=((i%cols)+cols)%cols,y=((j%rows)+rows)%rows;return [points[y][x][0]+Math.floor(i/cols)*n,points[y][x][1]+Math.floor(j/rows)*n];}
 for(let j=-1;j<=rows;j++)for(let i=-1;i<=cols;i++){
  const p=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)],cx=p.reduce((s,v)=>s+v[0],0)/4,cy=p.reduce((s,v)=>s+v[1],0)/4;
  const q=p.map(v=>[cx+(v[0]-cx)*.96,cy+(v[1]-cy)*.94]),color=pal[((i*17+j*31)%pal.length+pal.length)%pal.length];
  polygon(g,q,color);
  polygon(g,[q[0],q[1],[cx+13,cy-7],q[3]],'rgba(225,206,174,.15)');
  polygon(g,[q[1],q[2],q[3],[cx+13,cy-7]],'rgba(15,27,34,.18)');
  g.strokeStyle='rgba(225,211,183,.22)';g.lineWidth=3;g.beginPath();g.moveTo(...q[0]);g.lineTo(...q[1]);g.stroke();
  g.strokeStyle='rgba(20,25,29,.28)';g.lineWidth=5;g.beginPath();g.moveTo(...q[3]);g.lineTo(...q[2]);g.stroke();
 }
 // Long directional mineral bands and dry brush accents, including wraparound.
 for(let i=0;i<620;i++){const x=r()*n,y=r()*n,len=14+r()*100,w=2+r()*13,slope=(r()-.5)*.55;const fill=r()<.5?'rgba(234,216,184,.08)':'rgba(24,38,44,.12)';
  for(const ox of [-n,0,n])for(const oy of [-n,0,n])polygon(g,[[x+ox,y+oy],[x+len*.28+ox,y-w+oy],[x+len+ox,y+len*slope+oy],[x+len*.72+ox,y+len*slope+w+oy]],fill);
 }
 for(let i=0;i<110;i++){const x=r()*n,y=r()*n,len=15+r()*65;g.strokeStyle='rgba(22,31,34,.22)';g.lineWidth=1+r()*2;for(const ox of [-n,0,n])for(const oy of [-n,0,n]){g.beginPath();g.moveTo(x+ox,y+oy);g.lineTo(x+len*.4+ox,y+8+oy);g.lineTo(x+len*.65+ox,y-3+oy);g.lineTo(x+len+ox,y+9+oy);g.stroke();}}
 return texture(c);
}
function profileMesh(textures){
 const pos=[[],[],[]],uv=[[],[],[]],color=[[],[],[]],N=SIDES,rows=224;
 const shades=[new T.Color(0xdacbb5),new T.Color(0xdac0a0),new T.Color(0xb6c4c6)];
 function vertex(d,j){const a=-Math.PI/2+j/N*TAU;return {p:ring(d,a),a,d,u:j/N*4,v:d/5.6};}
 function tri(k,a,b,c){for(const v of [a,b,c]){pos[k].push(...v.p);uv[k].push(v.u,v.v);
   const s=Math.sin(v.a),t=.88+.09*Math.sin(v.d*.34+v.a*3)+.05*Math.cos(v.d*.71-v.a*5);
   const ambient=k===1?.93:1-.20*Math.exp(-((v.p[1]-floor(v.d))**2)/.48);
   const co=shades[k].clone().multiplyScalar(t*ambient);color[k].push(co.r,co.g,co.b);
 }}
 const group=new T.Group();
 for(let i=0;i<rows;i++){const d=i/rows*LENGTH,e=(i+1)/rows*LENGTH;for(let j=0;j<N;j++){const a=vertex(d,j),b=vertex(d,j+1),c=vertex(e,j),f=vertex(e,j+1);const s=Math.sin((a.a+b.a)*.5),k=s<-.67?1:s>.57?2:0;if((i+j)%2){tri(k,a,b,c);tri(k,b,f,c);}else{tri(k,a,b,f);tri(k,a,f,c);}}}
 for(let k=0;k<3;k++){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos[k],3));g.setAttribute('uv',new T.Float32BufferAttribute(uv[k],2));g.setAttribute('color',new T.Float32BufferAttribute(color[k],3));g.computeVertexNormals();group.add(new T.Mesh(g,new T.MeshStandardMaterial({map:textures[k],vertexColors:true,side:T.DoubleSide,roughness:.89,flatShading:true})));}
 return group;
}
function taperedGeo(seed){
 const r=rng(seed),p=[],uv=[],n=8,levels=[{y:0,r:1},{y:.24,r:.86},{y:.55,r:.53},{y:.84,r:.19},{y:1,r:.035}];
 function v(i,j){const a=j/n*TAU,l=levels[i],q=l.r*(.82+.25*Math.sin(a*3+seed));return [Math.cos(a)*q+.16*l.y,l.y,Math.sin(a)*q];}
 for(let i=0;i<levels.length-1;i++)for(let j=0;j<n;j++){const vs=[v(i,j),v(i,j+1),v(i+1,j),v(i+1,j+1)];for(const k of [0,2,1,1,2,3]){p.push(...vs[k]);uv.push((j+(k%2))/n,levels[i+(k>=2?1:0)].y);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
}
export function cave(scene){
 const r=rng(841),textures=[paintedTexture(18,'wall'),paintedTexture(61,'floor'),paintedTexture(91,'roof')];
 scene.add(profileMesh(textures));
 const rockGeo=new T.IcosahedronGeometry(1,0),rockGeo2=new T.DodecahedronGeometry(1,0);
 const rockMats=[0x8e8980,0xaaa18d,0x758289,0x9b8067].map(color=>new T.MeshStandardMaterial({color,map:textures[0],roughness:.94,flatShading:true}));
 const groups=new Map();
 function rock(x,y,d,sx,sy,sz,rot=0){const mat=rockMats[Math.floor(r()*rockMats.length)],geo=r()<.55?rockGeo:rockGeo2,key=mat.uuid+geo.uuid;let entry=groups.get(key);if(!entry){entry={geo,mat,matrices:[]};groups.set(key,entry);}const o=new T.Object3D();o.position.set(x,y,-d);o.scale.set(sx,sy,sz);o.rotation.set((r()-.5)*.5,rot+(r()-.5)*.7,(r()-.5)*.5);o.updateMatrix();entry.matrices.push(o.matrix.clone());}
 // Collapse: overlapping angular slabs with dark backing, rather than a flat visible wall.
 const capMat=new T.MeshStandardMaterial({map:textures[0],color:0x5b5550,roughness:1,side:T.DoubleSide});
 for(const d of [.28,82.5]){const cap=new T.Mesh(new T.PlaneGeometry(12,9),capMat);cap.position.set(center(d),3,-d);scene.add(cap);}
 for(let j=0;j<5;j++)for(let i=0;i<10;i++){const d=.8+r()*.45,x=center(1)+(i-4.5)*.78+(r()-.5)*.24;rock(x,floor(d)+.35+j*.85,d,.68+r()*.45,.60+r()*.32,.55+r()*.24,r()*TAU);}
 for(let i=0;i<19;i++){const d=1.2+r()*.25;rock(center(d)+(r()-.5)*5.5,floor(d)+.2,d,.32+r()*.45,.25+r()*.3,.42+r()*.18,r()*TAU);}
 // Thick strata and wall ledges, outside the conservative walkable core.
 for(let i=0;i<142;i++){const d=5+r()*75,side=r()<.5?-1:1,w=width(d),x=center(d)+side*w*(.91+r()*.12);rock(x,floor(d)+.4+r()*2.5,d,.43+r()*.35,.27+r()*.6,.8+r()*1.25,side*.5);}
 for(let i=0;i<108;i++){const d=5+r()*75,side=r()<.5?-1:1,x=center(d)+side*width(d)*(.78+r()*.15);rock(x,floor(d)+.08,d,.16+r()*.28,.14+r()*.32,.22+r()*.5,r()*TAU);}
 for(const {geo,mat,matrices} of groups.values()){const mesh=new T.InstancedMesh(geo,mat,matrices.length);matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();scene.add(mesh);}
 const stalMat=new T.MeshStandardMaterial({color:0xa69b85,map:textures[2],roughness:.87,flatShading:true,side:T.DoubleSide});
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
