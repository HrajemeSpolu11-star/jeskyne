import * as T from "three";
export function random(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
// Periodic ridged noise, packed with two height derivatives for relief.
function stoneMap(N,seed,style) {
  const rand = random(seed),
    h = new Float32Array(N * N),
    pixels = new Uint8Array(N * N * 4);
  for (let m = 4; m <= N; m *= 2) {
    const a = Float32Array.from({ length: m * m }, () => rand() - 0.5);
    const at = (x, y) => a[(y % m) * m + (x % m)];
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const u = (i * m) / N,
          v = (j * m) / N,
          x = Math.floor(u),
          y = Math.floor(v);
        let f = u - x,
          g = v - y;
        f *= f * (3 - 2 * f);
        g *= g * (3 - 2 * g);
        const t =
          (at(x, y) * (1 - f) + at(x + 1, y) * f) * (1 - g) +
          (at(x, y + 1) * (1 - f) + at(x + 1, y + 1) * f) * g;
        h[j * N + i] += (style===0 ? t : style===1 ? .19-Math.abs(t) : .24-Math.abs(t)*1.3) * Math.pow(4 / m, style===0?.34:.53);
      }
  }
  for (let i = 0; i < h.length; i++) {
    const x = i % N,
      y = i - x;
    const pack = (v) => Math.min(255, Math.max(0, 128 + v));
    pixels.set(
      [
        pack(h[i] * 335),
        pack((h[y + ((x + 1) % N)] - h[y + ((x + N - 1) % N)]) * 1180),
        pack((h[(i + N) % h.length] - h[(i + h.length - N) % h.length]) * 1180),
        255,
      ],
      4 * i,
    );
  }
  const t = new T.DataTexture(pixels, N, N);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.generateMipmaps = true;
  t.minFilter = T.LinearMipMapLinearFilter;
  t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
}
export function rock() {
  return new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{
      stone:{value:stoneMap(512,417,1)},
      sediment:{value:stoneMap(256,9127,0)},
      ceilingMap:{value:stoneMap(256,3811,2)},
      beam:{value:1},focus:{value:0},aim:{value:new T.Vector3()},light:{value:new T.Vector3()}
    },
    vertexShader:`
      attribute vec3 surfaceWeights;
      varying vec3 P,N,zone;
      void main(){
        P=(modelMatrix*vec4(position,1.)).xyz;
        N=mat3(modelMatrix)*normal;
        zone=surfaceWeights;
        gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
      }`,
    fragmentShader:`
      varying vec3 P,N,zone;
      uniform sampler2D stone,sediment,ceilingMap;
      uniform vec3 aim,light;
      uniform float beam,focus;
      void main(){
        vec3 V=cameraPosition-P;
        float d=max(length(V),.001);V/=d;
        vec3 n=normalize(N);if(dot(V,n)<0.)n=-n;
        vec3 weights=max(zone,vec3(0.));weights/=max(.001,dot(weights,vec3(1.)));
        vec3 w=pow(abs(n),vec3(4.));w/=max(.001,dot(w,vec3(1.)));
        float s=-P.z;
        float tunnelCenter=1.35*sin(s*.32)+.64*cos(s*.52)-.64;
        float localX=abs(P.x-tunnelCenter);
        vec3 q=P*.63;
        vec3 a=texture2D(stone,q.zy).rgb,b=texture2D(stone,q.xz).rgb,c=texture2D(stone,q.xy).rgb;
        float h=dot(w,vec3(a.r,b.r,c.r));
        vec3 grad=w.x*vec3(0.,a.b-.5,a.g-.5)+w.y*vec3(b.g-.5,0.,b.b-.5)+w.z*vec3(c.g-.5,c.b-.5,0.);
        float macro=texture2D(stone,vec2(P.x+P.z*.7,P.y-P.z*.14)*.085).r;
        float patch=texture2D(stone,vec2(P.x+P.z,P.y-.14*P.z)*.18).r;
        // Geological zones: dusty entrance, dark slate, mineral dome, rusty exit.
        float slate=smoothstep(11.,16.,s)*(1.-smoothstep(27.,35.,s));
        float calcite=smoothstep(33.,39.,s)*(1.-smoothstep(48.,53.,s));
        float rust=smoothstep(54.,65.,s);
        vec3 wall=mix(vec3(.39,.40,.37),vec3(.27,.34,.41),slate);
        wall=mix(wall,vec3(.49,.46,.39),calcite);
        wall=mix(wall,vec3(.44,.30,.22),rust*.7);
        wall=mix(wall,wall*vec3(1.3,.91,.66),smoothstep(.48,.79,macro)*.65);
        float strata=P.y+.18*P.z-.12*P.x+.35*patch+.11*h+.12*sin(P.z*.84);
        float seam=abs(fract(strata*2.1)-.5);
        float fracture=abs(fract(strata*3.7+.19*sin(P.z*1.9)+.33*patch)-.5);
        float vein=(1.-smoothstep(.008,.025,abs(fract(strata*.59+.19*P.z)-.5)))*smoothstep(.40,.63,patch);
        wall*=.64+.66*h;
        wall*=.36+.64*smoothstep(.01,.085,seam);
        wall*=.70+.30*smoothstep(.012,.065,fracture);
        wall+=vec3(.24,.23,.18)*vein*(.45+calcite);
        float wallWet=smoothstep(.60,.82,patch)*(.25+.75*slate);
        wall*=1.-wallWet*.43;
        // Independent, granular sediment map, compacted center track and irregular water.
        vec3 sand=texture2D(sediment,P.xz*1.22).rgb;
        float grit=texture2D(sediment,P.xz*4.8+vec2(.31,.67)).r;
        float floorMacro=texture2D(sediment,P.xz*.19).r;
        float track=1.-smoothstep(.23,.94,localX+.16*sin(s*.91)+.17*(floorMacro-.5));
        float poolRegion=max(slate,calcite);
        float puddle=smoothstep(.52,.67,floorMacro+.12*poolRegion)*smoothstep(.27,.73,1.-localX*.32);
        vec3 dirt=mix(vec3(.35,.29,.23),vec3(.58,.47,.33),smoothstep(.28,.70,sand.r));
        dirt=mix(dirt,vec3(.48,.43,.35)*(.87+.22*grit),track*.65);
        dirt*=.79+.45*grit;
        dirt=mix(dirt,vec3(.16,.18,.17)*(.8+.4*sand.r),puddle*.85);
        // Independent roof texture: cool damp pockets, broken rock and calcite streaks.
        vec3 roofTex=texture2D(ceilingMap,P.xz*.72+vec2(P.y*.13,-P.y*.18)).rgb;
        float roofMacro=texture2D(ceilingMap,P.xz*.14).r;
        float roofFine=texture2D(ceilingMap,P.xz*2.6).r;
        float roofWet=smoothstep(.40,.73,roofMacro+.13*slate+.06*calcite);
        vec3 roof=mix(vec3(.27,.31,.35),vec3(.13,.18,.23),roofWet);
        roof*=.53+.88*roofTex.r;
        float roofBreak=abs(fract(roofTex.r*2.2+P.z*.28+P.x*.41)-.5);
        roof*=.48+.52*smoothstep(.02,.11,roofBreak);
        roof+=vec3(.18,.17,.13)*smoothstep(.56,.82,roofFine)*calcite*.55;
        vec3 base=dirt*weights.x+wall*weights.y+roof*weights.z;
        vec3 perturb=weights.x*vec3(sand.g-.5,0.,sand.b-.5)*.58+
          weights.y*grad*1.65+weights.z*vec3(roofTex.g-.5,0.,roofTex.b-.5)*1.12;
        perturb*=1.-weights.x*puddle*.75;
        n=normalize(n-perturb);
        vec3 toLight=light-P;
        float ld=max(length(toLight),.001);
        vec3 L=toLight/ld;
        float angle=dot(-L,normalize(aim+vec3(0.,0.,-.00001)));
        float cone=mix(.16*smoothstep(.42,.69,angle)+.9*smoothstep(.65,.94,angle)+.55*smoothstep(.92,1.,angle),
          .06*smoothstep(.65,.88,angle)+2.25*smoothstep(.90,.995,angle),focus)*beam;
        float diffuse=max(0.,dot(n,L));
        float gloss=weights.x*puddle*.85+weights.y*wallWet*.5+weights.z*roofWet*.78;
        float shine=pow(max(0.,dot(reflect(-L,n),V)),mix(12.,58.,weights.x*puddle))*gloss;
        vec3 ambient=base*vec3(.14,.16,.19)*(.45+.55*diffuse);
        vec3 col=ambient+cone*(base*(.24+diffuse)*vec3(1.12,1.,.86)+vec3(.72,.80,.85)*shine)/(1.+.105*ld*ld);
        col=mix(col,vec3(.012,.018,.024),smoothstep(3.,mix(17.,25.,focus),d));
        gl_FragColor=vec4(col,1.);
      }`
  });
}
