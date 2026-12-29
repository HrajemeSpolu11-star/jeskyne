import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { center, width, floor, clamp } from "./rules.js";
import { rock, random } from "./rock.js";
export function world(scene) {
  const rand = random(31),
    stone = rock(),
    parts = [],
    positions = [],
    indices = [];
  const { sin, cos, abs } = Math;
  // Sweep an uneven, rounded rectangular section along the mine.
  const sides = 84;
  for (let j = 0; j <= 378; j++) {
    const s = j * 0.1 - 5;
    for (let k = 0; k < sides; k++) {
      const a = (k * 2 * Math.PI) / sides,
        shape = (v) => Math.sign(v) * Math.pow(abs(v), 0.61);
      const x = shape(cos(a)),
        y = shape(sin(a));
      const u = s + 0.055 * (rand() - 0.5);
      const roof = 2.78 + 0.22 * sin(s * 1.6) + 0.19 * cos(s * 0.7);
      const height =
        roof + (1.33 - roof) * clamp(Math.min(s - 14, 18 - s) * 1.8, 0, 1);
      const layer = 3.1 * y - 0.77 * u + 0.22 * sin(u * 1.8) + x * 0.6;
      const tooth =
        0.095 * sin(layer * 4) +
        0.055 * sin(layer * 8) +
        0.05 * cos(u * 4 + k * 0.27) +
        0.14 * (rand() - 0.5);
      const r = width(u) + tooth + 0.08 * sin(k * 0.48 + u);
      positions.push(
        center(u) + x * r,
        floor(u) +
          (1 + y) * height * 0.5 +
          (y < -0.78 ? 0.026 * (rand() - 0.5) : tooth * 0.68),
        -u,
      );
      if (j) {
        const i = j * sides + k,
          l = j * sides + ((k + 1) % sides);
        indices.push(i, l, l - sides, i, l - sides, i - sides);
      }
    }
  }
  const tube = new T.BufferGeometry();
  tube.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  tube.setIndex(indices);
  tube.computeVertexNormals();
  const flat = tube.toNonIndexed(),
    smooth = flat.attributes.normal.clone();
  flat.computeVertexNormals();
  const normals = flat.attributes.normal;
  for (let i = 0; i < normals.array.length; i++)
    normals.array[i] = 0.63 * normals.array[i] + 0.37 * smooth.array[i];
  parts.push(flat);
  function rubble(x, s, y, r, detail = 0) {
    const g = new T.IcosahedronGeometry(r, detail);
    g.deleteAttribute("uv");
    g.scale(1, 0.38 + 0.52 * rand(), 0.55 + 0.65 * rand());
    g.rotateX(rand() * 0.7);
    g.rotateY(rand() * 6);
    g.rotateZ(rand() - 0.5);
    g.translate(center(s) + x, floor(s) + y, -s);
    parts.push(g);
  }
  for (let i = 0; i < 940; i++) {
    const s = rand() * 35 - 4,
      edge = rand() < 0.8;
    rubble(
      (rand() < 0.5 ? 1 : -1) *
        (edge ? width(s) * (0.69 + 0.32 * rand()) : rand()),
      s,
      0,
      edge ? 0.024 + rand() ** 3 * 0.25 : 0.015 + rand() * 0.05,
    );
  }
  for (let i = 0; i < 180; i++) {
    const y = rand() * 3.6;
    rubble(
      rand() * 5 - 2.5,
      -2.36 - y * 0.33 - rand() * 0.8,
      y,
      0.29 + rand() * 0.7,
      1,
    );
  }
  for (let i = 0; i < 60; i++) rubble(rand() * 5 - 2.5, 31.8, rand() * 3, 0.76);
  const geo = mergeGeometries(parts);
  scene.add(new T.Mesh(geo, stone));
  const box = (parent, x, y, z, w, h, d, color) => {
    const m = new T.Mesh(
      new T.BoxGeometry(w, h, d),
      new T.MeshBasicMaterial({ color }),
    );
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  function group(s, x) {
    const g = new T.Group();
    g.position.set(center(s) + x, floor(s), -s);
    scene.add(g);
    return g;
  }
  const items = [group(8, -0.52), group(21, 0.48)];
  items.forEach((g, i) => {
    const color = i ? 0x73cbbc : 0xffae41;
    g.rotation.y = i ? -0.32 : 0.26;
    box(g, 0, 0.19, 0, 0.55, 0.38, 0.38, 0x423e34);
    box(g, 0, 0.37, 0, 0.58, 0.075, 0.41, color);
    for (const x of [-0.19, 0.19])
      box(g, x, 0.24, 0.21, 0.045, 0.27, 0.03, 0x181b1c);
    box(g, 0, 0.49, 0, 0.24, 0.15, 0.13, 0x242526);
    box(g, 0, 0.49, 0.068, 0.15, 0.08, 0.01, color);
    box(g, 0, 0.83, 0, 0.085, 0.085, 0.085, color).rotation.z = 0.785;
  });
  const fan = group(30, 0);
  box(fan, 0, 1.3, 0, 3.8, 3, 0.3, 0x282e2e);
  for (let i = -6; i <= 6; i++)
    box(fan, i * 0.24, 1.3, 0.16, 0.022, 3, 0.02, 0x47473f);
  const disc = new T.Mesh(
    new T.CircleGeometry(0.84, 48),
    new T.MeshBasicMaterial({ color: 0x101518 }),
  );
  disc.position.set(0, 1.42, 0.19);
  fan.add(disc);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    box(
      fan,
      0.43 * cos(a),
      1.42 + 0.43 * sin(a),
      0.22,
      0.71,
      0.24,
      0.05,
      0x555c57,
    ).rotation.z = a + 0.32;
  }
  for (let i = -4; i <= 4; i++)
    box(
      fan,
      0,
      1.42 + i * 0.18,
      0.26,
      2 * Math.sqrt(0.71 - (i * 0.18) ** 2),
      0.034,
      0.035,
      0x252928,
    );
  box(fan, 0, 0.51, 0.28, 0.44, 0.28, 0.13, 0xb0762c);
  box(fan, 0, 0.53, 0.35, 0.23, 0.055, 0.02, 0xff5322);
  return { stone, items };
}
