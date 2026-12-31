import * as T from 'three';
import {rng,ring,center,floor,LENGTH,SIDES,ROWS,slice,floorAt,walkBounds,GOAL,BACK} from './world.js';
import {surfaceMaterial,propMaterial} from './materials.js';
const TAU=Math.PI*2;
function profileMesh(assets){
 const pos=[],uv=[],norm=[],colors=[],N=SIDES,rows=ROWS;
 const v=(i,j)=>new T.Vector3(...slice(i)[(j+N)%N]);
 const grid=[];
 for(let i=0;i<=rows;i++)for(let j=0;j<=N;j++){
  const p=v(i,j),t=v(i,j+1).sub(v(i,j-1)),along=v(Math.min(rows,i+1),j).sub(v(Math.max(0,i-1),j)),n=t.cross(along).normalize();
  grid.push({p,n,u:j/N*5,v:i/rows*LENGTH*.5});
 }
 function tri(a,b,c){const face=b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p)).normalize();
  for(const q of [a,b,c]){const n=q.n.clone().lerp(face,q.n.y>.75?.04:.24).normalize();pos.push(...q.p);norm.push(...n);uv.push(q.u,q.v);
   // Subtle crevice darkening on the lower wall and under ledges; no random triangle colours.
   const h=q.p.y-floor(-q.p.z),s=.79+.16*Math.min(1,Math.max(0,h/.75))+.05*Math.max(0,n.y);
   colors.push(s,s,s);
  }}
 for(let i=0;i<rows;i++)for(let j=0;j<N;j++){const a=grid[i*(N+1)+j],b=grid[i*(N+1)+j+1],c=grid[(i+1)*(N+1)+j],d=grid[(i+1)*(N+1)+j+1];if((i+j)%2){tri(a,b,c);tri(b,d,c);}else{tri(a,b,d);tri(a,d,c);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const mat=surfaceMaterial(assets,'wet_rock','dark_stone','lichen_rock',{roughness:.96,normal:.27});mat.vertexColors=true;
 const mesh=new T.Mesh(g,mat);mesh.receiveShadow=true;mesh.castShadow=true;return mesh;
}
// Irregular hewn fragments, not spheres: bevelled polygonal slabs with different footprints and broken caps.
function fragment(seed){
 const r=rng(seed),n=5+Math.floor(r()*3),pos=[],uv=[],rings=[];
 const angles=Array.from({length:n},(_,i)=>(i+(r()-.5)*.24)*TAU/n);
 const radius=angles.map(()=>.8+r()*.27);
 const shiftX=(r()-.5)*.42,shiftZ=(r()-.5)*.33;
 for(const [y,s,shift] of [[-.5,.70,0],[-.32,1,0],[.28,.92,1],[.5,.58,1]])rings.push(angles.map((a,i)=>new T.Vector3(Math.cos(a)*radius[i]*s+shiftX*shift,y+(r()-.5)*.11,Math.sin(a)*radius[i]*s+shiftZ*shift)));
 function tri(a,b,c){for(const p of [a,b,c]){pos.push(p.x,p.y,p.z);uv.push(p.x*.7+p.z*.38,p.y*.9+p.z*.33);}}
 for(let j=0;j<n;j++){const k=(j+1)%n;for(let l=0;l<3;l++){tri(rings[l][j],rings[l+1][j],rings[l][k]);tri(rings[l][k],rings[l+1][j],rings[l+1][k]);}}
 for(let j=1;j<n-1;j++){tri(rings[0][0],rings[0][j],rings[0][j+1]);tri(rings[3][0],rings[3][j+1],rings[3][j]);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
}
export function cave(scene,assets){
 const r=rng(141),shell=profileMesh(assets);scene.add(shell);
 const rockMats=[0xbab9ad,0xb0aaa0,0xc3b9a2,0xa9aba5].map(t=>propMaterial(assets,'wet_rock',t));
 const geos=Array.from({length:10},(_,i)=>fragment(300+i));
 const batches=new Map();
 function rock(x,d,sx,sy,sz,rx,ry,rz,baseY,matId=0){
  const geo=geos[Math.floor(r()*geos.length)],mat=rockMats[matId%rockMats.length],o=new T.Object3D();
  o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);o.updateMatrix();
  const a=geo.attributes.position;let min=Infinity;const p=new T.Vector3();
  for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(o.matrix);min=Math.min(min,p.y);}
  o.position.set(x,baseY-min,-d);o.updateMatrix();
  const key=geo.uuid+mat.uuid;if(!batches.has(key))batches.set(key,{geo,mat,matrices:[]});batches.get(key).matrices.push(o.matrix.clone());
 }
 const capMat=propMaterial(assets,'dark_stone',0x6b6b63);
 for(const d of [.03,30.96]){const cap=new T.Mesh(new T.PlaneGeometry(12,9),capMat);cap.position.set(center(d),3,-d);cap.receiveShadow=true;scene.add(cap);}
 // Collapse silhouette: giant tilted strata wedged into the rear wall, then smaller fragments in a sloping talus apron.
 const mainSlabs=[
 [-1.65,.90,1.25,3.1,.85,.10,.55,-.32,.0],
 [ .25,.48,1.58,3.8,.92,-.13,-.37,.24,.0],
 [ 1.65,.80,1.22,2.6,.76,.35,.32,-.33,.0],
 [-.65,1.32,1.33,1.35,.67,.22,-.31,.36,.0],
 [ 1.15,1.48,1.12,1.10,.64,-.25,.4,-.23,.0],
 [-2.0,1.40,.85,.9,.60,.24,.2,.4,.0]
 ];
 for(const [x,d,sx,sy,sz,rx,ry,rz,dy] of mainSlabs)rock(center(d)+x,d,sx,sy,sz,rx,ry,rz,floor(d)+dy,0);
 for(let i=0;i<72;i++){const d=.8+r()*1.7,x=center(d)+(r()-.5)*4.9,scale=.12+Math.pow(r(),2)*.49;rock(x,d,scale*(1+r()*.6),scale*(.48+r()*.8),scale*(.7+r()*.65),(r()-.5)*.85,r()*TAU,(r()-.5)*.85,floorAt(x,d)-.025,i%4);}
 // Deliberate debris banks at the sides of the single path. Actual floor sampled at every placement.
 for(let i=0;i<245;i++){
  const d=3.05+r()*25.5,[l,h]=walkBounds(d),side=r()<.5?-1:1,edge=side<0?l:h;
  const s=.065+Math.pow(r(),2.5)*.21,x=edge+side*(s+.07+r()*.24);
  rock(x,d,s*(1.1+r()*.6),s*(.45+r()*.7),s*(.75+r()*.65),(r()-.5)*.8,r()*TAU,(r()-.5)*.8,floorAt(x,d)-.025,i%4);
 }
 // Gravel across the visible floor, below the step-height envelope (no large obstacles in the path).
 for(let i=0;i<300;i++){const d=3+r()*25,[l,h]=walkBounds(d),x=l+r()*(h-l),s=.025+r()*.067;
 rock(x,d,s*(1+r()*.6),s*.55,s*.8,0,r()*TAU,0,floorAt(x,d)-.013,i%4);}
 for(const {geo,mat,matrices} of batches.values()){const mesh=new T.InstancedMesh(geo,mat,matrices.length);matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);}
 // Only restrained cool reflected light at the far bend; no fantasy crystals or unrelated objects.
 const hint=new T.PointLight(0x9ca8ae,5.5,6,2);hint.position.set(center(GOAL+1),floor(GOAL+1)+1.2,-GOAL-1);scene.add(hint);
 return new T.Group(); // previous loop's beacon rotation is intentionally inert.
}
