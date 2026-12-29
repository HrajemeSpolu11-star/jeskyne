import * as T from "three";
import {center,floor,height,width} from "./rules.js";
import {random} from "./rock.js";
export function atmosphere(scene,light){
  const rand=random(1138),count=200,positions=new Float32Array(count*3),origins=new Float32Array(count),speeds=new Float32Array(count),kind=new Float32Array(count),sizes=new Float32Array(count);
  for(let i=0;i<count;i++){
    const drop=i<48,s=drop? (i%2?38+rand()*10:20+rand()*7):rand()*67;
    const x=(rand()-.5)*Math.min(width(s),2.6),y=floor(s)+rand()*height(s)*.75;
    positions.set([center(s)+x,y,-s],i*3);
    origins[i]=y;speeds[i]=drop?1.8+rand()*2:.035+rand()*.07;kind[i]=drop?1:0;sizes[i]=drop?3.5:2.4;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.BufferAttribute(positions,3));
  geo.setAttribute("kind",new T.BufferAttribute(kind,1));geo.setAttribute("size",new T.BufferAttribute(sizes,1));
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},beam:light.beam,aim:light.aim,light:light.light},
    vertexShader:`attribute float kind,size; varying float opacity,wet;uniform float beam;uniform vec3 aim,light;
    void main(){vec3 p=position;vec3 delta=p-light;float d=max(length(delta),.01);wet=kind;
    opacity=beam*smoothstep(.68,.92,dot(delta/d,aim))*(1.-smoothstep(4.,13.,d))*(kind>.5?.50:.24);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(size*2./d,1.,4.);}`,
    fragmentShader:`varying float opacity,wet;void main(){vec2 q=gl_PointCoord-.5;float a=1.-smoothstep(.12,.5,length(q));gl_FragColor=vec4(mix(vec3(.73,.65,.49),vec3(.64,.77,.89),wet),opacity*a);}`});
  const cloud=new T.Points(geo,mat);cloud.frustumCulled=false;scene.add(cloud);
  return {update(dt,enabled){cloud.visible=enabled;if(!enabled)return;
    for(let i=0;i<count;i++){
      const s=-positions[i*3+2],base=floor(s)+.05;
      positions[i*3+1]-=speeds[i]*dt;
      if(positions[i*3+1]<base)positions[i*3+1]=Math.max(base+.1,origins[i]);
    }
    geo.attributes.position.needsUpdate=true;
  }};
}
