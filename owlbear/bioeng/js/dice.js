/** Fail-forward 2d6. A low total changes the situation. It does not end play. */

export const BAND_LABEL = {
  full: "Full success",
  cost: "Success with a cost",
  change: "Things change",
};

export const DEFAULT_RULES = { fullAt: 10, costAt: 7 };

export function rollDie(sides, rng = Math.random) {
  return 1 + Math.floor(rng() * sides);
}

export function bandForTotal(total, rules = DEFAULT_RULES) {
  const fullAt = Number(rules.fullAt ?? DEFAULT_RULES.fullAt);
  const costAt = Number(rules.costAt ?? DEFAULT_RULES.costAt);
  if (total >= fullAt) return "full";
  if (total >= costAt) return "cost";
  return "change";
}

export function roll2d6(rng = Math.random, rules = DEFAULT_RULES) {
  const dice = [rollDie(6, rng), rollDie(6, rng)];
  const total = dice[0] + dice[1];
  return { dice, total, band: bandForTotal(total, rules) };
}

export function pickLine(lines, dice) {
  if (!Array.isArray(lines) || lines.length === 0) return "";
  const index = Math.abs((dice[0] + dice[1] * 3) % lines.length);
  return lines[index];
}

export function notificationVariant(band) {
  if (band === "full") return "SUCCESS";
  if (band === "cost") return "WARNING";
  return "INFO";
}

/** Short enough for an Owlbear notification, long enough to carry the result. */
export function headline(roll) {
  const who = roll.roller ? `${roll.roller} rolled ` : "";
  const band = BAND_LABEL[roll.band] || "Result";
  const check = roll.checkName ? `${roll.checkName}. ` : "";
  const text = `${who}${roll.total} on 2d6. ${band}. ${check}${roll.text || ""}`.trim();
  return text.length > 220 ? `${text.slice(0, 217)}...` : text;
}
