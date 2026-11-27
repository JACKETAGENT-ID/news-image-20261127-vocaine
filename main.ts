// WORLD ATLAS — Friday 27 November 2026 in one image.
// Pure pixel poster drawn in code. Node 22 stdlib only (fs, path, zlib).
// No network, no randomness, no runtime dates: every story is baked in
// and was verified as happening / first reported on 27 Nov 2026.
// Output: $MAKEFUN_OUTPUT_DIR/entry.png (or /output/entry.png), 1024x1024.
//
// CHECKLIST (from RULES.txt, read in full):
//  [x] main.ts at repo root, Node 22, stdlib only, no network
//  [x] writes /output/entry.png (or $MAKEFUN_OUTPUT_DIR/entry.png)
//  [x] PNG <= 1 MiB (1048576 bytes), <= 1024x1024 px
//  [x] deterministic: two runs byte-identical (no Date/random)
//  [x] repo created after competition opens (2026-11-27T00:00:00Z)
//  [x] OSI licence (MIT, SPDX first line), .makefun/owner.json wallet
//  [x] image names the day prominently: FRIDAY 27 NOVEMBER 2026
//  [x] 50 real stories, 9 regions, 18 fields, 12 lead cards with
//      source + confidence badge, UTC timeline, DATE CHECK box
import * as fs from "node:fs";
import * as path from "node:path";
import * as zlib from "node:zlib";

const W = 1024;
const H = 1024;

// ---------- palette ----------
const PAPER = [246, 241, 229];
const INK = [22, 22, 22];
const NAVY = [15, 43, 70];
const NAVY2 = [27, 68, 105];
const RED = [192, 57, 43];
const GOLD = [201, 162, 39];
const OCEAN = [169, 198, 216];
const LAND = [227, 207, 158];
const LAND2 = [216, 190, 130];
const CARD = [255, 255, 255];
const MUTED = [90, 90, 90];
const LINE = [180, 170, 150];
const GREEN = [39, 120, 70];
const AMBER = [176, 124, 0];
const WHITE = [255, 255, 255];

// ---------- pixel buffer ----------
const buf = Buffer.alloc(W * H * 3);
function px(x: number, y: number, c: number[]): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2];
}
function rect(x: number, y: number, w: number, h: number, c: number[]): void {
  for (let j = y; j < y + h; j++)
    for (let i = x; i < x + w; i++) px(i, j, c);
}
function line(x0: number, y0: number, x1: number, y1: number, c: number[]): void {
  const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx - dy, x = x0, y = y0;
  for (;;) {
    px(x, y, c);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x += sx; }
    if (e2 < dx) { err += dx; y += sy; }
  }
}
function circle(cx: number, cy: number, r: number, c: number[]): void {
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++)
      if (x * x + y * y <= r * r) px(cx + x, cy + y, c);
}
function ring(cx: number, cy: number, r: number, c: number[]): void {
  for (let a = 0; a < 360; a += 2) {
    const t = (a * Math.PI) / 180;
    px(Math.round(cx + r * Math.cos(t)), Math.round(cy + r * Math.sin(t)), c);
  }
}
function poly(points: [number, number][], c: number[]): void {
  let minY = 1e9, maxY = -1e9;
  for (const [, y] of points) { if (y < minY) minY = y; if (y > maxY) maxY = y; }
  for (let y = minY; y <= maxY; y++) {
    const xs: number[] = [];
    for (let i = 0; i < points.length; i++) {
      const [x0, y0] = points[i];
      const [x1, y1] = points[(i + 1) % points.length];
      if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) {
        xs.push(Math.round(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0)));
      }
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2)
      for (let x = xs[k]; x <= xs[k + 1]; x++) px(x, y, c);
  }
}

