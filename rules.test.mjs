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
