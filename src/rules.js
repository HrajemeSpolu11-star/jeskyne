export const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
export const center = (s) =>
  1.35 * Math.sin(s * 0.32) + 0.64 * Math.cos(s * 0.52) - 0.64;
export const width = (s) =>
  1.54 +
  0.23 * Math.cos(s * 0.76) +
  0.17 * Math.sin(s * 1.41) +
  0.42 * Math.cos(s * 0.42);
export const floor = (s) => 0.11 * Math.sin(s * 0.88) - s * 0.032;
export const low = (s) => s > 14 && s < 18;
export const fresh = () => ({
  s: 0,
  x: 0,
  air: 100,
  power: 60,
  on: true,
  duck: false,
  fuse: false,
  cell: false,
  phase: "play",
});
export function move(p, dx, ds) {
  const s = clamp(p.s + ds, -1.45, 29.3);
  if (!low(s) || p.duck) p.s = s;
  const c = center(p.s),
    r = width(p.s) - 0.54;
  p.x = clamp(p.x + dx, c - r, c + r);
}
export function tick(p, dt, rush) {
  p.air = Math.max(0, p.air - dt * (rush ? 1.55 : 0.78));
  if (p.on) p.power = Math.max(0, p.power - dt * 1.15);
  if (!p.power) p.on = false;
  if (!p.air) p.phase = "lost";
}
export function near(p) {
  if (!p.fuse && Math.abs(p.s - 8) < 1.9) return "fuse";
  if (!p.cell && Math.abs(p.s - 21) < 1.9) return "cell";
  if (p.s > 27.8) return "fan";
}
export function use(p) {
  switch (near(p)) {
    case "fuse":
      p.fuse = true;
      break;
    case "cell":
      p.cell = true;
      p.power = 100;
      p.on = true;
      break;
    case "fan":
      if (p.fuse) p.phase = "won";
  }
}