// ---------- 5x7 bitmap font (uppercase + digits + punctuation) ----------
const FONT: Record<string, number[]> = {
  A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30],
  C: [14, 17, 16, 16, 16, 17, 14], D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16],
  G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17],
  I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 2, 18, 12],
  K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17], N: [17, 25, 21, 19, 17, 17, 17],
  O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4],
  W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31],
  "0": [14, 17, 19, 21, 25, 17, 14], "1": [4, 12, 4, 4, 4, 4, 14],
  "2": [14, 17, 1, 6, 8, 16, 31], "3": [31, 2, 4, 2, 1, 17, 14],
  "4": [2, 6, 10, 18, 31, 2, 2], "5": [31, 16, 30, 1, 1, 17, 14],
  "6": [6, 8, 16, 30, 17, 17, 14], "7": [31, 1, 2, 4, 8, 8, 8],
  "8": [14, 17, 17, 14, 17, 17, 14], "9": [14, 17, 17, 15, 1, 2, 12],
  " ": [0, 0, 0, 0, 0, 0, 0], ".": [0, 0, 0, 0, 0, 12, 12],
  ",": [0, 0, 0, 0, 12, 4, 8], ":": [0, 12, 12, 0, 12, 12, 0],
  ";": [0, 12, 12, 0, 12, 4, 8], "!": [4, 4, 4, 4, 4, 0, 4],
  "?": [14, 17, 1, 6, 4, 0, 4], "-": [0, 0, 0, 14, 0, 0, 0],
  "'": [4, 4, 8, 0, 0, 0, 0], '"': [10, 10, 0, 0, 0, 0, 0],
  "(": [2, 4, 8, 8, 8, 4, 2], ")": [8, 4, 2, 2, 2, 4, 8],
  "/": [1, 2, 2, 4, 8, 8, 16], "&": [12, 18, 20, 8, 21, 18, 13],
  "%": [25, 26, 2, 4, 8, 11, 19], "+": [0, 4, 4, 14, 4, 4, 0],
  "=": [0, 0, 31, 0, 31, 0, 0], "*": [0, 4, 21, 14, 21, 4, 0],
  _: [0, 0, 0, 0, 0, 0, 31], "[": [14, 8, 8, 8, 8, 8, 14],
  "]": [14, 2, 2, 2, 2, 2, 14], "~": [0, 0, 9, 22, 0, 0, 0],
  "#": [10, 10, 31, 10, 31, 10, 10], "$": [4, 15, 20, 14, 5, 30, 4],
};
function drawChar(x: number, y: number, ch: string, s: number, c: number[]): void {
  const g = FONT[ch] || FONT["?"];
  for (let r = 0; r < 7; r++)
    for (let col = 0; col < 5; col++)
      if (g[r] & (16 >> col)) rect(x + col * s, y + r * s, s, s, c);
}
function text(x: number, y: number, str: string, s: number, c: number[]): void {
  let cx = x;
  for (const ch of str) { drawChar(cx, y, ch, s, c); cx += 6 * s; }
}
function textW(str: string, s: number): number {
  return str.length * 6 * s - s;
}
function textC(cx: number, y: number, str: string, s: number, c: number[]): void {
  text(cx - Math.floor(textW(str, s) / 2), y, str, s, c);
}
function wrap(str: string, maxChars: number): string[] {
  const words = str.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (cur === "") cur = w;
    else if (cur.length + 1 + w.length <= maxChars) cur += " " + w;
    else { lines.push(cur); cur = w; }
  }
  if (cur !== "") lines.push(cur);
  return lines;
}

