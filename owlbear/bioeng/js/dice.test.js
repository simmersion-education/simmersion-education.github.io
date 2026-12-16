import assert from "node:assert/strict";
import test from "node:test";
import { bandForTotal, headline, pickLine, roll2d6 } from "./dice.js";
import { clampTracker, normaliseState, stepTracker } from "./state.js";

test("2d6 bands match fail-forward cuts", () => {
  assert.equal(bandForTotal(2), "change");
  assert.equal(bandForTotal(6), "change");
  assert.equal(bandForTotal(7), "cost");
  assert.equal(bandForTotal(9), "cost");
  assert.equal(bandForTotal(10), "full");
  assert.equal(bandForTotal(12), "full");
});

test("a seeded roll stays inside 2d6", () => {
  let seed = 7;
  const rng = () => {
    seed = (seed * 17 + 3) % 100;
    return seed / 100;
  };
  const roll = roll2d6(rng);
  assert.equal(roll.dice.length, 2);
  assert.ok(roll.dice[0] >= 1 && roll.dice[0] <= 6);
  assert.ok(roll.dice[1] >= 1 && roll.dice[1] <= 6);
  assert.equal(roll.total, roll.dice[0] + roll.dice[1]);
  assert.equal(roll.band, bandForTotal(roll.total));
});

test("the same dice pick the same line", () => {
  const lines = ["one", "two", "three"];
  assert.equal(pickLine(lines, [1, 1]), pickLine(lines, [1, 1]));
  assert.equal(pickLine([], [1, 1]), "");
});

test("headlines stay short enough for a notification", () => {
  const text = headline({
    roller: "Sam",
    total: 11,
    band: "full",
    checkName: "Hold containment",
    text: "The valve seats properly.",
  });
  assert.match(text, /11 on 2d6/);
  assert.match(text, /Full success/);
  assert.ok(text.length <= 220);
});

const mission = {
  trackers: [
    { id: "containment", min: 0, max: 5, start: 3, labels: ["A", "B", "C", "D", "E", "F"] },
  ],
};

test("trackers clamp and step without leaving the scale", () => {
  assert.equal(clampTracker(mission.trackers[0], 9), 5);
  assert.equal(clampTracker(mission.trackers[0], -2), 0);
  const start = normaliseState(mission, null);
  assert.equal(start.trackers.containment, 3);
  const up = stepTracker(mission, start, "containment", 1);
  assert.equal(up.trackers.containment, 4);
  const junk = normaliseState(mission, { trackers: { containment: "nope" } });
  assert.equal(junk.trackers.containment, 3);
});
