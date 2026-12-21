import test from "node:test";
import assert from "node:assert/strict";
import { createFlake, flakeCount, stepFlake } from "../src/utils/snowfall.js";

test("số bông tuyết theo bề rộng màn hình, có chặn dưới và trên", () => {
  assert.equal(flakeCount(320), 40);
  assert.equal(flakeCount(1280), 91);
  assert.equal(flakeCount(4000), 140);
});

test("bông tuyết rơi xuống, lệch ngang và quay vòng khi ra khỏi màn hình", () => {
  const flake = createFlake(800, 600, () => 0.5, true);
  const y = flake.y;
  assert.equal(stepFlake(flake, 0.5, 1, 800, 600), false);
  assert.ok(flake.y > y);
  flake.y = 700;
  assert.equal(stepFlake(flake, 0.016, 1, 800, 600), true);
  flake.x = -50;
  stepFlake(flake, 0.016, 0, 800, 600);
  assert.ok(flake.x > 700);
  assert.ok(createFlake(800, 600, () => 0.5, false).y < 0);
});
