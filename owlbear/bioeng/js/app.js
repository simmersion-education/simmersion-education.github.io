import OBR from "./vendor/obr.js";
import { headline, notificationVariant, pickLine, roll2d6 } from "./dice.js";
import { DICE_CHANNEL, META_KEY, defaultTrackers, normaliseState, stepTracker, trackerLabel } from "./state.js";

const PREVIEW_KEY = "nexus-outpost-preview";

const state = {
  mission: null,
  preview: true,
  isDirector: true,
  rollerName: "Director",
  trackers: {},
  lastRoll: null,
  tab: "brief",
  zoneId: null,
  checkId: null,
  rolling: false,
  confirmReset: false,
  syncNote: "",
};

const ui = {};

const missionUrl = new URL("../mission.json", import.meta.url);

init().catch((error) => {
  const root = document.querySelector("#app");
  root.replaceChildren(el("p", { class: "error", role: "alert" }, [
    "The mission file did not load. ",
    error instanceof Error ? error.message : "Try the page again.",
  ]));
});

async function init() {
  const response = await fetch(missionUrl);
  if (!response.ok) throw new Error(`mission.json returned ${response.status}.`);
  const mission = await response.json();
  state.mission = mission;
  state.zoneId = mission.zones[0].id;
  state.checkId = mission.checks[0].id;
  state.trackers = defaultTrackers(mission);
  build(mission);
  await connect(mission);
  paintAll();
}

function build(mission) {
  const app = document.querySelector("#app");
  ui.banner = el("p", { class: "banner", hidden: true }, [
    "Preview outside Owlbear. Nothing is sent to other people. Inside a room, rolls are sent to every player, and the Director's tracker changes are shared.",
  ]);
  ui.roleToggle = el("button", { type: "button", class: "ghost", onClick: togglePreviewRole }, ["View as player"]);
  ui.banner.append(ui.roleToggle);

  ui.badge = el("p", { class: "badge" }, ["Director"]);
  ui.status = el("p", { class: "status", "aria-live": "polite" });

  ui.tablist = el("div", { class: "tabs", role: "tablist", "aria-label": "Director sections" });
  ui.tablist.addEventListener("keydown", onTabKey);

  ui.panels = el("div", { class: "panels" });
  ui.panels.append(
    buildBrief(mission),
    buildZones(mission),
    buildDice(mission),
    buildTrackers(mission),
    buildDebrief(mission),
  );

  app.replaceChildren(
    ui.banner,
    el("header", { class: "top" }, [
      el("div", {}, [
        el("p", { class: "eyebrow" }, [mission.world]),
        el("h1", {}, [mission.title]),
      ]),
      ui.badge,
    ]),
    ui.status,
    ui.tablist,
    ui.panels,
    el("p", { class: "foot" }, [
      "Private playtest. ",
      el("a", { href: "guide.html" }, ["Setup guide"]),
      ".",
    ]),
  );
  buildTabs();
}

function buildTabs() {
  const tabs = state.isDirector
    ? [["brief", "Brief"], ["zones", "Zones"], ["dice", "Dice"], ["trackers", "Trackers"], ["debrief", "Debrief"]]
    : [["brief", "Situation"], ["dice", "Dice"], ["trackers", "Trackers"]];
  if (!tabs.some(([id]) => id === state.tab)) state.tab = "brief";
  ui.tablist.replaceChildren(...tabs.map(([id, label]) => {
    const selected = state.tab === id;
    return el("button", {
      type: "button",
      class: "tab",
      role: "tab",
      id: `tab-${id}`,
      "aria-selected": selected ? "true" : "false",
      "aria-controls": `panel-${id}`,
      tabindex: selected ? "0" : "-1",
      onClick: () => selectTab(id),
    }, [label]);
  }));
  for (const panel of ui.panels.children) {
    const id = panel.id.replace("panel-", "");
    const available = tabs.some(([tabId]) => tabId === id);
    panel.hidden = !available || state.tab !== id;
  }
  ui.tablist.setAttribute("aria-label", state.isDirector ? "Director sections" : "Crew sections");
}

