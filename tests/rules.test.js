import test from "node:test";
import assert from "node:assert/strict";
import { fresh, move, tick, use, center, width, near } from "../src/rules.js";
test("Zával a boční hranice", () => {
  const p = fresh();
  for (let i = 0; i < 100; i++) move(p, 1, -0.1);
  assert.equal(p.s, -1.45);
  assert.ok(p.x < center(p.s) + width(p.s));
});
test("Bez pojistky nelze spustit ventilaci", () => {
  const p = fresh();
  p.s = 29;
  use(p);
  assert.equal(p.phase, "play");
});
test("Průchod, blokace stropem a restart", () => {
  const p = fresh();
  for (let i = 0; i < 340; i++) {
    move(p, 0, 0.1);
    if (near(p)) use(p);
    if (i === 150) {
      assert.ok(p.s <= 14);
      p.duck = true;
    }
  }
  assert.equal(p.phase, "won");
  assert.ok(p.cell && p.fuse);
  assert.equal(fresh().fuse, false);
});
test("Baterie, vzduch a běh", () => {
  const p = fresh();
  p.on = false;
  tick(p, 10, false);
  assert.equal(p.power, 60);
  p.on = true;
  tick(p, 53, false);
  assert.equal(p.on, false);
  assert.ok(p.air > 0);
  tick(p, 35, true);
  assert.equal(p.phase, "lost");
});