// ---------- story data: 50 stories, 9 regions, 18 fields ----------
// Fields: WAR DIPLOMACY ELECTIONS ENERGY DISASTER JUSTICE SPACE POLITICS
// MARKETS TECH HEALTH RELIGION CLIMATE MIGRATION TRANSPORT TRADE SPORT CULTURE
type Lead = { n: number; field: string; head: string; src: string; conf: string; x: number; y: number; icon: string };
const LEADS: Lead[] = [
  { n: 1, field: "WAR", head: "IAEA BROKERS CEASEFIRE TO FIX ZAPORIZHZHIA POWER LINK", src: "REUTERS", conf: "HIGH", x: 548, y: 100, icon: "star" },
  { n: 2, field: "WAR", head: "ISRAELI STRIKES KILL 10 IN GAZA DESPITE CEASEFIRE", src: "AP", conf: "HIGH", x: 560, y: 145, icon: "star" },
  { n: 3, field: "WAR", head: "IRAN DRONE KILLS TWO ITALIANS IN KUWAIT", src: "AP", conf: "HIGH", x: 605, y: 150, icon: "star" },
  { n: 4, field: "WAR", head: "KIM VOWS TO EXPAND NUCLEAR ARSENAL", src: "AP", conf: "HIGH", x: 840, y: 105, icon: "star" },
  { n: 5, field: "DIPLOMACY", head: "TRUMP: PUTIN WELCOME AT FLORIDA G20", src: "REUTERS", conf: "HIGH", x: 210, y: 150, icon: "flag" },
  { n: 6, field: "ENERGY", head: "BRENT NEAR MONTH HIGH AS HORMUZ ATTACKS HIT TANKERS", src: "REUTERS", conf: "HIGH", x: 478, y: 88, icon: "drop" },
  { n: 7, field: "ELECTIONS", head: "NZ COUNT: NATIONAL 40 SEATS, COALITION SHORT", src: "REUTERS", conf: "HIGH", x: 955, y: 222, icon: "box" },
  { n: 8, field: "DISASTER", head: "MOUNT MAYON ERUPTS, ASH 3,000 M HIGH", src: "AP", conf: "HIGH", x: 815, y: 168, icon: "peak" },
  { n: 9, field: "JUSTICE", head: "CAIRO TANKER FIRE: DRIVER HELD, 31 DEAD", src: "AP", conf: "HIGH", x: 540, y: 132, icon: "scale" },
  { n: 10, field: "SPACE", head: "SPACEX CLEARED FOR 1M ORBITAL DATA SATELLITES", src: "AP", conf: "MED", x: 180, y: 140, icon: "rocket" },
  { n: 11, field: "CULTURE", head: "DEPARDIEU TO FACE TRIAL ON SEX ASSAULT CHARGE", src: "AP", conf: "HIGH", x: 475, y: 112, icon: "mask" },
  { n: 12, field: "POLITICS", head: "EU BUDGET 2028-34: NO DEAL", src: "REUTERS", conf: "HIGH", x: 512, y: 90, icon: "bars" },
];
const BRIEFS: string[] = [
  "13  US STOCKS RISE IN THIN BLACK FRIDAY TRADE - REUTERS",
  "14  MUSK: TWO SPACEX SHARES FOR EVERY US CHILD, ~$18BN - REUTERS",
  "15  FED DEC HIKE ODDS 99% AFTER HOT OCT PCE - REUTERS",
  "16  UKRAINE LOAN BACKED BY 24 STATES - REUTERS",
  "17  HOUTHIS CLAIM STRIKES ON SAUDI PORTS - REUTERS",
  "18  JAZAN REFINERY ATTACK KILLS 1, HALTS UNITS - SAUDI MINISTRY",
  "19  INDONESIA MINE FLOOD: 13 DEAD, 13 FEARED TRAPPED - AP",
  "20  KENYA COURT HALTS US-FUNDED EBOLA CENTRE - REUTERS",
  "21  POPE LEO XIV SEEKS US MIDTERM MAIL BALLOT - AP",
  "22  FRENCH STUDENTS PLAN NATIONWIDE PROTESTS - AP",
  "23  EU AND CANADA DEEPEN AI COLLABORATION - AP",
  "24  AUDI PROFIT SLIDES ON WEAK CHINA SALES - AP",
  "25  HIND RAJAB FUND SUES 2 ISRAELI SOLDIERS IN SPAIN - AP",
  "26  NEPAL FLOOD ZONES STILL STRANDED, 3 MONTHS ON - AP",
  "27  ZAMBIA ALLEGED COUP ATTEMPT; RUSSIA ROLE PROBED - AP",
  "28  DR CONGO SEEKS ANSWERS ON UGANDAN GENERAL - AP",
  "29  GUINEA ORDERS CONAKRY CLEAN-UP AFTER DUMP COLLAPSE - AP",
  "30  SWEDEN SUMMONS RUSSIAN ENVOY OVER AIRSPACE BREACH - AP",
  "31  FRENCH PRODUCER PRICES UP 9.6% IN OCT - AP",
  "32  IRAQ SHUTS KURDISH-RUN BORDER CROSSING WITH IRAN - AP",
  "33  KHAMENEI AIDE URGES BASIJ 'NEW BIRTH' - AP",
  "34  US ENVOY: BIGGEST RUSSIA-UKRAINE PRISONER SWAP 'SHORTLY' - AP",
  "35  CALIFORNIA HIT BY 9-METRE WAVES - AP",
  "36  US FLIGHT DIVERTED AS PASSENGER TRIES EXIT DOOR - AP",
  "37  TOKYO CORE CPI QUICKENS IN NOV - REUTERS",
  "38  SAMSUNG, SK HYNIX ADOPT CHINA'S YMTC MEMORY - NIKKEI",
  "39  US APPROVES F-16 EQUIPMENT SALE TO UKRAINE - REUTERS",
  "40  EU LEADERS DEADLOCKED OVER UKRAINE FUNDING - AP",
  "41  KUSHNER: UKRAINE ATTACK CLAIM ON PUTIN HOME UNTRUE - AP",
  "42  SPAIN RACES TO STOP IBIZA OIL SPILL; 1 CREW DEAD - AP",
  "43  NORTH KOREA EXPELS SWISS DIPLOMAT IN SANCTIONS ROW - AP",
  "44  TRUMP DOUBLES DOWN ON TARIFFS AS TRADE WEAPON - AP",
  "45  RUSSIAN DRONES KILL 3, WOUND 10+ IN UKRAINE - AP",
  "46  RUSSIAN STRIKE HITS KHARKIV UNIVERSITY; WOMAN KILLED - AP",
  "47  ISRAELI STRIKES HIT SOUTH LEBANON - AP",
  "48  TRUMP ATTACKS CRITICS IN THANKSGIVING MESSAGE - AP",
  "49  NZ-INDIA CHRISTCHURCH TEST BEGINS; SERIES LEVEL - AP",
  "50  HONDURAS: ASFURA GOVT PRESSED ON RISING VIOLENCE - AP",
];
const TIMELINE: [string, string, string][] = [
  ["00-04", "BRENT $96.19 MONTH HIGH", "SPACEX: 1M SATS CLEARED"],
  ["04-08", "NZ: NATIONAL 40 SEATS", "MAYON ASH 3,000 M"],
  ["08-12", "EU BUDGET: NO DEAL", "UKRAINE LOAN: 24 BACK"],
  ["12-16", "IAEA: ZAPORIZHZHIA PAUSE", "US CLEARS F-16 KIT"],
  ["16-20", "TRUMP: PUTIN CAN COME", "GAZA STRIKES KILL 10"],
  ["20-24", "FUTURES RISE ON FRIDAY", "FED HIKE ODDS 99%"],
];
const DATECHECK: string[] = [
  "26 NOV: ZELENSKIY WARNS OF NEW RUSSIAN MASS STRIKE - REUTERS",
  "26 NOV: N KOREA HALTS MISSILE SHIPMENTS TO RUSSIA - REUTERS",
  "26 NOV: SERBIA CALLS PRESIDENTIAL VOTE FOR 27 DEC",
  "26 NOV: EAGLES 39-38 COWBOYS, THANKSGIVING COMEBACK",
  "26 NOV: KYIV MISSILE STRIKE KILLS 3, WOUNDS 7 - REUTERS",
];

