import assert from "node:assert/strict";
import { play, fresh } from "./rules.ts";
const s = fresh(),
  [dad, mady] = s.players;
dad.coins = 2000;
for (let i = 0; i < 10; i++) {
  play(s, 0, "buy", i);
  play(s, 0, "prank", i);
  assert.deepEqual(mady.mess, [i]);
  play(s, 1, "clean", i);
}
for (const i of [10, 11]) {
  play(s, 1, "buy", i);
  play(s, 1, "toggle", i);
  play(s, 0, "buy", 0);
  play(s, 0, "prank", 0);
  assert.equal(mady.mess.length, 0);
  assert.equal(dad.mess.length, i - 10);
}
for (let i = 0; i < 5; i++) {
  play(s, 0, "score", i, 9);
  play(s, 1, "score", i, 10);
  assert.equal(s.duels[i], null);
  assert.equal(mady.wins, i + 1);
}
play(s, 0, "daily", 0);
assert.throws(() => play(s, 0, "daily", 0));
import { defaults } from "./rules.ts";
const d = defaults(1);
d.garden.push([2, 100, 390]);
play(s, 1, "design", 0, 0, d);
assert.deepEqual(mady.design, d);
assert.throws(() => play(s, 0, "design", 0, 0, { ...d, look: [20] }));
assert.throws(() =>
  play(s, 0, "design", 0, 0, { ...d, garden: [[22, 0, -4]] }),
);
const world = fresh(),
  [a, b] = world.players;
const cabin = { ...defaults(0), house: 0 };
assert.throws(() => play(world, 0, "design", 0, 0, cabin));
play(world, 0, "work", 1, 0);
const ref = a.job.ref;
play(world, 0, "collect", 1, ref);
assert.throws(() => play(world, 0, "collect", 1, ref));
play(world, 0, "design", 0, 0, cabin);
assert.equal(a.coins, 5);
play(world, 0, "design", 0, 0, defaults(0));
play(world, 0, "design", 0, 0, cabin);
assert.equal(a.coins, 5);
play(world, 0, "send", 1, 0, undefined, "hi");
assert.equal(b.unread, true);
play(world, 1, "scoop", 0, 0);
assert.equal(b.stink, false);
a.coins = b.coins = 500;
play(world, 1, "camera", 0, 0);
play(world, 0, "door", 0, 0);
assert.equal(b.fire, 0);
play(world, 1, "camera", 0, 0);
b.placed.push(10);
play(world, 0, "door", 0, 3);
assert.equal(b.fire, 3);
for (let i = 0; i < 3; i++) play(world, 1, "stomp", 0, 0);
assert.equal(b.fire, 0);
b.placed.push(11);
play(world, 0, "door", 0, 0);
assert.equal(a.fire, 3);
import { prepareLots, estimate } from "./rules.ts";
const old = fresh();
delete old.players[0].built;
old.players[0].design = structuredClone(d);
old.players[0].placed = [11, 14];
prepareLots(old);
assert.equal(old.players[0].design.garden.length, 0);
assert.equal(estimate(old.players[0], d), 0);
assert.equal(old.players[0].bag[14], 1);
const pondWorld = fresh();
const yard = defaults(0);
yard.garden = [
  [9, 120, 340],
  [14, 160, 450],
];
play(pondWorld, 0, "design", 0, 0, yard);
assert.equal(pondWorld.players[0].coins, 20);
play(pondWorld, 0, "design", 0, 0, defaults(0));
assert.equal(estimate(pondWorld.players[0], yard), 0);
import { newPlan, validPlan } from "./rules.ts";
const plan = newPlan();
assert(validPlan(plan));
plan.tiles[67] = 4;
assert(!validPlan(plan));
plan.tiles[67] = 0;
plan.pieces[0] = 500;
assert(!validPlan(plan));
