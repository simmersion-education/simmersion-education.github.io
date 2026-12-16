/** Room metadata key. Reverse-domain, so other extensions do not collide with it. */
export const META_KEY = "education.simmersion.nexus-bioeng/state";

/** Ephemeral dice channel. Notifications use this when a popover is closed. */
export const DICE_CHANNEL = "education.simmersion.nexus-bioeng/dice";

export function defaultTrackers(mission) {
  const trackers = {};
  for (const tracker of mission.trackers) trackers[tracker.id] = tracker.start;
  return trackers;
}

export function clampTracker(tracker, value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return tracker.start;
  return Math.min(tracker.max, Math.max(tracker.min, Math.round(number)));
}

export function trackerLabel(tracker, value) {
  const index = clampTracker(tracker, value) - tracker.min;
  return tracker.labels[index] || String(value);
}

export function normaliseState(mission, raw) {
  const trackers = defaultTrackers(mission);
  const source = raw && typeof raw === "object" ? raw.trackers : null;
  if (source && typeof source === "object") {
    for (const tracker of mission.trackers) {
      if (source[tracker.id] != null) trackers[tracker.id] = clampTracker(tracker, source[tracker.id]);
    }
  }
  const lastRoll = raw && raw.lastRoll && typeof raw.lastRoll === "object" ? raw.lastRoll : null;
  return { trackers, lastRoll };
}

export function stepTracker(mission, state, id, delta) {
  const tracker = mission.trackers.find((item) => item.id === id);
  if (!tracker) return state;
  const next = clampTracker(tracker, state.trackers[id] + delta);
  return { ...state, trackers: { ...state.trackers, [id]: next } };
}
