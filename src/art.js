import * as T from 'three';
import {rng,ring,center,width,floor,height,LENGTH} from './world.js';
export function paintedTexture(seed=91){
 const r=rng(seed), c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
 g.fillStyle='#77736d';g.fillRect(0,0,512,512);
 // Periodic layered brush strokes, large painted planes and small mineral marks.
 for(let i=0;i<530;i++){const x=r()*512,y=r()*512,w=12+r()*100,h=3+r()*23; const v=75+Math.floor(r()*85);g.fillStyle='rgba('+v+','+(v-7)+','+(v-13)+','+(.08+r()*.24)+')';for(const ox of [-512,0,512])for(const oy of [-512,0,512]){g.beginPath();g.moveTo(x+ox,y+oy);g.lineTo(x+w+ox,y-h*.35+oy);g.lineTo(x+w*.8+ox,y+h*.45+oy);g.lineTo(x+w*.17+ox,y+h+oy);g.closePath();g.fill();}}
 for(let i=0;i<75;i++){const x=r()*512,y=r()*512,l=14+r()*88;g.strokeStyle=r()<.5?'#b0a29032':'#302a2635';g.lineWidth=1+r()*3;for(const ox of [-512,0,512])for(const oy of [-512,0,512]){g.beginPath();g.moveTo(x+ox,y+oy);g.lineTo(x+l*.6+ox,y-4+oy);g.lineTo(x+l+ox,y+2+oy);g.stroke();}}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex;
}
export function cave(scene){
 const r=rng(841), tex=paintedTexture(), pos=[],uv=[],colors=[], N=24, rows=168;
 const palette=[0x888479,0x776a60,0x95816e,0x65746f,0x8c9381].map(x=>new T.Color(x));
 function vertex(d,j){const a=-Math.PI/2+j/N*Math.PI*2;return {p:ring(d,a),u:j/N*3,v:d/3};}
 function tri(a,b,c){const col=palette[Math.floor(r()*palette.length)].clone().multiplyScalar(.82+r()*.27);for(const v of [a,b,c]){pos.push(...v.p);uv.push(v.u,v.v);colors.push(col.r,col.g,col.b);}}
 for(let i=0;i<rows;i++){const d=i/rows*LENGTH,e=(i+1)/rows*LENGTH;for(let j=0;j<N;j++){const a=vertex(d,j),b=vertex(d,j+1),c=vertex(e,j),f=vertex(e,j+1);if((i+j)%2){tri(a,b,c);tri(b,f,c);}else{tri(a,b,f);tri(a,f,c);}}}
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.computeVertexNormals();
 scene.add(new T.Mesh(geom,new T.MeshStandardMaterial({map:tex,vertexColors:true,side:T.DoubleSide,roughness:.96,flatShading:true})));
 const rockGeo=new T.IcosahedronGeometry(1,1), rockMats=[0x55534c,0x807061,0x6a6d60,0x9a8b76].map(color=>new T.MeshStandardMaterial({color,map:tex,roughness:.96,flatShading:true}));
 function rock(x,y,d,sx,sy,sz){const m=new T.Mesh(rockGeo,rockMats[Math.floor(r()*rockMats.length)]);m.position.set(x,y,-d);m.scale.set(sx,sy,sz);m.rotation.set(r()*.6,r()*6.28,r()*.5);scene.add(m);return m;}
 // Solid rubble cap, with collision handled by the corridor bounds.
 for(let j=0;j<4;j++)for(let i=0;i<8;i++){const x=center(1)+(i-3.5)*.88;rock(x,floor(1)+.35+j*.89,1+r()*.45,.67+r()*.29,.63+r()*.28,.78+r()*.35);}
 for(let i=0;i<12;i++){rock(center(1.7)+(r()-.5)*5,floor(1.7)+.15,1.65+r()*.45,.35+r()*.65,.25+r()*.6,.5);}
 const cap=new T.Mesh(new T.PlaneGeometry(10,8),new T.MeshStandardMaterial({color:0x504840,map:tex,side:T.DoubleSide}));cap.position.set(center(.6),2,-.6);scene.add(cap);
 const endCap=cap.clone();endCap.position.set(center(83.8),2.6,-83.8);scene.add(endCap);
 const coneGeo=new T.ConeGeometry(1,1,6), stalMat=new T.MeshStandardMaterial({color:0x8b8170,map:tex,roughness:.85,flatShading:true});
 for(let i=0;i<90;i++){const d=5+r()*76, side=r()<.5?-1:1, x=center(d)+side*width(d)*(.76+r()*.12);rock(x,floor(d)+.12,d,.2+r()*.45,.23+r()*.38,.3+r()*.35);}
 for(let i=0;i<64;i++){const d=6+r()*76,x=center(d)+(r()-.5)*width(d)*.8,h=.4+r()*.95;const a=new T.Mesh(coneGeo,stalMat);a.scale.set(.12+r()*.2,h,.16+r()*.2);a.rotation.z=Math.PI;a.position.set(x,floor(d)+1.35+height(d)-h*.5,-d);scene.add(a);}
 const crystalGeo=new T.CylinderGeometry(.04,.25,1,5), crystalMat=new T.MeshStandardMaterial({color:0x72b5ad,emissive:0x196c65,emissiveIntensity:.7,roughness:.5,flatShading:true});
 for(const d of [14,27,42,58,72]){const side=r()<.5?-1:1;const x=center(d)+side*width(d)*.78;for(let j=0;j<5;j++){const m=new T.Mesh(crystalGeo,crystalMat);const h=.45+r()*.65;m.scale.set(.7+r()*.6,h,.7+r()*.6);m.position.set(x+(r()-.5)*.55,floor(d)+h*.4,-d+(r()-.5)*.65);m.rotation.z=(r()-.5)*.75;scene.add(m);}}
 // A small number of local lights to keep the first prototype inexpensive.
 for(const d of [12,35,60,74]){const l=new T.PointLight(0x75bcb3,5,8,2);l.position.set(center(d)+width(d)*.6,floor(d)+1.1,-d);scene.add(l);}
 const beacon=new T.Mesh(new T.OctahedronGeometry(.42),new T.MeshStandardMaterial({color:0xf0c378,emissive:0xc78337,emissiveIntensity:1.8,roughness:.42}));beacon.position.set(center(78),floor(78)+1.1,-78);scene.add(beacon);
 const light=new T.PointLight(0xf4b668,12,10,2);light.position.copy(beacon.position);scene.add(light);
 return beacon;
}