function selectTab(id) {
  state.tab = id;
  buildTabs();
}

function onTabKey(event) {
  const tabs = [...ui.tablist.querySelectorAll("[role=tab]")];
  const index = tabs.indexOf(document.activeElement);
  if (index < 0) return;
  let next = index;
  if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
  else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
  else return;
  event.preventDefault();
  tabs[next].focus();
  tabs[next].click();
}

function buildBrief(mission) {
  return el("section", { id: "panel-brief", role: "tabpanel", "aria-labelledby": "tab-brief", class: "panel" }, [
    el("div", { class: "director-only" }, [
      el("h2", {}, ["Read this aloud"]),
      el("div", { class: "read" }, mission.opening.map((paragraph) => el("p", {}, [paragraph]))),
      el("h2", {}, ["What you know"]),
      ...mission.directorBrief.map((paragraph) => el("p", {}, [paragraph])),
      el("h2", {}, ["Safety"]),
      el("ul", {}, mission.safety.map((item) => el("li", {}, [item]))),
      el("h2", {}, ["Shape of the session"]),
      el("ol", {}, mission.sessionShape.map((item) => el("li", {}, [item]))),
    ]),
    el("div", { class: "player-only" }, [
      el("h2", {}, ["The situation"]),
      ...mission.opening.map((paragraph) => el("p", {}, [paragraph])),
      el("p", {}, [mission.dice.help]),
      el("p", {}, ["The Director has the zone notes, the prompts and the endings. Your part is the thinking and the choices."]),
    ]),
  ]);
}

function buildZones(mission) {
  ui.zoneSelect = el("select", { id: "zone", onChange: (event) => showZone(event.target.value) },
    mission.zones.map((zone) => el("option", { value: zone.id }, [zone.name])));
  ui.zoneDetail = el("div", { class: "stack" });
  return el("section", { id: "panel-zones", role: "tabpanel", "aria-labelledby": "tab-zones", class: "panel director-only" }, [
    el("h2", {}, ["Zones"]),
    el("p", { class: "help" }, ["Pick the room the crew is in. Read the shaded lines aloud. Keep the lists for yourself."]),
    el("img", {
      class: "map",
      src: "map/outpost.svg",
      alt: "Top-down plan of Outpost Meridian. The landing apron is at the top. Under it are the airlock, hab and lab. The growth hall and cold store are at the bottom.",
    }),
    el("label", { class: "field", for: "zone" }, [
      "Zone",
      ui.zoneSelect,
    ]),
    ui.zoneDetail,
  ]);
}

function showZone(id) {
  state.zoneId = id;
  const zone = state.mission.zones.find((item) => item.id === id) || state.mission.zones[0];
  ui.zoneDetail.replaceChildren(
    el("p", { class: "map-note" }, [zone.mapNote]),
    el("h3", {}, ["Read aloud"]),
    el("div", { class: "read" }, [el("p", {}, [zone.readAloud])]),
    el("h3", {}, ["The crew can discover"]),
    el("ul", {}, zone.discover.map((item) => el("li", {}, [item]))),
    el("h3", {}, ["Director prompts"]),
    el("ul", {}, zone.prompts.map((item) => el("li", {}, [item]))),
    el("h3", {}, ["If it gets harder"]),
    el("ul", {}, zone.complications.map((item) => el("li", {}, [item]))),
  );
}

function buildDice(mission) {
  ui.checkSelect = el("select", { id: "check", onChange: (event) => { state.checkId = event.target.value; } },
    mission.checks.map((check) => el("option", { value: check.id }, [check.name])));
  ui.rollButton = el("button", { type: "button", class: "roll", onClick: onRoll }, ["Roll 2d6"]);
  ui.rollOut = el("div", { class: "result", "aria-live": "polite" });
  ui.syncNote = el("p", { class: "sync", role: "status" });
  return el("section", { id: "panel-dice", role: "tabpanel", "aria-labelledby": "tab-dice", class: "panel" }, [
    el("h2", {}, ["Fail-forward dice"]),
    el("p", {}, [mission.dice.help]),
    el("ul", { class: "bands" }, [
      el("li", {}, [el("strong", {}, ["10 or more. "]), "Full success."]),
      el("li", {}, [el("strong", {}, ["7 to 9. "]), "Success with a cost."]),
      el("li", {}, [el("strong", {}, ["6 or less. "]), "Things change. Play continues."]),
    ]),
    el("label", { class: "field", for: "check" }, ["Check", ui.checkSelect]),
    ui.rollButton,
    ui.rollOut,
    ui.syncNote,
  ]);
}