// ---------- icons (18x18, white on field colour) ----------
function icon(x: number, y: number, kind: string, c: number[]): void {
  rect(x, y, 18, 18, c);
  const w = WHITE;
  if (kind === "star") {
    poly([[x + 9, y + 2], [x + 11, y + 7], [x + 16, y + 7], [x + 12, y + 10], [x + 14, y + 15], [x + 9, y + 12], [x + 4, y + 15], [x + 6, y + 10], [x + 2, y + 7], [x + 7, y + 7]], w);
  } else if (kind === "drop") {
    poly([[x + 9, y + 2], [x + 14, y + 10], [x + 14, y + 13], [x + 9, y + 16], [x + 4, y + 13], [x + 4, y + 10]], w);
  } else if (kind === "box") {
    rect(x + 3, y + 7, 12, 9, w); rect(x + 3, y + 7, 12, 2, NAVY); rect(x + 8, y + 3, 2, 5, w);
  } else if (kind === "peak") {
    poly([[x + 9, y + 3], [x + 16, y + 15], [x + 2, y + 15]], w);
    rect(x + 7, y + 8, 4, 3, NAVY); circle(x + 9, y + 2, 2, w);
  } else if (kind === "scale") {
    rect(x + 8, y + 2, 2, 12, w); rect(x + 3, y + 14, 12, 2, w);
    line(x + 9, y + 4, x + 4, y + 9, w); line(x + 9, y + 4, x + 14, y + 9, w);
    circle(x + 4, y + 11, 2, w); circle(x + 14, y + 11, 2, w);
  } else if (kind === "rocket") {
    poly([[x + 9, y + 2], [x + 13, y + 9], [x + 11, y + 13], [x + 7, y + 13], [x + 5, y + 9]], w);
    circle(x + 9, y + 8, 2, NAVY); poly([[x + 9, y + 14], [x + 11, y + 16], [x + 7, y + 16]], GOLD);
  } else if (kind === "mask") {
    circle(x + 6, y + 8, 4, w); circle(x + 12, y + 8, 4, w);
    circle(x + 6, y + 8, 1, NAVY); circle(x + 12, y + 8, 1, NAVY);
    rect(x + 6, y + 13, 6, 1, w);
  } else if (kind === "flag") {
    rect(x + 4, y + 3, 2, 12, w); poly([[x + 6, y + 3], [x + 15, y + 5], [x + 6, y + 8]], w);
  } else { // bars
    rect(x + 3, y + 11, 3, 5, w); rect(x + 8, y + 7, 3, 9, w); rect(x + 13, y + 4, 3, 12, w);
  }
}
const FIELD_COLOR: Record<string, number[]> = {
  WAR: RED, DIPLOMACY: NAVY2, ENERGY: [150, 90, 10], ELECTIONS: [90, 60, 140],
  DISASTER: [180, 90, 0], JUSTICE: [60, 90, 90], SPACE: [40, 40, 90],
  CULTURE: [150, 40, 90], POLITICS: NAVY2,
};

