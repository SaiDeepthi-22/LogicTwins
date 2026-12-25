import test from "node:test";
import assert from "node:assert/strict";
import { solve, games, match, calendar } from "./logic.js";
const expected = [
  [
    [1, 2, 3, 0],
    [3, 1, 2, 0],
  ],
  [
    [2, 3, 5],
    [3, 5],
  ],
  [[7], [9]],
  [
    [4, 2, 3, 1],
    [2, 4, 1, 3],
  ],
  [
    [1, 2, 7, 7],
    [7, 7, 2, 1],
  ],
];
games.forEach(([name, a], i) =>
  test(name, () =>
    assert.deepEqual([solve(i, a), solve(i, a, true)], expected[i]),
  ),
);
test("IST conversion", () =>
  assert.match(calendar("2026-12-27T17:30"), /20261227T120000Z/));
test("match", () => assert.equal(match([1, 2, 3], [1, 2, 4]), 67));
