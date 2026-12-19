import assert from "node:assert/strict";
import { test } from "node:test";
import { start, step, turn, SIZE } from "./snake.ts";

test("moves, eats and grows", () => {
  let s = step(start());
  assert.deepEqual(s.body[0], [5, 7]);
  assert.equal(s.body.length, 3);
  for (let i = 0; i < 5; i++) s = step(s, () => 0);
  assert.equal(s.body.length, 4);
  assert.deepEqual(s.food, [0, 0]);
});

test("cannot reverse, dies at the wall", () => {
  let s = turn(start(), [-1, 0]);
  assert.deepEqual(s.dir, [1, 0]);
  for (let i = 0; i < SIZE; i++) s = step(s);
  assert.equal(s.dead, true);
});
