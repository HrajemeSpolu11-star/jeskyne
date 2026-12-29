import * as T from "three";
import { world } from "./world.js";
import { loadPhotoTextures } from "./texture-loader.js";
import {
  fresh,
  clamp,
  move,
  tick,
  use,
  near,
  low,
  floor,
  center,
  pickups,
} from "./rules.js";
const el = (id) => document.getElementById(id);
el("error").textContent =
  "Grafiku se nepodařilo spustit. Zkontroluj WebGL 2 a hardwarovou akceleraci.";
el('start').disabled=true;
const renderer = new T.WebGLRenderer(),
  scene = new T.Scene(),
  camera = new T.PerspectiveCamera(73, 1, 0.035, 80);
document.body.append(renderer.domElement);
scene.background = new T.Color(0x040608);
scene.fog = new T.Fog(0x040608, 6, 25);
const { stone, items, gate, airFX } = world(scene),
  uniforms = stone.uniforms;
let graphicsFailed=false,texturesLoaded=false;
renderer.debug.onShaderError=(gl,program,vertex,fragment)=>{
  graphicsFailed=true;el('start').disabled=true;
  el('error').textContent='Chyba grafického shaderu. Zobraz konzoli F12 pro detail.';
  console.error('Cave shader error',gl.getProgramInfoLog(program),gl.getShaderInfoLog(vertex),gl.getShaderInfoLog(fragment));
};
const torch=new T.SpotLight(0xffe6c6,9,24,.56,.45,1.6);
scene.add(torch,torch.target,new T.AmbientLight(0x8799ad,.12));
let vx=0,vs=0,beam=1;
let economy = true,
  show = false,
  frames = 0,
  last = 0,
  mode = "menu",
  p = fresh(),
  yaw = -0.22,
  pitch = -0.12,
  age = 0,
  walk = 0,
  step = 0,
  audio;