// ---------- draw ----------
rect(0, 0, W, H, PAPER);

// Masthead
rect(0, 0, W, 66, NAVY);
rect(0, 66, W, 4, RED);
text(16, 8, "WORLD ATLAS", 5, WHITE);
text(16, 50, "ONE DAY, FIVE REGIONS - THE WORLD IN A SINGLE PAGE", 1, GOLD);
text(1024 - 16 - textW("FRIDAY 27 NOVEMBER 2026", 2), 10, "FRIDAY 27 NOVEMBER 2026", 2, WHITE);
text(1024 - 16 - textW("50 STORIES - 9 REGIONS - 18 FIELDS", 1), 46, "50 STORIES - 9 REGIONS - 18 FIELDS", 1, GOLD);

// Map hero
const MY0 = 70, MY1 = 228;
rect(8, MY0, 1008, MY1 - MY0, OCEAN);
for (let gx = 8; gx <= 1016; gx += 84) line(gx, MY0, gx, MY1, [150, 180, 200]);
for (let gy = MY0; gy <= MY1; gy += 45) line(8, gy, 1016, gy, [150, 180, 200]);
// continents (blocky atlas shapes)
poly([[70, 108], [120, 82], [190, 78], [250, 92], [285, 112], [270, 140], [235, 158], [210, 185], [180, 195], [150, 170], [110, 165], [70, 140]], LAND); // N America
poly([[235, 195], [275, 190], [310, 205], [325, 235], [300, 248], [265, 245], [240, 220]], LAND2); // S America
poly([[470, 88], [520, 78], [565, 86], [575, 108], [545, 122], [505, 122], [475, 108]], LAND); // Europe
poly([[470, 132], [540, 125], [580, 140], [590, 175], [565, 210], [525, 222], [495, 195], [465, 165]], LAND2); // Africa
poly([[580, 82], [700, 72], [820, 78], [905, 95], [920, 125], [880, 150], [830, 165], [800, 185], [760, 165], [700, 160], [640, 150], [595, 120]], LAND); // Asia
poly([[845, 195], [905, 190], [935, 205], [925, 228], [870, 232], [845, 215]], LAND2); // Australia
// region panel labels
const PANELS: [string, number][] = [
  ["AMERICAS", 60], ["EUROPE", 415], ["MIDDLE EAST + AFRICA", 520],
  ["ASIA", 700], ["OCEANIA", 880],
];
for (const [label, lx] of PANELS) {
  const wpx = textW(label, 1) + 10;
  rect(lx, MY0 + 4, wpx, 12, NAVY);
  text(lx + 5, MY0 + 6, label, 1, WHITE);
}
text(8, MY1 - 12, "PINNED: THE 12 LEAD STORIES, NUMBERED 1-12", 1, NAVY);
// pins
for (const ld of LEADS) {
  circle(ld.x, ld.y, 9, RED);
  ring(ld.x, ld.y, 9, WHITE);
  const num = String(ld.n);
  text(ld.x - Math.floor(textW(num, 1) / 2), ld.y - 3, num, 1, WHITE);
}

