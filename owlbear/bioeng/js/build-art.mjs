import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const mapDir = join(root, "map");
const tokenDir = join(root, "tokens");
mkdirSync(mapDir, { recursive: true });
mkdirSync(tokenDir, { recursive: true });

const font = "Liberation Sans, sans-serif";

function text(x, y, value, size, options = {}) {
  const fill = options.fill || "#14202b";
  const anchor = options.anchor || "start";
  const weight = options.weight || "700";
  return `<text x="${x}" y="${y}" fill="${fill}" font-family="${font}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${value}</text>`;
}

function mapSvg() {
  const wall = "#1b3144";
  const sand = "#d4c09a";
  const apron = "#f3e6c8";
  const air = "#e7f0f5";
  const hab = "#f7f1e4";
  const lab = "#e5f3ea";
  const growth = "#d5e8c8";
  const cold = "#e4eef8";
  const paper = "#fffdf8";
  const ink = "#14202b";
  const muted = "#3d4c5c";
  const pipe = "#d89a00";
  const door = "#fffdf8";

  const grid = [];
  for (let x = 0; x <= 1200; x += 40) {
    grid.push(`<line x1="${x}" y1="0" x2="${x}" y2="800" stroke="#1b3144" stroke-opacity="0.13" stroke-width="1"/>`);
  }
  for (let y = 0; y <= 800; y += 40) {
    grid.push(`<line x1="0" y1="${y}" x2="1200" y2="${y}" stroke="#1b3144" stroke-opacity="0.13" stroke-width="1"/>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1600" viewBox="0 0 1200 800">
  <title>Outpost Meridian, top-down plan</title>
  <rect width="1200" height="800" fill="${sand}"/>
  ${grid.join("\n  ")}
  <rect x="48" y="36" width="1104" height="232" rx="10" fill="${apron}" stroke="${wall}" stroke-width="3"/>
  <rect x="48" y="268" width="1104" height="484" rx="10" fill="${wall}"/>
  <rect x="62" y="282" width="330" height="176" fill="${air}"/>
  <rect x="406" y="282" width="360" height="176" fill="${hab}"/>
  <rect x="780" y="282" width="358" height="176" fill="${lab}"/>
  <rect x="62" y="472" width="704" height="266" fill="${growth}"/>
  <rect x="780" y="472" width="358" height="266" fill="${cold}"/>
  <!-- doors -->
  <rect x="168" y="256" width="72" height="28" fill="${door}"/>
  <rect x="392" y="346" width="14" height="52" fill="${door}"/>
  <rect x="766" y="346" width="14" height="52" fill="${door}"/>
  <rect x="900" y="458" width="64" height="14" fill="${door}"/>
  <rect x="766" y="560" width="14" height="64" fill="#d5e6f5"/>
  <!-- barred door, hab to hall -->
  <rect x="530" y="458" width="70" height="14" fill="#e7b15a"/>
  <path d="M538 460 l54 10 M592 460 l-54 10" stroke="${ink}" stroke-width="2"/>
  ${text(80, 72, "Outpost Meridian", 28, { fill: ink })}
  ${text(80, 96, "Top-down plan. North is up. Grid 30 by 20.", 15, { fill: muted, weight: "400" })}
  ${text(1040, 70, "N", 18, { anchor: "middle" })}
  <polygon points="1040,80 1046,98 1034,98" fill="${ink}"/>
  <!-- shuttle -->
  <g transform="translate(620 78)">
    <rect x="18" y="8" width="84" height="128" rx="42" fill="#3d4c5c"/>
    <rect x="34" y="36" width="52" height="28" rx="6" fill="#d7e2ea"/>
    <rect x="0" y="48" width="18" height="36" rx="4" fill="#2c3947"/>
    <rect x="102" y="48" width="18" height="36" rx="4" fill="#2c3947"/>
    ${text(60, 158, "Shuttle", 14, { anchor: "middle", fill: ink, weight: "400" })}
  </g>
  <path d="M560 150 H250 V250" fill="none" stroke="${wall}" stroke-width="3" stroke-dasharray="8 6"/>
  ${text(300, 140, "painted path", 13, { fill: muted, weight: "400" })}
  ${text(204, 250, "airlock", 13, { anchor: "middle", fill: muted, weight: "400" })}
  <!-- status mast -->
  <circle cx="1088" cy="64" r="10" fill="${paper}" stroke="${wall}" stroke-width="3"/>
  <path d="M1088 54 v-16" stroke="${wall}" stroke-width="3"/>
  ${text(1000, 96, "Status mast", 13, { fill: muted, weight: "400" })}
  ${text(227, 318, "Airlock and suit room", 18)}
  <!-- suits -->
  ${[0, 1, 2, 3, 4].map((index) => {
    const x = 86 + index * 58;
    const empty = index === 4;
    return `<rect x="${x}" y="340" width="40" height="64" rx="12" fill="${empty ? "none" : "#8aa4b5"}" stroke="${ink}" stroke-width="2"/>`;
  }).join("\n  ")}
  ${text(318, 424, "empty hook", 12, { anchor: "middle", fill: muted, weight: "400" })}
  <rect x="90" y="418" width="70" height="24" rx="4" fill="${paper}" stroke="${wall}" stroke-width="2"/>
  <circle cx="108" cy="430" r="5" fill="#1f7a4d"/>
  <circle cx="126" cy="430" r="5" fill="#e0a100"/>
  <circle cx="144" cy="430" r="5" fill="#b9c6d0"/>
  ${text(586, 318, "Hab and mess", 18)}
  <rect x="430" y="348" width="150" height="22" rx="4" fill="#e4d3b4" stroke="${ink}" stroke-width="2"/>
  <rect x="430" y="376" width="150" height="22" rx="4" fill="#e4d3b4" stroke="${ink}" stroke-width="2"/>
  <rect x="620" y="360" width="70" height="46" rx="6" fill="#f3d7a1" stroke="${ink}" stroke-width="2"/>
  <circle cx="700" cy="372" r="8" fill="#fffdf8" stroke="${ink}" stroke-width="2"/>
  <circle cx="722" cy="372" r="8" fill="#fffdf8" stroke="${ink}" stroke-width="2"/>
  <rect x="620" y="420" width="110" height="18" rx="3" fill="#d5e4c8" stroke="${ink}" stroke-width="2"/>
  ${text(675, 434, "plan", 11, { anchor: "middle", fill: muted, weight: "400" })}
  ${text(959, 318, "Lab wing", 18)}
  <circle cx="860" cy="390" r="28" fill="#b7d8c6" stroke="${ink}" stroke-width="2"/>
  <circle cx="930" cy="390" r="28" fill="#b7d8c6" stroke="${ink}" stroke-width="2"/>
  <circle cx="1000" cy="390" r="28" fill="#b7d8c6" stroke="${ink}" stroke-width="2"/>
  ${text(930, 394, "tanks", 13, { anchor: "middle", fill: muted, weight: "400" })}
  <rect x="1048" y="360" width="58" height="70" rx="4" fill="#d7e7f5" stroke="${ink}" stroke-width="2"/>
  ${text(1077, 400, "vials", 12, { anchor: "middle", fill: muted, weight: "400" })}
  <path d="M1000 418 H1088 V488 H180" fill="none" stroke="${pipe}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  ${text(1010, 456, "pipe", 12, { fill: "#8a5a00", weight: "400" })}
  ${text(86, 530, "Growth hall", 22)}
  <path d="M300 590 C 360 555, 430 630, 500 590" fill="none" stroke="#7ea36a" stroke-width="10" stroke-linecap="round"/>
  <path d="M120 650 C 200 610, 280 700, 380 650 C 470 600, 540 710, 620 650" fill="none" stroke="#9ec48a" stroke-width="8" stroke-linecap="round"/>
  <path d="M140 700 C 230 670, 320 728, 430 695" fill="none" stroke="#6d9460" stroke-width="8" stroke-linecap="round"/>
  ${text(86, 575, "scaffold, follows water", 14, { fill: muted, weight: "400" })}
  <!-- grazer -->
  <ellipse cx="620" cy="660" rx="46" ry="28" fill="#c4a15a" stroke="${ink}" stroke-width="2"/>
  <path d="M586 652 h12 M608 652 h12 M630 652 h12 M596 668 h10 M618 668 h10 M640 668 h10" stroke="${ink}" stroke-width="2"/>
  <path d="M580 680 v14 M600 684 v12 M620 686 v12 M640 684 v12 M660 680 v14" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
  ${text(620, 712, "grazer", 13, { anchor: "middle", fill: muted, weight: "400" })}
  <!-- lanterns -->
  <polygon points="430,600 446,618 430,636 414,618" fill="#f3d56a" stroke="${ink}" stroke-width="2"/>
  <polygon points="470,630 484,646 470,662 456,646" fill="#f3d56a" stroke="${ink}" stroke-width="2"/>
  ${text(500, 628, "lanterns", 13, { fill: muted, weight: "400" })}
  ${text(565, 450, "shut", 12, { anchor: "middle", fill: ink, weight: "400" })}
  ${text(1048, 530, "Cold store", 22, { anchor: "middle" })}
  <rect x="820" y="560" width="150" height="140" rx="6" fill="#f7fbff" stroke="#7ea0c4" stroke-width="3"/>
  <circle cx="870" cy="630" r="16" fill="#8aa4b5" stroke="${ink}" stroke-width="2"/>
  <circle cx="920" cy="630" r="16" fill="#8aa4b5" stroke="${ink}" stroke-width="2"/>
  ${text(895, 668, "Rafi and Samir", 13, { anchor: "middle", fill: muted, weight: "400" })}
  <circle cx="1048" cy="600" r="26" fill="none" stroke="${ink}" stroke-width="3"/>
  <path d="M1048 574 v52 M1022 600 h52 M1030 582 l36 36 M1030 618 l36-36" stroke="${ink}" stroke-width="2"/>
  ${text(1048, 646, "return valve", 13, { anchor: "middle", fill: muted, weight: "400" })}
  <rect x="1008" y="660" width="80" height="28" rx="4" fill="${paper}" stroke="${ink}" stroke-width="2"/>
  ${text(1048, 679, "samples", 12, { anchor: "middle", fill: muted, weight: "400" })}
  ${text(766, 592, "glass", 12, { anchor: "end", fill: muted, weight: "400" })}