let dripClock=0;
const keys = new Set();
function resize() {
  const scale = Math.min(
    1,
    (economy ? 1152 : 1920) / innerWidth,
    (economy ? 648 : 1080) / innerHeight,
  );
  renderer.setSize(innerWidth * scale, innerHeight * scale, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  el("quality").textContent = economy ? "Úsporná grafika" : "Jemná grafika · částice";
}
resize();
addEventListener("resize", resize);
function sound(hz, duration, volume) {
  if (!audio) return;
  const osc = audio.createOscillator(),
    gain = audio.createGain(),
    t = audio.currentTime;
  osc.frequency.value = hz;
  osc.frequency.exponentialRampToValueAtTime(hz * 0.38, t + duration);
  gain.gain.value = volume;
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(t + duration);
}
function stop(reason) {
  if (mode !== "play") return;
  mode = reason;
  keys.clear();vx=vs=0;
  document.exitPointerLock?.();
  el("hud").hidden = true;
  el("menu").hidden = false;
  el("title").textContent = {
    pause: "PAUZA",
    won: "NÁDECH",
    lost: "BEZ DECHU",
  }[mode];
  el("story").textContent = {
    pause: "Vzduch i baterie zůstávají během pauzy beze změny.",
    won:
      "Výtah se rozběhl. Unikl jsi ze zavalené štoly. Čas průchodu " +
      age.toFixed(1) +
      " s.",
    lost: "Došel ti vzduch. Obnov ventilaci co nejdříve.",
  }[mode];
  el("start").textContent = mode === "pause" ? "Pokračovat →" : "Znovu →";
}
el("start").onclick = () => {
  if (mode !== "pause") {
    p = fresh();
    age = walk = step = 0;vx=vs=0;beam=1;
    yaw = -0.22;
    pitch = -0.14;
  }
  mode = "play";
  el("menu").hidden = true;
  el("hud").hidden = false;
  renderer.domElement.requestPointerLock?.()?.catch(() => {});
  if (window.AudioContext) {
    audio ??= new AudioContext();
    audio.resume();
    sound(79, 0.7, 0.13);
  }
};
document.addEventListener("pointerlockchange", () => {
  if (!document.pointerLockElement) stop("pause");
});
addEventListener("blur", () => stop("pause"));
addEventListener("mousemove", (e) => {
  if (mode === "play" && (document.pointerLockElement || e.buttons & 1)) {
    yaw -= e.movementX * 0.0023;
    pitch = clamp(pitch - e.movementY * 0.0023, -1.45, 1.45);
  }
});
addEventListener("keyup", (e) => keys.delete(e.code));
addEventListener("keydown", (e) => {
  const k = e.code;
  if (e.repeat) return;
  if(k==='KeyT'&&texturesLoaded){uniforms.textureView.value=1-uniforms.textureView.value;el('texture-status').textContent=uniforms.textureView.value?'TEXTURY: DIAGNOSTIKA':'TEXTURY 6/6';}
  if (k === "KeyG") {
    economy = !economy;
    resize();
    if (mode !== "play") renderer.render(scene, camera);
  }
  if (mode !== "play") return;
  keys.add(k);
  if (k === "KeyP" || k === "Escape") stop("pause");
  if (k === "KeyI") show = !show;
  if (k === "KeyF" && p.power) p.on = !p.on;
  if(k==="KeyR")p.mode=p.mode==="wide"?"focus":"wide";
  if (k === "KeyC" && !low(p.s)) p.duck = !p.duck;
  if (k === "KeyE" && near(p)) {
    use(p);
    sound(430, 0.19, 0.07);
    if (p.phase === "won") stop("won");
  }
});
const held = (k) => Number(keys.has(k));
function update(dt) {
  age += dt;
  if((p.s>19&&p.s<28)||(p.s>37&&p.s<49)){
    dripClock+=dt;
    if(dripClock>2.8+1.4*Math.sin(age*.7)){sound(1050,.085,.023);dripClock=0;}
  }else dripClock=0;
  yaw += (held("ArrowLeft") - held("ArrowRight")) * dt * 1.95;
  pitch = clamp(
    pitch + (held("ArrowUp") - held("ArrowDown")) * dt * 1.45,
    -1.45,
    1.45,
  );
  const x = held("KeyD") - held("KeyA"),
    z = held("KeyW") - held("KeyS"),
    len = Math.hypot(x, z);
  const rush=Boolean(len&&!p.duck&&p.stamina>5&&(held("ShiftLeft")||held("ShiftRight")));
  const speed=p.duck?1.05:rush?3.6:2.05;
  const tx=len?speed*(x*Math.cos(yaw)-z*Math.sin(yaw))/len:0;
  const ts=len?speed*(z*Math.cos(yaw)+x*Math.sin(yaw))/len:0;
  vx=T.MathUtils.damp(vx,tx,len?10:17,dt);vs=T.MathUtils.damp(vs,ts,len?10:17,dt);
  const ox=p.x,os=p.s;move(p,vx*dt,vs*dt);
  walk+=Math.hypot(p.x-ox,p.s-os);
  if(walk>step){sound(p.duck?72:92,.13,rush?.09:.055);step=walk+(p.duck?.48:.76);}
  tick(p,dt,rush);
  if (p.phase === "lost") return stop("lost");
  const hint={fuse:"E / Vzít pojistku",cell:"E / Vyměnit baterii",cell2:"E / Vyměnit baterii",card:"E / Vzít přístupovou kartu",fan:p.fuse?"E / Obnovit ventilaci":"Chybí pojistka",lift:p.card?"E / Spustit výtah":"Chybí přístupová karta"};
  el("tip").textContent=hint[near(p)]||(p.s<-.95?"Zával · tudy ne":low(p.s)?"Nízký strop":!p.duck&&((p.s>12&&p.s<19)||(p.s>51&&p.s<58))?"C / Přikrčit se":p.duck?"C / Postavit se":"");
  el("task").textContent=!p.fuse?"Najdi žlutou bednu s pojistkou":!p.vent?"Obnov ventilaci a otevři cestu":!p.card?"Najdi přístupovou kartu ve velkém dómu":"Dostaň se k výtahu";
  el("meters").textContent =
    "Vzduch   " +
    Math.ceil(p.air) +
    " %\nSvítilna " +
    Math.ceil(p.power) +
    " %" +
    (p.on ? "" : " · vypnuto")+"\nVýdrž "+Math.ceil(p.stamina)+" %\nRežim "+(p.mode==="focus"?"dálkový":"široký")+" · R";
  el("meters").style.color = p.air < 25 ? "#ff814d" : "#fff";
}
let previous = performance.now(),
  eye = 1.48;
function frame(t) {
  const dt = Math.min(0.1, (t - previous) / 1000);
  previous = t;
  if (mode === "play") update(dt);
  if (mode === "play" || mode === "menu") {
    const intro = mode === "menu";
    eye = p.duck
      ? T.MathUtils.damp(eye, 0.88, 14, dt)
      : T.MathUtils.damp(eye, 1.53, 12, dt);
    camera.position.set(
      p.x,
      floor(p.s) +
        (intro
          ? 1.42
          : eye -
            0.93 * (1 - clamp(age / 1.65, 0, 1)) +
            0.023 * Math.sin(walk * 8.5) * Math.min(1,Math.hypot(vx,vs))),
      -p.s,
    );
    camera.rotation.set(intro ? -0.1 : pitch, intro ? 0.24 : yaw, 0, "YXZ");
    camera.getWorldDirection(uniforms.aim.value);
    uniforms.light.value
      .set(0.24, -0.24, 0)
      .applyQuaternion(camera.quaternion)
      .add(camera.position);
    beam=T.MathUtils.damp(beam,p.on?Math.min(1,.17+p.power/24):0,12,dt);
    const flicker=p.power<10&&p.on?(.78+.22*Math.sin(age*19)**2):1;
    uniforms.beam.value=beam*flicker;
    uniforms.focus.value=T.MathUtils.damp(uniforms.focus.value,p.mode==="focus"?1:0,9,dt);
    torch.position.copy(uniforms.light.value);
    torch.target.position.copy(torch.position).addScaledVector(uniforms.aim.value,10);
    torch.angle=.56-.29*uniforms.focus.value;torch.intensity=9*beam*flicker;
    items.forEach((g,i)=>g.visible=!p[pickups[i].id]);gate.visible=!p.vent;
    airFX.update(dt,!economy);
    renderer.render(scene, camera);
    frames++;
    if (t - last > 650) {
      el("stats").textContent = show
        ? Math.round((frames * 1000) / (t - last)) +
          " FPS · " +
          renderer.info.render.triangles +
          " △ · " +
          renderer.info.render.calls +
          " volání"
        : "";
      last = t;
      frames = 0;
    }
  }
  requestAnimationFrame(frame);
}
el("error").textContent="Načítám obrazové textury…";
loadPhotoTextures(uniforms,renderer,(done,total)=>{el("error").textContent="Textury "+done+"/"+total;})
  .then(count=>{
    texturesLoaded=true;
    el("texture-status").textContent="TEXTURY "+count+"/6";
    previous=performance.now();frame(previous);
    if(!graphicsFailed){el("error").textContent="";el("start").disabled=false;}
  }).catch(err=>{el("error").textContent="Textury se nepodařilo načíst: "+err.message;console.error(err);});