function buildTrackers(mission) {
  ui.trackerRoot = el("div", { class: "stack" });
  ui.reset = el("button", { type: "button", class: "ghost director-only", onClick: onReset }, ["Reset trackers to the start"]);
  ui.trackerNote = el("p", { class: "help player-only" }, ["The Director updates these for the whole room."]);
  return el("section", { id: "panel-trackers", role: "tabpanel", "aria-labelledby": "tab-trackers", class: "panel" }, [
    el("h2", {}, ["Shared trackers"]),
    el("p", { class: "help director-only" }, [mission.trackerGuidance]),
    ui.trackerNote,
    ui.trackerRoot,
    ui.reset,
  ]);
}

function buildDebrief(mission) {
  return el("section", { id: "panel-debrief", role: "tabpanel", "aria-labelledby": "tab-debrief", class: "panel director-only" }, [
    el("h2", {}, ["Endings"]),
    el("p", { class: "help" }, ["Pick the ending the session earned. A retreat is a finish."]),
    ...mission.endings.map((ending) => el("article", { class: "card" }, [
      el("p", { class: "kind" }, [ending.kind]),
      el("h3", {}, [ending.name]),
      el("p", {}, [ending.when]),
      el("p", {}, [ending.what]),
    ])),
    el("h2", {}, ["Debrief"]),
    el("ol", { class: "debrief" }, mission.debrief.map((item) => el("li", {}, [
      el("p", {}, [item.question]),
      el("p", { class: "help" }, [item.why]),
    ]))),
  ]);
}

async function connect(mission) {
  if (!OBR.isAvailable) {
    state.preview = true;
    const saved = loadPreview();
    if (saved) {
      const restored = normaliseState(mission, saved);
      state.trackers = restored.trackers;
      state.lastRoll = restored.lastRoll;
      if (typeof saved.isDirector === "boolean") state.isDirector = saved.isDirector;
    }
    state.rollerName = state.isDirector ? "Director" : "Player";
    ui.banner.hidden = false;
    return;
  }

  state.preview = false;
  ui.banner.hidden = true;
  await new Promise((resolve) => { OBR.onReady(resolve); });
  const [role, theme, metadata, name] = await Promise.all([
    OBR.player.getRole(),
    OBR.theme.getTheme(),
    OBR.room.getMetadata(),
    OBR.player.getName(),
  ]);
  applyTheme(theme);
  state.isDirector = role === "GM";
  state.rollerName = name || (state.isDirector ? "Director" : "Player");
  const restored = normaliseState(mission, metadata[META_KEY]);
  state.trackers = restored.trackers;
  state.lastRoll = restored.lastRoll;
  if (state.isDirector && metadata[META_KEY] == null) {
    await persist((current) => current);
  }
  OBR.theme.onChange(applyTheme);
  OBR.player.onChange(async (player) => {
    state.isDirector = player.role === "GM";
    try { state.rollerName = await OBR.player.getName(); } catch { /* keep the previous name */ }
    paintAll();
  });
  OBR.room.onMetadataChange((metadataChange) => {
    const next = normaliseState(mission, metadataChange[META_KEY]);
    state.trackers = next.trackers;
    state.lastRoll = next.lastRoll;
    paintTrackers();
    paintRoll();
    paintStatus();
  });
  OBR.broadcast.onMessage(DICE_CHANNEL, (event) => {
    const roll = event.data;
    if (!roll || typeof roll.text !== "string" || typeof roll.total !== "number") return;
    state.lastRoll = roll;
    paintRoll();
    paintStatus();
  });
}

