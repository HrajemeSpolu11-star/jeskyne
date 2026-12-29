import * as T from "three";
export function random(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
// Periodic ridged noise, packed with two height derivatives for relief.
function stoneMap() {
  const N = 512,
    rand = random(417),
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
        h[j * N + i] += (0.19 - Math.abs(t)) * Math.pow(4 / m, 0.53);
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
    side: T.DoubleSide,
    uniforms: {
      stone: { value: stoneMap() },
      beam: { value: 1 },
      focus: { value: 0 },
      aim: { value: new T.Vector3() },
      light: { value: new T.Vector3() },
    },
    vertexShader: `varying vec3 P,N;
 void main(){P=(modelMatrix*vec4(position,1.)).xyz;N=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
    fragmentShader: `varying vec3 P,N;
 uniform sampler2D stone;
 uniform vec3 aim,light;
 uniform float beam,focus;
 void main(){
 vec3 V=cameraPosition-P;
 float d=length(V);
 V/=d;
 vec3 n=normalize(N);
 if(dot(V,n)<0.)n=-n;
 vec3 w=pow(abs(n),vec3(4.));w/=dot(w,vec3(1.));
 vec3 q=P*.63;
 vec3 a=texture2D(stone,q.zy).rgb,b=texture2D(stone,q.xz).rgb,c=texture2D(stone,q.xy).rgb;
 float h=dot(w,vec3(a.r,b.r,c.r));
 vec3 grad=w.x*vec3(0.,a.b-.5,a.g-.5)+w.y*vec3(b.g-.5,0.,b.b-.5)+w.z*vec3(c.g-.5,c.b-.5,0.);
 float patchy=texture2D(stone,vec2(P.x+P.z,P.y-.14*P.z)*.18).r;
 float strata=P.y+.18*P.z-.12*P.x+.16*patchy+.056*h;
 float seam=abs(fract(strata*2.1)-.5);
 float vein=1.-smoothstep(.004,.016,abs(fract(strata*.59+.19*P.z)-.5));
 float wet=smoothstep(.57,.84,patchy);
 vec3 base=mix(vec3(.32,.33,.34),vec3(.54,.42,.29),smoothstep(.35,.76,patchy));
 base*=.43+h*.98+.25*texture2D(stone,q.xz*4.+q.y).r;
 base*=.44+.56*smoothstep(0.,.075,seam);
 float crack=abs(fract(strata*3.7+.12*sin(P.z*1.9)+.22*patchy)-.5);
 base*=.62+.38*smoothstep(.015,.052,crack);
 base+=vec3(.17,.16,.14)*vein;
 vec3 L=normalize(light-P);
 n=normalize(n-grad*1.45);
 float angle=dot(-V,aim);
 float cone=mix(.13*smoothstep(.42,.68,angle)+.85*smoothstep(.65,.94,angle)+.62*smoothstep(.92,1.,angle),.05*smoothstep(.65,.88,angle)+2.25*smoothstep(.90,.995,angle),focus)*beam;
 float diffuse=max(0.,dot(n,L));
 float shine=pow(max(0.,dot(reflect(-L,n),V)),22.)*wet;
 vec3 col=base*vec3(.12,.15,.19)*(.35+.65*diffuse)+cone*(base*(.23+diffuse)*vec3(1.12,1.,.84)+.48*shine)/(1.+.118*d*d);
 col=mix(col,vec3(.016,.023,.032),smoothstep(2.,mix(15.,23.,focus),d));
 gl_FragColor=vec4(col,1.);
 }`,
  });
}