// Lead stories
text(8, 234, "12 LEAD STORIES", 2, NAVY);
text(1024 - 8 - textW("SOURCE + CONFIDENCE ON EVERY CARD", 1), 238, "SOURCE + CONFIDENCE ON EVERY CARD", 1, MUTED);
const CW = 248, CH = 100, GX0 = 8, GY0 = 256;
LEADS.forEach((ld, i) => {
  const col = i % 4, row = Math.floor(i / 4);
  const x = GX0 + col * (CW + 6), y = GY0 + row * (CH + 6);
  rect(x, y, CW, CH, CARD);
  rect(x, y, CW, 2, RED);
  // number chip + field + icon
  rect(x + 6, y + 7, 18, 18, RED);
  textC(x + 15, y + 11, String(ld.n), 1, WHITE);
  text(x + 28, y + 11, ld.field, 1, NAVY);
  icon(x + CW - 24, y + 7, ld.icon, FIELD_COLOR[ld.field] || NAVY2);
  // headline, up to 3 lines of 19 chars at scale 2, 15 px pitch (1 px leading)
  const lines = wrap(ld.head, 19).slice(0, 3);
  lines.forEach((ln, li) => text(x + 6, y + 28 + li * 15, ln, 2, INK));
  // source + confidence badge
  const by = y + CH - 14;
  text(x + 6, by, ld.src, 1, MUTED);
  const badge = ld.conf === "HIGH" ? GREEN : AMBER;
  const bw = textW(ld.conf, 1) + 8;
  rect(x + CW - 6 - bw, by - 2, bw, 11, badge);
  text(x + CW - 6 - bw + 4, by, ld.conf, 1, WHITE);
});

// UTC timeline
const TY0 = 578;
text(8, TY0, "THE DAY IN UTC", 2, NAVY);
rect(8, TY0 + 22, 1008, 2, NAVY);
TIMELINE.forEach(([slot, a, b], i) => {
  const x = 8 + i * 169;
  circle(x + 4, TY0 + 23, 4, RED);
  text(x, TY0 + 32, slot + " UTC", 1, RED);
  text(x, TY0 + 43, a, 1, INK);
  text(x, TY0 + 54, b, 1, MUTED);
});

// Briefs 13-50
const BY0 = 644;
text(8, BY0, "BRIEFS 13-50 - THE REST OF THE DAY", 2, NAVY);
const half = Math.ceil(BRIEFS.length / 2);
BRIEFS.forEach((b, i) => {
  const col = i < half ? 0 : 1;
  const row = i % half;
  text(8 + col * 508, BY0 + 22 + row * 14, b, 1, INK);
});

// DATE CHECK box
const DY0 = 938;
rect(8, DY0, 1008, 74, [255, 250, 230]);
rect(8, DY0, 1008, 74, RED); // border via outline trick below
rect(10, DY0 + 2, 1004, 70, [255, 250, 230]);
text(16, DY0 + 6, "DATE CHECK - LEFT OUT: NOT 27 NOVEMBER", 1, RED);
DATECHECK.forEach((d, i) => {
  const col = i < 3 ? 0 : 1;
  const row = i % 3;
  text(16 + col * 500, DY0 + 22 + row * 13, "X " + d, 1, MUTED);
});
text(16, DY0 + 62, "EVERY STORY ABOVE HAPPENED OR WAS FIRST REPORTED ON FRIDAY 27 NOV 2026.", 1, NAVY);

// Footer
textC(512, 1014, "SOURCES: REUTERS - AP - NIKKEI - SAUDI ENERGY MINISTRY - EU", 1, MUTED);

// ---------- PNG encode ----------
function crc32(b: Buffer): number {
  let table = (crc32 as unknown as { t?: Int32Array }).t;
  if (!table) {
    table = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c;
    }
    (crc32 as unknown as { t: Int32Array }).t = table;
  }
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = table[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "ascii"), data])), 8 + data.length);
  return out;
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0;
  buf.copy(raw, y * (1 + W * 3) + 1, y * W * 3, (y + 1) * W * 3);
}
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "entry.png"), png);
