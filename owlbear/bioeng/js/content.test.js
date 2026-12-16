import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { renderMissionMarkdown } from "./write-mission-md.js";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const read = (path) => readFileSync(join(root, path), "utf8");
const mission = JSON.parse(read("mission.json"));

const forbidden = /\b(calm|calmly|gore|gory|blood|horror|occult|demon|zombie|kill|corpse|wound)\b/i;

test("the mission has the playtest shape", () => {
  assert.ok(mission.zones.length >= 4 && mission.zones.length <= 6);
  assert.equal(mission.endings.length, 3);
  assert.ok(mission.endings.some((ending) => ending.kind === "Recoverable partial failure"));
  assert.equal(mission.debrief.length, 3);
  assert.equal(mission.checks.length, 6);
  assert.equal(mission.dice.fullAt, 10);
  assert.equal(mission.dice.costAt, 7);
  for (const check of mission.checks) {
    for (const band of ["full", "cost", "change"]) {
      assert.ok(check.bands[band].length > 0, `${check.id} ${band}`);
    }
  }
  for (const tracker of mission.trackers) {
    assert.equal(tracker.labels.length, tracker.max - tracker.min + 1);
    assert.ok(tracker.start >= tracker.min && tracker.start <= tracker.max);
  }
});

test("the reading copy matches the JSON", () => {
  assert.equal(read("mission.md"), renderMissionMarkdown(mission));
});

test("player-facing and guide copy avoids forbidden wording", () => {
  const files = [
    "mission.json",
    "mission.md",
    "README.md",
    "guide.html",
    "index.html",
    "background.html",
    "js/app.js",
    "js/dice.js",
  ];
  for (const file of files) {
    const hit = read(file).match(forbidden);
    assert.equal(hit, null, `${file} contains ${hit && hit[0]}`);
  }
});

test("the manifest matches the Owlbear manifest reference", () => {
  const manifest = JSON.parse(read("manifest.json"));
  assert.equal(manifest.manifest_version, 1);
  assert.ok(manifest.name.length <= 45);
  assert.ok(manifest.description.length <= 128);
  assert.ok(manifest.version.length <= 16);
  assert.equal(manifest.action.popover, "/owlbear/bioeng/index.html");
  assert.equal(manifest.action.icon, "/owlbear/bioeng/icon.svg");
  assert.equal(manifest.background_url, "/owlbear/bioeng/background.html");
  assert.ok(manifest.action.width > 0 && manifest.action.height > 0);
  for (const file of ["index.html", "guide.html", "background.html"]) {
    assert.match(read(file), /noindex, nofollow/);
  }
});

test("the guide and the readme name the live manifest URL", () => {
  const url = "https://simmersion.education/owlbear/bioeng/manifest.json";
  assert.ok(read("README.md").includes(url));
  assert.ok(read("guide.html").includes(url));
  assert.ok(read("README.md").includes("outpost-30x20.png"));
  assert.ok(read("guide.html").includes("Nestling"));
});

test("map and token images stay small", () => {
  const files = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (/\.(png|svg)$/.test(name)) files.push(path);
    }
  };
  walk(join(root, "map"));
  walk(join(root, "tokens"));
  let total = 0;
  for (const path of files) {
    const size = statSync(path).size;
    total += size;
    assert.ok(size < 2_000_000, path);
  }
  assert.ok(total < 4_000_000);
});
