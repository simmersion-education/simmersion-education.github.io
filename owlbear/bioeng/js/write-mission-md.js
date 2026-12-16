import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

export function renderMissionMarkdown(mission) {
  const lines = [];
  const add = (text = "") => lines.push(text);

  add(`# ${mission.title}`);
  add("");
  add(`${mission.world}. Ages ${mission.ages}. ${mission.players} players. ${mission.duration}.`);
  add("");
  add("The extension reads `mission.json`. This file is the same mission in reading form. Edit the JSON, then run `node js/write-mission-md.js` so the two stay together.");
  add("");
  add("## Premise");
  add("");
  for (const paragraph of mission.opening) addParagraph(add, paragraph);
  add("## For the Director");
  add("");
  for (const paragraph of mission.directorBrief) addParagraph(add, paragraph);
  add("## Safety");
  add("");
  for (const item of mission.safety) add(`- ${item}`);
  add("");
  add("## A 45 to 60 minute session");
  add("");
  mission.sessionShape.forEach((item, index) => add(`${index + 1}. ${item}`));
  add("");
  add("## Zones");
  add("");
  for (const zone of mission.zones) {
    add(`### ${zone.name}`);
    add("");
    add(zone.mapNote);
    add("");
    add("**Read aloud.**");
    add("");
    add(zone.readAloud);
    add("");
    add("**The crew can discover.**");
    add("");
    for (const item of zone.discover) add(`- ${item}`);
    add("");
    add("**Director prompts.**");
    add("");
    for (const item of zone.prompts) add(`- ${item}`);
    add("");
    add("**Complications.**");
    add("");
    for (const item of zone.complications) add(`- ${item}`);
    add("");
  }
  add("## Dice");
  add("");
  add(mission.dice.help);
  add("");
  add("Move a tracker when the result says so. Do not move one only because the total was low.");
  add("");
  for (const check of mission.checks) {
    add(`### ${check.name}`);
    add("");
    add(`- **10 or more, full success.** ${check.bands.full[0]}`);
    add(`- **7 to 9, success with a cost.** ${check.bands.cost[0]}`);
    add(`- **6 or less, things change.** ${check.bands.change[0]}`);
    add("");
    if (check.bands.full.length > 1) {
      add("Other lines the roller can land:");
      add("");
      for (const band of ["full", "cost", "change"]) {
        for (const line of check.bands[band].slice(1)) add(`- ${line}`);
      }
      add("");
    }
  }
  add("## Trackers");
  add("");
  add(mission.trackerGuidance);
  add("");
  for (const tracker of mission.trackers) {
    const start = tracker.labels[tracker.start - tracker.min];
    add(`- **${tracker.name}.** ${tracker.help} Starts at ${start}. Scale: ${tracker.labels.join(", ")}.`);
  }
  add("");
  add("## Endings");
  add("");
  for (const ending of mission.endings) {
    add(`### ${ending.name}`);
    add("");
    add(`*${ending.kind}.*`);
    add("");
    add(ending.when);
    add("");
    add(ending.what);
    add("");
  }
  add("## Debrief");
  add("");
  mission.debrief.forEach((item, index) => {
    add(`${index + 1}. ${item.question}`);
    add("");
    add(item.why);
    add("");
  });
  return `${lines.join("\n").replace(/\n{3,}/g, "\n\n").trim()}\n`;
}

function addParagraph(add, text) {
  add(text);
  add("");
}

function main() {
  const mission = JSON.parse(readFileSync(join(root, "mission.json"), "utf8"));
  writeFileSync(join(root, "mission.md"), renderMissionMarkdown(mission));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