</svg>`;
}

function tokenSvg({ name, fill, mark }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 256 256">
  <title>${name}</title>
  <circle cx="128" cy="116" r="104" fill="${fill}" stroke="#14202b" stroke-width="6"/>
  <circle cx="128" cy="116" r="90" fill="none" stroke="#fffdf8" stroke-width="4"/>
  ${mark}
  <rect x="36" y="188" width="184" height="40" rx="12" fill="#14202b"/>
  ${text(128, 215, name, 20, { anchor: "middle", fill: "#fffdf8" })}
</svg>`;
}

const crew = [
  ["crew-pilot", "Pilot", "#e07a3d", `<path d="M128 58 l18 28 h-36 z" fill="#fffdf8"/><rect x="92" y="86" width="72" height="48" rx="16" fill="#fffdf8"/><rect x="78" y="98" width="16" height="22" rx="4" fill="#fffdf8"/><rect x="162" y="98" width="16" height="22" rx="4" fill="#fffdf8"/>`],
  ["crew-survey", "Survey", "#1f7a6b", `<polygon points="128,52 168,116 128,180 88,116" fill="none" stroke="#fffdf8" stroke-width="8"/><circle cx="128" cy="116" r="8" fill="#fffdf8"/>`],
  ["crew-systems", "Systems", "#16325c", `<rect x="96" y="78" width="64" height="64" rx="8" fill="none" stroke="#fffdf8" stroke-width="8"/><path d="M128 78 v-16 M128 142 v16 M96 110 h-16 M160 110 h16" stroke="#fffdf8" stroke-width="8" stroke-linecap="round"/>`],
  ["crew-science", "Science", "#8a6232", `<path d="M104 64 h48 l-10 46 h-28 z" fill="#fffdf8"/><rect x="96" y="110" width="64" height="48" rx="6" fill="none" stroke="#fffdf8" stroke-width="8"/>`],
  ["crew-care", "Care", "#5c4d8a", `<path d="M78 124 q50-70 100 0" fill="none" stroke="#fffdf8" stroke-width="8" stroke-linecap="round"/><circle cx="128" cy="132" r="22" fill="none" stroke="#fffdf8" stroke-width="8"/>`],
];

