import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { center, width, floor, height, obstacles, pickups } from "./rules.js";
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
  for (let j = 0; j <= 740; j++) {
    const s = j * 0.1 - 5;
    for (let k = 0; k < sides; k++) {
      const a = (k * 2 * Math.PI) / sides,
        shape = (v) => Math.sign(v) * Math.pow(abs(v), 0.61);
      const x = shape(cos(a)),
        y = shape(sin(a));
      const u = s + 0.055 * (rand() - 0.5);
      const roofHeight = height(s);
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
          (1 + y) * roofHeight * 0.5 +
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
  const stride=sides*6;
  for(let j=0;j<740;j+=80){
    const g=new T.BufferGeometry(),start=j*stride*3,end=Math.min(740,j+80)*stride*3;
    for(const key of ["position","normal"])g.setAttribute(key,new T.Float32BufferAttribute(flat.attributes[key].array.slice(start,end),3));
    g.computeBoundingSphere();scene.add(new T.Mesh(g,stone));
  }
  tube.dispose();flat.dispose();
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
  for (let i = 0; i < 1700; i++) {
    const s = rand() * 71 - 4,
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
  for (let i = 0; i < 60; i++) rubble(rand() * 5 - 2.5, 69, rand() * 3, 0.76);
  for(const o of obstacles)rubble(o.x,o.s,.14,o.r,1);
  const geo = mergeGeometries(parts);
  scene.add(new T.Mesh(geo, stone));
  for(const g of parts)g.dispose();
  const box = (parent, x, y, z, w, h, d, color) => {
    const m = new T.Mesh(
      new T.BoxGeometry(w, h, d),
      new T.MeshStandardMaterial({ color, roughness:.74, metalness:.18 }),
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
  const items = pickups.map(o=>group(o.s,o.x));
  items.forEach((g, i) => {
    const color = i===0 ? 0xffae41 : i===2 ? 0x6daaff : 0x73cbbc;
    g.rotation.y = i ? -0.32 : 0.26;
    box(g, 0, 0.19, 0, 0.55, 0.38, 0.38, 0x423e34);
    box(g, 0, 0.37, 0, 0.58, 0.075, 0.41, color);
    for (const x of [-0.19, 0.19])
      box(g, x, 0.24, 0.21, 0.045, 0.27, 0.03, 0x181b1c);
    box(g, 0, 0.49, 0, 0.24, 0.15, 0.13, 0x242526);
    box(g, 0, 0.49, 0.068, 0.15, 0.08, 0.01, color);
    box(g, 0, 0.83, 0, 0.085, 0.085, 0.085, color).rotation.z = 0.785;
  });
  const fan = group(29, .9);
  fan.scale.set(.43,.7,.5);
  fan.rotation.y=-.65;
  box(fan, 0, 1.3, 0, 3.8, 3, 0.3, 0x282e2e);
  for (let i = -6; i <= 6; i++)
    box(fan, i * 0.24, 1.3, 0.16, 0.022, 3, 0.02, 0x47473f);
  const disc = new T.Mesh(
    new T.CircleGeometry(0.84, 48),
    new T.MeshStandardMaterial({ color: 0x101518 }),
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
  const gate=group(31,0);
  box(gate,0,1.3,0,2.4,2.5,.18,0x444c4d);
  for(let i=-4;i<=4;i++)box(gate,i*.25,1.3,.14,.045,2.5,.08,0x869090);
  const lift=group(68.1,0);
  box(lift,0,1.4,0,3.8,3,.32,0x303b40);
  for(const x of [-.9,.9])box(lift,x,1.35,.2,1.65,2.65,.12,0x536069);
  box(lift,0,1.1,.29,.27,.39,.11,0x344c50);
  for(const x of [-1.25,1.25])box(lift,x,2.3,.31,.16,.12,.08,0xff9a32);
  for(const s of [4,12,24,34,48,59,64]){
    const g=group(s,0),w=width(s)-.28;
    for(const x of [-w,w])box(g,x,1.25,0,.19,2.5,.24,0x443329);
    box(g,0,2.48,0,w*2+.24,.2,.26,0x503b2b);
  }
  return {stone,items,gate};
}