function applyTheme(theme) {
  if (!theme) return;
  const root = document.documentElement;
  root.dataset.mode = theme.mode === "DARK" ? "dark" : "light";
  const set = (name, value) => { if (value) root.style.setProperty(name, value); };
  set("--paper", theme.background && theme.background.default);
  set("--card", theme.background && theme.background.paper);
  set("--ink", theme.text && theme.text.primary);
  set("--muted", theme.text && theme.text.secondary);
  set("--accent", theme.primary && theme.primary.main);
  set("--accent-ink", theme.primary && theme.primary.contrastText);
}

async function onRoll() {
  if (state.rolling) return;
  const mission = state.mission;
  const check = mission.checks.find((item) => item.id === state.checkId) || mission.checks[0];
  state.rolling = true;
  state.syncNote = "";
  paintRoll();
  try {
    const rolled = roll2d6(Math.random, mission.dice);
    const result = {
      dice: rolled.dice,
      total: rolled.total,
      band: rolled.band,
      checkId: check.id,
      checkName: check.name,
      text: pickLine(check.bands[rolled.band], rolled.dice),
      roller: state.rollerName,
    };
    state.lastRoll = result;
    paintRoll();
    paintStatus();
    if (OBR.isAvailable) {
      await OBR.notification.show(headline(result), notificationVariant(result.band));
      await OBR.broadcast.sendMessage(DICE_CHANNEL, result, { destination: "REMOTE" });
    }
    try {
      await persist((current) => ({ ...current, lastRoll: result }));
    } catch {
      state.syncNote = "The roll was sent. The shared record could not store it.";
    }
  } finally {
    state.rolling = false;
    paintRoll();
  }
}

async function onTracker(id, delta) {
  if (!state.isDirector) return;
  state.confirmReset = false;
  try {
    await persist((current) => stepTracker(state.mission, current, id, delta));
    state.syncNote = "";
  } catch {
    state.syncNote = "That change did not save for the room.";
  }
  paintTrackers();
  paintStatus();
  paintSync();
}

async function onReset() {
  if (!state.isDirector) return;
  if (!state.confirmReset) {
    state.confirmReset = true;
    ui.reset.textContent = "Click again to reset";
    return;
  }
  state.confirmReset = false;
  ui.reset.textContent = "Reset trackers to the start";
  try {
    await persist((current) => ({ ...current, trackers: defaultTrackers(state.mission) }));
    state.syncNote = "";
  } catch {
    state.syncNote = "The reset did not save for the room.";
  }
  paintTrackers();
  paintStatus();
  paintSync();
}

async function persist(mutator) {
  const mission = state.mission;
  if (!OBR.isAvailable) {
    const next = normaliseState(mission, mutator({ trackers: state.trackers, lastRoll: state.lastRoll }));
    state.trackers = next.trackers;
    state.lastRoll = next.lastRoll;
    sessionStorage.setItem(PREVIEW_KEY, JSON.stringify({ ...next, isDirector: state.isDirector }));
    return;
  }
  const metadata = await OBR.room.getMetadata();
  const current = normaliseState(mission, metadata[META_KEY]);
  const next = normaliseState(mission, mutator(current));
  await OBR.room.setMetadata({
    [META_KEY]: { trackers: next.trackers, lastRoll: next.lastRoll },
  });
  state.trackers = next.trackers;
  state.lastRoll = next.lastRoll;
}

function togglePreviewRole() {
  state.isDirector = !state.isDirector;
  state.rollerName = state.isDirector ? "Director" : "Player";
  state.confirmReset = false;
  const saved = loadPreview() || {};
  sessionStorage.setItem(PREVIEW_KEY, JSON.stringify({
    trackers: state.trackers,
    lastRoll: state.lastRoll,
    isDirector: state.isDirector,
    ...("trackers" in saved ? {} : {}),
  }));
  paintAll();
}

function paintAll() {
  paintRole();
  buildTabs();
  showZone(state.zoneId);
  paintStatus();
  paintTrackers();
  paintRoll();
}