const creatures = [
  ["creature-frond", "Frond", "#5f8f52", `<path d="M128 150 C128 110 90 100 78 70" fill="none" stroke="#fffdf8" stroke-width="8" stroke-linecap="round"/><path d="M128 150 C128 100 128 90 128 62" fill="none" stroke="#fffdf8" stroke-width="8" stroke-linecap="round"/><path d="M128 150 C128 110 166 100 178 70" fill="none" stroke="#fffdf8" stroke-width="8" stroke-linecap="round"/><circle cx="128" cy="156" r="14" fill="#fffdf8"/>`],
  ["creature-grazer", "Grazer", "#c4953a", `<ellipse cx="128" cy="116" rx="62" ry="36" fill="#fffdf8"/><path d="M86 108 h16 M110 108 h16 M134 108 h16 M158 108 h16 M96 126 h14 M120 126 h14 M144 126 h14" stroke="#c4953a" stroke-width="4"/><path d="M78 140 v16 M100 146 v14 M122 150 v14 M144 146 v14 M166 140 v16" stroke="#fffdf8" stroke-width="6" stroke-linecap="round"/>`],
  ["creature-lantern", "Lantern", "#e2b63a", `<polygon points="128,58 176,116 128,174 80,116" fill="#fffdf8"/><circle cx="128" cy="116" r="10" fill="#e2b63a"/>`],
];

const svg = mapSvg();
writeFileSync(join(mapDir, "outpost.svg"), svg);
await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(join(mapDir, "outpost-30x20.png"));

const icon = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <title>Nexus Outpost Director</title>
  <rect width="64" height="64" rx="12" fill="#16325c"/>
  <path d="M32 12c1 8 1 8 9 13-7 1-9 7-9 14 0-7-2-13-9-14 8-5 8-5 9-13z" fill="#d7e7cb"/>
  <circle cx="32" cy="46" r="4" fill="#e0a100"/>
</svg>`;
writeFileSync(join(root, "icon.svg"), icon);

for (const [file, name, fill, mark] of [...crew, ...creatures]) {
  const body = tokenSvg({ name, fill, mark });
  writeFileSync(join(tokenDir, `${file}.svg`), body);
  await sharp(Buffer.from(body)).png({ compressionLevel: 9 }).toFile(join(tokenDir, `${file}.png`));
}

console.log("Wrote map and tokens.");
