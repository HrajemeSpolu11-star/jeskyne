import * as T from "three";
import { world } from "./world.js";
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
} from "./rules.js";
const el = (id) => document.getElementById(id);
el("error").textContent =
  "Grafiku se nepodařilo spustit. Zkontroluj WebGL 2 a hardwarovou akceleraci.";
const renderer = new T.WebGLRenderer(),
  scene = new T.Scene(),
  camera = new T.PerspectiveCamera(73, 1, 0.035, 50);
document.body.append(renderer.domElement);
scene.background = new T.Color(0x040608);
scene.fog = new T.Fog(0x040608, 2, 11);
const { stone, items } = world(scene),
  uniforms = stone.uniforms;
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
  el("quality").textContent = economy ? "Úsporná grafika" : "Jemná grafika";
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
  keys.clear();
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
      "Ventilátor se rozběhl. Přežil jsi první zával. Čas průchodu " +
      age.toFixed(1) +
      " s.",
    lost: "Došel ti vzduch. Pojistku hledej ve žluté bedně před průlezem.",
  }[mode];
  el("start").textContent = mode === "pause" ? "Pokračovat →" : "Znovu →";
}
el("start").onclick = () => {
  if (mode !== "pause") {
    p = fresh();
    age = walk = step = 0;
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
  yaw += (held("ArrowLeft") - held("ArrowRight")) * dt * 1.95;
  pitch = clamp(
    pitch + (held("ArrowUp") - held("ArrowDown")) * dt * 1.45,
    -1.45,
    1.45,
  );
  const x = held("KeyD") - held("KeyA"),
    z = held("KeyW") - held("KeyS"),
    len = Math.hypot(x, z);
  const rush = len && !p.duck && (held("ShiftLeft") || held("ShiftRight"));
  if (len) {
    const d = (dt * (p.duck ? 1.08 : rush ? 3.5 : 1.9)) / len;
    move(
      p,
      d * (x * Math.cos(yaw) - z * Math.sin(yaw)),
      d * (z * Math.cos(yaw) + x * Math.sin(yaw)),
    );
    walk += d * len;
    if (walk > step) {
      sound(92, 0.16, 0.069);
      step = walk + 0.74;
    }
  }
  tick(p, dt, rush);
  if (p.phase === "lost") return stop("lost");
  const hint = {
    fuse: "E  /  Vzít pojistku",
    cell: "E  /  Vyměnit baterii",
    fan: p.fuse
      ? "E  /  Spustit ventilaci"
      : "Chybí pojistka · vrať se ke žluté bedně",
  };
  el("tip").textContent =
    hint[near(p)] ||
    (p.s < -0.95
      ? "Zával · tudy se nedostanu"
      : !p.duck && p.s > 12.5 && p.s < 19.5
        ? "C  /  Přikrčit se"
        : low(p.s)
          ? "Nízký strop"
          : p.duck
            ? "C  /  Postavit se"
            : "");
  el("task").textContent = p.fuse
    ? "Spusť ventilaci na konci štoly"
    : "Najdi žlutou bednu s pojistkou";
  el("meters").textContent =
    "Vzduch   " +
    Math.ceil(p.air) +
    " %\nSvítilna " +
    Math.ceil(p.power) +
    " %" +
    (p.on ? "" : " · vypnuto");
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
      ? Math.min(1.05, T.MathUtils.damp(eye, 0.92, 12, dt))
      : T.MathUtils.damp(eye, 1.53, 12, dt);
    camera.position.set(
      p.x,
      floor(p.s) +
        (intro
          ? 1.42
          : eye -
            0.93 * (1 - clamp(age / 1.65, 0, 1)) +
            0.023 * Math.sin(walk * 8.5)),
      -p.s,
    );
    camera.rotation.set(intro ? -0.1 : pitch, intro ? 0.24 : yaw, 0, "YXZ");
    camera.getWorldDirection(uniforms.aim.value);
    uniforms.light.value
      .set(0.24, -0.24, 0)
      .applyQuaternion(camera.quaternion)
      .add(camera.position);
    uniforms.beam.value = p.on ? 1 : 0;
    items[0].visible = !p.fuse;
    items[1].visible = !p.cell;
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
frame(previous);
el("error").textContent = "";