function paintRole() {
  const label = state.isDirector ? "Director" : "Player";
  ui.badge.textContent = state.preview ? `Preview · ${label}` : label;
  document.querySelectorAll(".director-only").forEach((node) => {
    node.hidden = !state.isDirector;
  });
  document.querySelectorAll(".player-only").forEach((node) => {
    node.hidden = state.isDirector;
  });
  if (ui.roleToggle) ui.roleToggle.textContent = state.isDirector ? "View as player" : "View as Director";
  if (ui.reset) {
    ui.reset.hidden = !state.isDirector;
    if (!state.confirmReset) ui.reset.textContent = "Reset trackers to the start";
  }
}

function paintStatus() {
  const mission = state.mission;
  const bits = mission.trackers.map((tracker) => {
    const value = state.trackers[tracker.id];
    return `${tracker.name}: ${trackerLabel(tracker, value)}`;
  });
  ui.status.textContent = bits.join(" · ");
}

function paintTrackers() {
  const mission = state.mission;
  ui.trackerRoot.replaceChildren(...mission.trackers.map((tracker) => {
    const value = state.trackers[tracker.id];
    const label = trackerLabel(tracker, value);
    const span = tracker.max - tracker.min;
    const dots = [];
    for (let index = 0; index <= span; index += 1) {
      const on = index === value - tracker.min;
      dots.push(el("span", { class: on ? "on" : "" }));
    }
    return el("article", { class: "tracker" }, [
      el("h3", {}, [tracker.name]),
      el("p", { class: "help" }, [tracker.help]),
      el("div", { class: "tracker-row" }, [
        el("button", {
          type: "button",
          class: "step",
          disabled: !state.isDirector || value <= tracker.min,
          "aria-label": `Lower ${tracker.name}`,
          onClick: () => onTracker(tracker.id, -1),
        }, ["−"]),
        el("p", { class: "level" }, [
          el("strong", {}, [label]),
          el("span", {}, [` ${value} of ${tracker.max}`]),
        ]),
        el("button", {
          type: "button",
          class: "step",
          disabled: !state.isDirector || value >= tracker.max,
          "aria-label": `Raise ${tracker.name}`,
          onClick: () => onTracker(tracker.id, 1),
        }, ["+"]),
      ]),
      el("div", {
        class: "dots",
        role: "img",
        "aria-label": `${tracker.name}: ${label}, ${value} of ${tracker.max}`,
      }, dots),
    ]);
  }));
}

function paintRoll() {
  const roll = state.lastRoll;
  ui.rollButton.disabled = state.rolling;
  ui.rollButton.textContent = state.rolling ? "Rolling…" : "Roll 2d6";
  if (!roll || !Array.isArray(roll.dice)) {
    ui.rollOut.replaceChildren(el("p", { class: "help" }, ["No roll yet this session."]));
  } else {
    const bandClass = roll.band === "full" ? "full" : roll.band === "cost" ? "cost" : "change";
    const bandName = roll.band === "full" ? "Full success" : roll.band === "cost" ? "Success with a cost" : "Things change";
    ui.rollOut.replaceChildren(
      el("div", { class: "dice", "aria-hidden": "true" }, [
        el("span", {}, [String(roll.dice[0])]),
        el("span", {}, [String(roll.dice[1])]),
      ]),
      el("p", { class: `band ${bandClass}` }, [`${roll.dice[0]} + ${roll.dice[1]} = ${roll.total}. ${bandName}.`]),
      el("p", { class: "check-name" }, [roll.checkName || "Check"]),
      el("p", { class: "read" }, [roll.text || ""]),
      el("p", { class: "help" }, [
        roll.roller ? `Rolled by ${roll.roller}. ` : "",
        state.preview ? "Kept in this preview." : "Sent to the room.",
      ]),
    );
  }
  paintSync();
}

function paintSync() {
  ui.syncNote.textContent = state.syncNote;
}

function loadPreview() {
  try {
    const raw = sessionStorage.getItem(PREVIEW_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value == null || value === false) continue;
    if (key === "class") node.className = value;
    else if (key.startsWith("on") && typeof value === "function") node.addEventListener(key.slice(2).toLowerCase(), value);
    else if (value === true) node.setAttribute(key, "");
    else node.setAttribute(key, String(value));
  }
  for (const child of children) node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  return node;
}
