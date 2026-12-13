// Tideledger II — a complete harbour fishing season in one canvas.
// Loop: choose 1 of 8 waters -> charge a cast -> hook on BITE -> fight the tension
// gauge -> counted catch card -> 72-species logbook / aquarium trophy wall ->
// dusk market (18 baits, 14 rods, orders, 12 quests) -> next of 14 days.
// Weather, tide and moon move bite speed and rarity every phase. Captain Sef
// Arlowe, the harbour-master, remembers your deeds and says so.
import { WATERS, SPECIES, TIERS, BAITS, RODS, WEATHERS, TIDES, MOONS, PHASES, QUESTS, EVENTS, NPC, TITLE } from "./data.js";

const cv = document.getElementById("game");
const ctx = cv.getContext("2d");
const W = 1280, H = 720;
const params = new URLSearchParams(location.search);
const SHOT = params.get("shot") || "";
let seed = (parseInt(params.get("seed") || "7", 10) >>> 0) || 7;
function rng() { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const R = (a, b) => a + rng() * (b - a);
const RI = (a, b) => Math.floor(R(a, b + 1));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = (arr) => arr[Math.floor(rng() * arr.length)];

let AC = null;
function beep(f, d = 0.09, type = "sine", g = 0.05) {
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), gn = AC.createGain();
    o.type = type; o.frequency.value = f; gn.gain.value = g;
    o.connect(gn); gn.connect(AC.destination); o.start();
    gn.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + d); o.stop(AC.currentTime + d);
  } catch (e) { /* audio is a garnish, never a blocker */ }
}
const sfx = { cast: () => beep(520, .12, "triangle"), bite: () => { beep(880, .1); setTimeout(() => beep(1180, .12), 90); },
  catch: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .14, "triangle"), i * 90)),
  coin: () => beep(1320, .08, "square", .03), snap: () => beep(160, .25, "sawtooth", .06), splash: () => beep(300, .18, "sine", .04) };

// ---------------- state ----------------
const S = {
  mode: "ready", t: 0, day: 1, phase: 0, water: 0, weather: 0, tide: 0,
  coins: 240, caught: 0, earned: 0, heaviest: 0, epic: 0, legendary: 0,
  creel: [], log: {}, watersFished: {}, trophies: [],
  bait: 0, baitStock: {}, rod: 0, rodsOwned: { 0: true },
  power: 0, powerDir: 1, bobX: 0, bobY: 0, flyT: 0, waitT: 0, nibbleT: 0, biteT: 0,
  fish: null, tension: 0, stamina: 1, dist: 0, surgeT: 0, surging: false,
  lastCatch: null, msg: "", npcLine: NPC.lines[0], event: EVENTS[0],
  orders: [], questsDone: {}, dayLedger: [], castsToday: 0, caughtToday: 0, earnedToday: 0,
  marketScroll: 0, helpFrom: "ready",
};
BAITS.forEach((b) => { S.baitStock[b.id] = b.id === 0 ? 12 : 0; });
function moon() { return MOONS[(S.day + 3) % 8]; }
function rareMul() { return WATERS[S.water].rare * WEATHERS[S.weather].rare * TIDES[S.tide].rare * (moon() === "Full Moon" ? 1.3 : 1); }
function biteMul() { return WATERS[S.water].bite * WEATHERS[S.weather].bite * TIDES[S.tide].bite; }
function speciesCount() { return Object.keys(S.log).length; }
function creelValue() { return S.creel.reduce((s, c) => s + c.value, 0); }

function newOrders() {
  S.orders = [];
  const buyers = ["Chef Lina", "Innkeeper Rosa", "Ferryman Theo", "Widow Marisol", "Baker Odo", "Captain Sef"];
  for (let i = 0; i < 3; i++) {
    const sp = SPECIES[RI(0, 71)];
    S.orders.push({ buyer: buyers[RI(0, 5)], species: sp.id, n: RI(1, 3), pay: Math.round(sp.price * sp.kg * RI(2, 4)) + 60, done: false });
  }
}
function rollDay(first) {
  S.weather = RI(0, WEATHERS.length - 1); S.tide = RI(0, TIDES.length - 1);
  S.event = pick(EVENTS); S.castsToday = 0; S.caughtToday = 0; S.earnedToday = 0;
  newOrders();
  if (!first) S.npcLine = npcMemory();
}
function npcMemory() {
  if (S.legendary > 0) return "You landed a legend, Juno. The ledger has a gold page now.";
  if (S.heaviest >= 20) return `That ${S.heaviest.toFixed(1)} kg beast still bends my scale. I remember.`;
  if (speciesCount() >= 45) return `${speciesCount()} species logged. You fish like a cartographer.`;
  if (S.caught >= 80) return `${S.caught} fish this season. The gulls know your name.`;
  if (S.day >= 12) return "Festival weigh-in is close. Heaviest fish takes the harbour bell.";
  return pick(NPC.lines);
}
function questProgress(q) {
  if (q.kind === "caught") return S.caught;
  if (q.kind === "heaviest") return S.heaviest;
  if (q.kind === "species") return speciesCount();
  if (q.kind === "earned") return S.earned;
  if (q.kind === "epic") return S.epic;
  if (q.kind === "legendary") return S.legendary;
  if (q.kind === "waters") return Object.keys(S.watersFished).length;
  return 0;
}
function checkQuests() {
  for (const q of QUESTS) {
    if (!S.questsDone[q.id] && questProgress(q) >= q.goal) {
      S.questsDone[q.id] = true; S.coins += q.reward;
      S.msg = `Quest complete: ${q.text} (+${q.reward}c)`;
    }
  }
}
function save() { try { localStorage.setItem("tideledger2", JSON.stringify({ coins: S.coins, caught: S.caught, log: S.log, day: S.day })); } catch (e) {} }

// ---------------- catch rolling ----------------
function rollSpecies(distance) {
  const pool = SPECIES.filter((s) => s.water === S.water);
  const baitMatch = (s) => (s.bait === S.bait ? 3.2 : 1);
  let total = 0;
  const weights = pool.map((s) => {
    const tierW = [100, 46, 18, 6.5, 1.1][s.tier];
    const w = tierW * baitMatch(s) * Math.pow(rareMul(), s.tier * 0.85) * (0.55 + distance * (0.35 + s.tier * 0.35));
    total += w; return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) return pool[i]; }
  return pool[0];
}
function makeCatch(sp) {
  const shiny = rng() < 0.02;
  const kg = Math.max(0.05, sp.kg * R(0.55, 1.9) * (shiny ? 1.25 : 1));
  const rush = S.event.startsWith("Market Rush") ? 1.4 : 1;
  const value = Math.round(kg * sp.price * (shiny ? 2.5 : 1) * rush);
  return { species: sp.id, kg, value, shiny, day: S.day, water: S.water };
}
function landFish() {
  const c = makeCatch(S.fish.species);
  S.lastCatch = c; S.creel.push(c); S.caught++; S.caughtToday++;
  S.heaviest = Math.max(S.heaviest, c.kg);
  if (c.species !== undefined && SPECIES[c.species].tier === 3) S.epic++;
  if (SPECIES[c.species].legendary) S.legendary++;
  const prev = S.log[c.species];
  S.log[c.species] = { n: (prev ? prev.n : 0) + 1, best: Math.max(prev ? prev.best : 0, c.kg) };
  S.trophies.push(c); S.trophies.sort((a, b) => b.kg - a.kg); S.trophies = S.trophies.slice(0, 12);
  S.mode = "catch"; sfx.catch(); checkQuests(); save();
  S.npcLine = npcMemory();
}

// ---------------- flow ----------------
function startCharge() { if (S.mode === "ready") { S.mode = "charging"; S.power = 0; S.powerDir = 1; } }
function releaseCast() {
  if (S.mode !== "charging") return;
  if ((S.baitStock[S.bait] || 0) <= 0) { S.msg = `Out of ${BAITS[S.bait].name} — press B for another bait or buy at the market (M).`; S.mode = "ready"; return; }
  S.baitStock[S.bait]--; S.castsToday++; S.watersFished[S.water] = true;
  S.mode = "flying"; S.flyT = 0;
  S.bobX = 470 + S.power * 640; S.bobY = 402 + S.power * 60;
  sfx.cast();
}
function hookAttempt() {
  if (S.mode === "bite") {
    const sp = rollSpecies(clamp((S.bobX - 470) / 640, 0, 1));
    S.fish = { species: sp, kgGuess: sp.kg * R(0.7, 1.6) };
    S.mode = "fight"; S.tension = 0.35; S.stamina = 1; S.dist = 0.85; S.surgeT = R(1.2, 2.4); S.surging = false;
    sfx.splash();
  } else if (S.mode === "waiting") {
    S.msg = "Too soon — the fish spooked. Wait for BITE!"; S.mode = "ready"; advancePhase();
  }
}
function advancePhase() {
  S.phase++;
  if (S.phase > 3) { S.phase = 3; S.msg = "Night. Press M for the dusk market, then N for the next day."; }
  S.tide = (S.tide + 1) % TIDES.length;
}
function nextDay() {
  S.dayLedger.push({ day: S.day, caught: S.caughtToday, earned: S.earnedToday });
  if (S.day >= 14) { S.mode = "festival"; return; }
  S.day++; S.phase = 0; rollDay(false); S.mode = "ready";
  S.msg = `Day ${S.day} of 14 — ${WEATHERS[S.weather].name}, ${TIDES[S.tide].name}, ${moon()}. ${S.event}`;
}
function sellCreel() {
  const v = creelValue(); if (!v) { S.msg = "Creel is empty — catch something first."; return; }
  S.coins += v; S.earned += v; S.earnedToday += v; S.creel = []; sfx.coin(); checkQuests();
  S.msg = `Sold the creel for ${v}c.`;
}
function deliverOrder(i) {
  const o = S.orders[i]; if (!o || o.done) return;
  const have = S.creel.filter((c) => c.species === o.species);
  if (have.length < o.n) { S.msg = `${o.buyer} wants ${o.n}x ${SPECIES[o.species].name}; creel holds ${have.length}.`; return; }
  let removed = 0;
  S.creel = S.creel.filter((c) => !(c.species === o.species && removed++ < o.n));
  o.done = true; S.coins += o.pay; S.earned += o.pay; S.earnedToday += o.pay; sfx.coin(); checkQuests();
  S.msg = `Delivered to ${o.buyer}: +${o.pay}c.`;
}

// ---------------- drawing helpers ----------------
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function panel(x, y, w, h, fill, stroke) { rr(x, y, w, h, 12); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); } }
function txt(s, x, y, size, color, align = "left", weight = "700") {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillText(String(s), x, y);
}
function fit(s, maxW, size, weight = "700") {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  s = String(s);
  if (ctx.measureText(s).width <= maxW) return s;
  while (s.length > 2 && ctx.measureText(s + "…").width > maxW) s = s.slice(0, -1);
  return s + "…";
}
function grad(x, y, w, h, c1, c2) { const g = ctx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); }

// A fish with a body plan per shape: 0 dart, 1 deep bream, 2 torpedo, 3 shark, 4 ray/angel, 5 eel.
function drawFish(x, y, size, hue, shape, flip = 1, alpha = 1, detail = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1); ctx.globalAlpha = alpha;
  const body = `hsl(${hue} 72% 52%)`, dark = `hsl(${hue} 70% 34%)`, lite = `hsl(${hue} 85% 74%)`;
  ctx.fillStyle = dark;
  if (shape === 4) { // ray / angelfish diamond
    ctx.beginPath(); ctx.moveTo(-size, 0); ctx.quadraticCurveTo(-size * .2, -size * .95, size * .75, -size * .18);
    ctx.quadraticCurveTo(size * 1.05, 0, size * .75, size * .18); ctx.quadraticCurveTo(-size * .2, size * .95, -size, 0); ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = Math.max(2, size * .07);
    ctx.beginPath(); ctx.moveTo(-size, 0); ctx.quadraticCurveTo(-size * 1.5, size * .25, -size * 1.85, size * .7); ctx.stroke();
  } else if (shape === 5) { // eel ribbon
    ctx.strokeStyle = body; ctx.lineWidth = size * .42; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-size * 1.25, size * .28);
    ctx.bezierCurveTo(-size * .5, -size * .55, size * .35, size * .55, size * 1.05, -size * .1); ctx.stroke();
    ctx.fillStyle = lite; ctx.beginPath(); ctx.ellipse(size * 1.08, -size * .12, size * .3, size * .22, -.3, 0, 7); ctx.fill();
  } else {
    const depth = [0.34, 0.62, 0.42, 0.4, 0.5, 0.4][shape];
    // tail
    ctx.beginPath(); ctx.moveTo(-size * .82, 0); ctx.lineTo(-size * 1.3, -size * depth * 1.15);
    ctx.lineTo(-size * 1.18, 0); ctx.lineTo(-size * 1.3, size * depth * 1.15); ctx.closePath(); ctx.fill();
    // body
    const g = ctx.createLinearGradient(0, -size * depth, 0, size * depth);
    g.addColorStop(0, lite); g.addColorStop(.45, body); g.addColorStop(1, dark);
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(-size, 0); ctx.quadraticCurveTo(-size * .25, -size * depth * 1.25, size * .55, -size * depth * .72);
    ctx.quadraticCurveTo(size * 1.08, -size * depth * .2, size * 1.08, 0);
    ctx.quadraticCurveTo(size * 1.08, size * depth * .2, size * .55, size * depth * .72);
    ctx.quadraticCurveTo(-size * .25, size * depth * 1.25, -size, 0); ctx.fill();
    // dorsal + pectoral fins
    ctx.fillStyle = dark; ctx.beginPath();
    ctx.moveTo(-size * .25, -size * depth * .95); ctx.lineTo(size * .18, -size * (depth + .38)); ctx.lineTo(size * .42, -size * depth * .7); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(size * .05, size * depth * .45); ctx.lineTo(-size * .3, size * (depth + .34)); ctx.lineTo(size * .38, size * depth * .62); ctx.closePath(); ctx.fill();
    if (detail) { // stripes + spots
      ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, size * 1.02, size * depth * 1.12, 0, 0, 7); ctx.clip();
      ctx.fillStyle = "rgba(255,255,255,.22)";
      for (let i = 0; i < 3; i++) ctx.fillRect(-size * .45 + i * size * .42, -size, size * .1, size * 2);
      ctx.fillStyle = "rgba(0,0,0,.18)";
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-size * .6 + (i % 3) * size * .5, -size * depth * .4 + Math.floor(i / 3) * size * depth * .8, size * .07, 0, 7); ctx.fill(); }
      ctx.restore();
    }
  }
  if (detail) { // eye + gill + mouth
    const ex = shape === 5 ? size * 1.16 : shape === 4 ? size * .42 : size * .78, ey = shape === 5 ? -size * .2 : -size * .14;
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ex, ey, clamp(size * .11, 2.5, 9), 0, 7); ctx.fill();
    ctx.fillStyle = "#10222e"; ctx.beginPath(); ctx.arc(ex + size * .03, ey, clamp(size * .055, 1.4, 4.5), 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(16,34,46,.55)"; ctx.lineWidth = Math.max(1.5, size * .035);
    ctx.beginPath(); ctx.arc(size * .55, 0, size * .3, -1.1, 1.1); ctx.stroke();
  }
  ctx.restore();
}
function person(x, y, coat, skin, hat, beard) {
  ctx.fillStyle = "#33414e"; ctx.fillRect(x - 13, y - 52, 10, 52); ctx.fillRect(x + 4, y - 52, 10, 52); // legs
  ctx.fillStyle = coat; rr(x - 19, y - 104, 38, 56, 9); ctx.fill(); // coat
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(x, y - 122, 17, 0, 7); ctx.fill(); // head
  if (beard) { ctx.fillStyle = "#e8e3d8"; ctx.beginPath(); ctx.ellipse(x, y - 104, 13, 20, 0, 0, 7); ctx.fill(); }
  ctx.fillStyle = hat; ctx.fillRect(x - 21, y - 140, 42, 7); rr(x - 14, y - 158, 28, 20, 5); ctx.fill(); // hat
  ctx.fillStyle = "#10222e"; ctx.beginPath(); ctx.arc(x + 6, y - 124, 2.2, 0, 7); ctx.fill();
}

// ---------------- HUD (fixed zones: nothing overlaps, nothing clips) ----------------
const clicks = [];
function chip(x, w, top, bottom, fill) {
  panel(x, 8, w, 52, fill, "rgba(255,255,255,.35)");
  txt(fit(top, w - 10, 16), x + w / 2, 25, 16, "#ffffff", "center", "800");
  txt(fit(bottom, w - 14, 14), x + w / 2, 47, 14, "#d7ecf5", "center", "600");
}
function drawHUD() {
  grad(0, 0, W, 68, "#0d2f45", "#0a2436");
  txt("TIDELEDGER II", 18, 24, 30, "#ffd166", "left", "900");
  txt("72 Species · 8 Waters · 18 Baits · 14 Rods · 14-Day Season · 12 Quests", 18, 52, 16.5, "#eaf6fb", "left", "700");
  chip(628, 100, `DAY ${S.day} / 14`, PHASES[S.phase], "#16425e");
  chip(734, 146, WEATHERS[S.weather].name, `${TIDES[S.tide].name} · ${moon().replace(" Moon","")}`, "#16425e");
  chip(886, 116, `CAUGHT ${S.caught}`, `Species ${speciesCount()} / 72`, "#1c5c46");
  chip(1008, 108, `COINS ${S.coins}`, `Creel ${S.creel.length} fish`, "#16425e");
  chip(1122, 144, fit(`${BAITS[S.bait].name} x${S.baitStock[S.bait] || 0}`, 134, 16), fit(RODS[S.rod].name, 134, 13), "#5c4316");
  // waters strip
  panel(8, 74, W - 16, 46, "rgba(10,36,54,.92)", "rgba(255,255,255,.25)");
  txt("8 WATERS", 20, 97, 15, "#ffd166", "left", "900");
  WATERS.forEach((w, i) => {
    const x = 108 + i * 145, sel = i === S.water;
    panel(x, 80, 138, 34, sel ? "#ffd166" : "#1b4a66", sel ? "#fff3b0" : "rgba(255,255,255,.25)");
    txt(fit(`${i + 1} ${w.name}`, 130, 13), x + 69, 92, 13, sel ? "#3a2a05" : "#ffffff", "center", "800");
    txt(w.tag, x + 69, 107, 11.5, sel ? "#6b5410" : "#b9d9e8", "center", "600");
    clicks.push({ x, y: 80, w: 138, h: 34, fn: () => { if (S.mode === "ready") { S.water = i; S.msg = `${w.name} — ${w.tag}. ${WEATHERS[S.weather].note}.`; } } });
  });
}
function footer(s) {
  panel(8, 660, W - 16, 52, "rgba(10,36,54,.95)", "rgba(255,209,102,.6)");
  txt(fit(s, W - 60, 21), W / 2, 686, 21, "#ffffff", "center", "800");
}

// ---------------- scene ----------------
function drawScene() {
  const w = WATERS[S.water], night = S.phase === 3 || S.water === 5;
  grad(0, 120, W, 250, w.sky[0], w.sky[1]);
  // sun / moon
  ctx.fillStyle = night ? "#f4f1de" : "#fff3b0";
  ctx.beginPath(); ctx.arc(1085, 205, night ? 34 : 46, 0, 7); ctx.fill();
  if (night) { ctx.fillStyle = w.sky[0]; ctx.beginPath(); ctx.arc(1102, 192, 30, 0, 7); ctx.fill(); }
  ctx.fillStyle = "rgba(255,255,255,.75)";
  for (let i = 0; i < 5; i++) { const cx = 180 + i * 240 + Math.sin(S.t * .12 + i) * 12, cy = 158 + (i % 3) * 26;
    ctx.beginPath(); ctx.ellipse(cx, cy, 58, 17, 0, 0, 7); ctx.ellipse(cx + 36, cy + 5, 42, 14, 0, 0, 7); ctx.fill(); }
  // distant headland + lighthouse + sailboats
  ctx.fillStyle = "rgba(38,70,92,.8)"; ctx.beginPath(); ctx.moveTo(760, 372);
  ctx.quadraticCurveTo(960, 292, 1280, 352); ctx.lineTo(1280, 372); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 3; i++) { const bx = 700 + i * 190, by = 356 + Math.sin(S.t * 1.3 + i * 2) * 3;
    ctx.fillStyle = "#7a4a2b"; ctx.beginPath(); ctx.moveTo(bx - 34, by); ctx.lineTo(bx + 34, by); ctx.lineTo(bx + 22, by + 13); ctx.lineTo(bx - 22, by + 13); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(bx, by - 52); ctx.lineTo(bx, by - 2); ctx.lineTo(bx + 30, by - 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.moveTo(bx - 3, by - 44); ctx.lineTo(bx - 3, by - 2); ctx.lineTo(bx - 24, by - 2); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = "#f8f9fa"; ctx.fillRect(1196, 238, 30, 132);
  ctx.fillStyle = "#e63946"; ctx.fillRect(1196, 262, 30, 22); ctx.fillRect(1196, 306, 30, 22);
  ctx.fillStyle = "#22303c"; ctx.fillRect(1190, 224, 42, 16);
  ctx.fillStyle = "#ffe9a8"; ctx.beginPath(); ctx.arc(1211, 232, 6, 0, 7); ctx.fill();
  // harbour houses
  const houseCols = ["#ef6f8f", "#ffd166", "#2ec4b6", "#7fb069", "#f4a261"];
  houseCols.forEach((c, i) => { const hx = 14 + i * 72;
    ctx.fillStyle = c; ctx.fillRect(hx, 292, 62, 80);
    ctx.fillStyle = "#5a3d2b"; ctx.beginPath(); ctx.moveTo(hx - 4, 292); ctx.lineTo(hx + 31, 264); ctx.lineTo(hx + 66, 292); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff8dc"; ctx.fillRect(hx + 10, 308, 16, 20); ctx.fillRect(hx + 36, 308, 16, 20); ctx.fillRect(hx + 23, 340, 16, 32); });
  // water
  grad(0, 372, W, 280, w.sea[0], w.sea[1]);
  ctx.fillStyle = "rgba(255,255,255,.16)"; ctx.fillRect(0, 372, W, 4);
  // sun glitter path
  ctx.fillStyle = "rgba(255,240,180,.5)";
  for (let i = 0; i < 26; i++) { const gy = 392 + i * 10, gw = 26 + ((i * 37) % 70);
    ctx.fillRect(1040 + ((i * 53) % 90) - gw / 2, gy, gw, 3); }
  // waves
  ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 2.5;
  for (let i = 0; i < 22; i++) { const wx = 400 + ((i * 173 + Math.sin(S.t * 1.6 + i) * 14) % 850), wy = 402 + (i % 7) * 36;
    ctx.beginPath(); ctx.arc(wx, wy, 22, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); }
  // habitat dressing per water
  if (S.water === 1 || S.water === 3) { ctx.strokeStyle = S.water === 3 ? "#1d6a4a" : "#5a9367"; ctx.lineWidth = 7; ctx.lineCap = "round";
    for (let i = 0; i < 16; i++) { const rx = 430 + i * 52, sway = Math.sin(S.t * 1.8 + i) * 9;
      ctx.beginPath(); ctx.moveTo(rx, 652); ctx.quadraticCurveTo(rx + sway, 540, rx + sway * 1.7, 452 + (i % 4) * 26); ctx.stroke(); } }
  if (S.water === 2 || S.water === 7) { for (let i = 0; i < 14; i++) { const cx2 = 450 + i * 58, cy2 = 626 - (i % 3) * 22;
      ctx.fillStyle = `hsl(${330 + (i % 5) * 14} 80% 66%)`;
      ctx.beginPath(); ctx.ellipse(cx2, cy2, 26, 15, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = `hsl(${330 + (i % 5) * 14} 80% 55%)`; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(cx2, cy2); ctx.lineTo(cx2 - 14, cy2 - 34); ctx.moveTo(cx2, cy2); ctx.lineTo(cx2 + 15, cy2 - 40); ctx.stroke(); } }
  if (S.water === 4 || S.water === 5) { ctx.fillStyle = "rgba(190,242,255,.85)";
    for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc(420 + ((i * 211) % 830), 420 + ((i * 97) % 215), 2.2, 0, 7); ctx.fill(); } }
  // fish shadows: real species of this water, silhouetted
  const pool = SPECIES.filter((s) => s.water === S.water);
  for (let i = 0; i < 7; i++) { const sp = pool[(i * 2 + S.day) % 9];
    const fx = 560 + ((i * 149 + S.t * (14 + i * 3)) % 660), fy = 478 + (i % 4) * 44 + Math.sin(S.t * 2 + i) * 6;
    drawFish(fx, fy, 34 + sp.tier * 9, sp.hue, sp.shape, 1, 0.32, false); }
  // pier
  ctx.fillStyle = "#8a5a33"; ctx.fillRect(0, 428, 452, 20);
  ctx.fillStyle = "#a06a3c"; for (let i = 0; i < 12; i++) ctx.fillRect(6 + i * 38, 428, 32, 20);
  ctx.fillStyle = "#6e4525"; [40, 150, 262, 392].forEach((px) => ctx.fillRect(px, 448, 20, 150));
  // crates, barrel, aquarium tank on the pier
  ctx.fillStyle = "#b07d48"; ctx.fillRect(28, 382, 48, 46); ctx.strokeStyle = "#7a5228"; ctx.lineWidth = 3; ctx.strokeRect(28, 382, 48, 46);
  ctx.beginPath(); ctx.moveTo(28, 382); ctx.lineTo(76, 428); ctx.moveTo(76, 382); ctx.lineTo(28, 428); ctx.stroke();
  ctx.fillStyle = "#8d5a2b"; ctx.beginPath(); ctx.ellipse(112, 404, 26, 25, 0, 0, 7); ctx.fill();
  panel(150, 356, 96, 72, "rgba(160,225,245,.55)", "#dff6ff");
  drawFish(182, 392, 17, 25, 2, 1, .95); drawFish(218, 376, 13, 300, 1, -1, .95);
  txt("AQUARIUM", 198, 418, 11, "#eaf6fb", "center", "800");
  // people: Captain Sef (beard) + Juno (you) with rod
  person(292, 428, "#6d4c2f", "#e8b08a", "#3d5a73", true);
  person(352, 428, "#d64545", "#f2c49b", "#ffd166", false);
  // name plate sits in clear sky, above heads, never under the waters strip
  panel(196, 238, 252, 30, "rgba(255,250,235,.96)", "#8a5a33");
  txt("Captain Sef · Juno (you)", 322, 253, 15.5, "#3a2a12", "center", "800");
  // speech bubble with Sef's memory line (wrapped, two lines max)
  panel(120, 130, 430, 58, "rgba(255,255,255,.96)", "#16425e");
  const words = S.npcLine.split(" "); let line1 = "", line2 = "";
  for (const wd of words) { if ((line1 + " " + wd).trim().length <= 46) line1 = (line1 + " " + wd).trim(); else line2 = (line2 + " " + wd).trim(); }
  txt(fit(line1, 406, 15.5), 136, 149, 15.5, "#14324a", "left", "700");
  if (line2) txt(fit(line2, 406, 15.5), 136, 171, 15.5, "#14324a", "left", "700");
  // rod + line
  const handX = 372, handY = 356;
  const bend = S.mode === "fight" ? S.tension * 46 : S.mode === "charging" ? S.power * 22 : 6;
  const tipX = 486 - bend * .4, tipY = 252 + bend;
  ctx.strokeStyle = "#263238"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(handX, handY); ctx.quadraticCurveTo(440, 300 + bend * .5, tipX, tipY); ctx.stroke();
  ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(handX + 8, handY + 16, 13, 0, 7); ctx.fill();
  ctx.strokeStyle = "#8a5a33"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(handX + 8, handY + 16, 13, 0, 7); ctx.stroke();
  if (S.mode === "charging") { // dotted power arc, inside the scene only
    ctx.fillStyle = "#10222e";
    for (let i = 0; i <= 14; i++) { const p = i / 14;
      const ax = tipX + (470 + S.power * 640 - tipX) * p, ay = tipY + (402 + S.power * 60 - tipY) * p - Math.sin(p * Math.PI) * 130;
      ctx.beginPath(); ctx.arc(ax, ay, 4.5, 0, 7); ctx.fill(); }
    const lx = 470 + S.power * 640;
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.ellipse(lx, 408 + S.power * 60, 44, 13, 0, 0, 7); ctx.stroke();
    txt("landing zone", lx, 440 + S.power * 60, 15, "#ffffff", "center", "800");
    panel(440, 586, 400, 52, "rgba(10,36,54,.94)", "#ffd166");
    txt("CAST POWER", 640, 602, 16, "#ffd166", "center", "900");
    panel(462, 614, 356, 14, "#23303c"); panel(462, 614, 356 * S.power, 14, S.power > .85 ? "#e63946" : "#ffb703");
  }
  if (["flying", "waiting", "bite", "fight"].includes(S.mode)) {
    const bx = S.mode === "fight" ? 820 - S.dist * 260 : S.bobX;
    const by = S.mode === "fight" ? 520 : S.bobY + Math.sin(S.t * 3) * 4 + (S.mode === "bite" ? 12 : 0);
    ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(tipX, tipY); ctx.quadraticCurveTo((tipX + bx) / 2, Math.min(tipY, by) + 60, bx, by); ctx.stroke();
    if (S.mode !== "fight") {
      ctx.fillStyle = "#e63946"; ctx.beginPath(); ctx.arc(bx, by, 10, 0, 7); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(bx, by - 4, 10, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(bx, by + 10, 30 + Math.sin(S.t * 4) * 7, 9, 0, 0, 7); ctx.stroke();
    }
    if (S.mode === "bite") {
      panel(bx - 92, by - 96, 184, 52, "#e63946", "#ffffff");
      txt("BITE!  CLICK / SPACE", bx, by - 70, 20, "#ffffff", "center", "900");
    }
    if (S.mode === "waiting" && S.nibbleT > 0) txt("…nibble…", bx, by - 34, 16, "#ffffff", "center", "800");
  }
  // day banner inside scene top-right, clear of HUD
  panel(884, 130, 388, 34, "rgba(255,250,235,.95)", "#8a5a33");
  txt(fit(`Day ${S.day} of 14 · festival Day 14 · ${S.event.split(":")[0]}`, 368, 15), 1078, 147, 15, "#3a2a12", "center", "800");
}

// ---------------- fight (underwater) ----------------
function drawFight() {
  const w = WATERS[S.water], sp = S.fish.species;
  grad(0, 120, W, 532, w.sea[0], w.deep);
  ctx.fillStyle = "rgba(255,255,255,.13)";
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(160 + i * 165, 120); ctx.lineTo(230 + i * 165, 120); ctx.lineTo(150 + i * 165, 652); ctx.lineTo(60 + i * 165, 652); ctx.closePath(); ctx.fill(); }
  // seabed + kelp/coral silhouettes
  ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.moveTo(0, 652);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, 612 + Math.sin(x * .02) * 16);
  ctx.lineTo(W, 652); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(20,90,60,.8)"; ctx.lineWidth = 9; ctx.lineCap = "round";
  for (let i = 0; i < 12; i++) { const kx = 60 + i * 108, sway = Math.sin(S.t * 2 + i) * 16;
    ctx.beginPath(); ctx.moveTo(kx, 652); ctx.quadraticCurveTo(kx + sway, 540, kx + sway * 1.8, 452 + (i % 3) * 34); ctx.stroke(); }
  // bubbles
  ctx.strokeStyle = "rgba(255,255,255,.65)"; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) { const bx = (i * 173 + S.t * 30) % W, by = 640 - ((i * 89 + S.t * 46) % 470);
    ctx.beginPath(); ctx.arc(bx, by, 3 + (i % 4) * 2, 0, 7); ctx.stroke(); }
  // the fish, big and alive, thrashing against the line
  const fx = 800 - S.dist * 300 + Math.sin(S.t * 7) * (S.surging ? 26 : 10);
  const fy = 400 + Math.sin(S.t * 5.2) * 34;
  const size = 74 + sp.tier * 20;
  ctx.save(); ctx.translate(fx, fy); ctx.rotate(Math.sin(S.t * 6) * .14); ctx.translate(-fx, -fy);
  drawFish(fx, fy, size, sp.hue, sp.shape, -1, 1, true);
  ctx.restore();
  if (sp.legendary) { txt("LEGENDARY ON THE LINE!", fx, fy - size - 46, 27, "#ffd166", "center", "900"); }
  // line from surface to mouth
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(300, 120); ctx.quadraticCurveTo(520, 300 - S.tension * 90, fx - size * .95, fy - 8); ctx.stroke();
  panel(24, 140, 360, 92, "rgba(10,36,54,.94)", "#ffd166");
  txt(fit(sp.name, 332, 25), 42, 166, 25, "#ffffff", "left", "900");
  txt(`${TIERS[sp.tier]} · about ${S.fish.kgGuess.toFixed(1)} kg · ${WATERS[sp.water].name}`, 42, 196, 16, "#b9d9e8", "left", "700");
  txt(S.surging ? "IT SURGES — RELEASE!" : "Hold to reel. Ease off in the red.", 42, 218, 16, S.surging ? "#ff8fa3" : "#ffd166", "left", "800");
  // gauges
  panel(330, 556, 620, 84, "rgba(10,36,54,.94)", "rgba(255,255,255,.4)");
  txt("LINE TENSION", 356, 578, 15, "#ffffff", "left", "900");
  panel(356, 590, 568, 16, "#23303c");
  panel(356 + 568 * .78, 590, 568 * .22, 16, "#7a1f2b");
  panel(356, 590, 568 * clamp(S.tension, 0, 1), 16, S.tension > .82 ? "#e63946" : "#ffb703");
  txt("FISH STAMINA", 356, 620, 15, "#ffffff", "left", "900");
  panel(500, 612, 424, 14, "#23303c"); panel(500, 612, 424 * clamp(S.stamina, 0, 1), 14, "#2ec4b6");
}

// ---------------- catch card + 72-species logbook ----------------
function drawCatch() {
  grad(0, 120, W, 532, "#f7ead2", "#e8d5ae");
  const c = S.lastCatch, sp = SPECIES[c.species];
  panel(90, 138, 1100, 500, "rgba(255,250,235,.98)", "#8a5a33");
  txt(c.shiny ? "SHINY CATCH!" : "CATCH COUNTED!", 130, 172, 30, "#8a5a33", "left", "900");
  txt(fit(sp.name, 408, 27), 130, 208, 27, "#14324a", "left", "900");
  txt(fit(`${c.kg.toFixed(2)} kg · ${c.value}c · ${TIERS[sp.tier]} · ${WATERS[sp.water].name}`, 408, 16.5), 130, 240, 16.5, "#4a6070", "left", "700");
  drawFish(300, 362, sp.shape === 4 ? 92 : 112, sp.hue, sp.shape, 1, 1, true);
  txt(`Logbook ${speciesCount()} / 72 · caught ${S.caught} this season`, 130, 268, 16, "#4a6070", "left", "700");
  if (sp.legendary) txt("LEGENDARY — one of eight harbour legends", 300, 478, 18, "#b8860b", "center", "900");
  txt(`Creel: ${S.creel.length} fish worth ${creelValue()}c · Heaviest: ${S.heaviest.toFixed(1)} kg`, 130, 516, 17, "#14324a", "left", "800");
  { const wds = (`Sef: "${S.npcLine}"`).split(" "); let a = "", b = "";
    for (const wd of wds) { if ((a + " " + wd).trim().length <= 42) a = (a + " " + wd).trim(); else b = (b + " " + wd).trim(); }
    txt(a, 130, 542, 15, "#4a6070", "left", "700"); if (b) txt(fit(b, 408, 15), 130, 564, 15, "#4a6070", "left", "700"); }
  txt("Enter fish · M market · L log · A tank", 130, 600, 16, "#8a5a33", "left", "800");
  // logbook grid 9 x 8 = 72, right half
  txt("LOGBOOK — 72 SPECIES", 812, 172, 20, "#8a5a33", "center", "900");
  SPECIES.forEach((s, i) => {
    const gx = 560 + (i % 9) * 69, gy = 196 + Math.floor(i / 9) * 50;
    const got = S.log[s.id];
    panel(gx, gy, 63, 44, got ? `hsl(${s.hue} 65% 86%)` : "#e4ddcb", got ? `hsl(${s.hue} 60% 45%)` : "#c9bfa4");
    if (got) drawFish(gx + 31, gy + 19, 17, s.hue, s.shape, 1, 1, false);
    else txt("?", gx + 31, gy + 19, 17, "#a99c7c", "center", "900");
    txt(got ? `x${got.n}` : TIERS[s.tier][0], gx + 31, gy + 36, 10.5, "#4a6070", "center", "800");
  });
  txt("Each row is one water's nine species. Gold rows end in a legend.", 812, 612, 14.5, "#4a6070", "center", "700");
}
function drawLogbook() {
  const keep = S.lastCatch;
  if (!keep) S.lastCatch = { species: 8, kg: 18.4, value: 7560, shiny: false, day: S.day, water: 0 };
  drawCatch();
  if (!keep) S.lastCatch = null;
}

// ---------------- aquarium / trophy wall ----------------
function drawAquarium() {
  grad(0, 120, W, 532, "#123a52", "#0a2436");
  txt("AQUARIUM & TROPHY WALL", 640, 158, 34, "#ffd166", "center", "900");
  txt(`Species logged ${speciesCount()} / 72 · heaviest ${S.heaviest.toFixed(1)} kg · legendaries ${S.legendary} / 8`, 640, 192, 18, "#d7ecf5", "center", "700");
  const top = S.trophies.slice(0, 8);
  for (let i = 0; i < 8; i++) {
    const x = 44 + (i % 4) * 304, y = 220 + Math.floor(i / 4) * 196;
    panel(x, y, 288, 178, "rgba(160,225,245,.16)", "#7fd1d9");
    const c = top[i];
    if (c) { const sp = SPECIES[c.species];
      drawFish(x + 144, y + 76, 58, sp.hue, sp.shape, i % 2 ? -1 : 1, 1, true);
      txt(fit(sp.name, 264, 18), x + 144, y + 138, 18, "#ffffff", "center", "900");
      txt(`${c.kg.toFixed(1)} kg · Day ${c.day} · ${TIERS[sp.tier]}${c.shiny ? " · SHINY" : ""}`, x + 144, y + 162, 14.5, "#b9d9e8", "center", "700");
    } else { txt("empty tank", x + 144, y + 88, 17, "#7fa8bc", "center", "700");
      txt("land a heavier fish", x + 144, y + 114, 14, "#7fa8bc", "center", "600"); }
  }
}

// ---------------- dusk market: 18 baits, 14 rods, orders, quests ----------------
function drawMarket() {
  grad(0, 120, W, 532, "#f7ead2", "#ecd9b8");
  txt(`DUSK MARKET — Day ${S.day} of 14`, 28, 150, 30, "#5a3d1a", "left", "900");
  txt(`Coins ${S.coins} · Creel ${S.creel.length} fish (${creelValue()}c) · Species ${speciesCount()}/72`, 1252, 150, 18, "#5a3d1a", "right", "800");
  txt("BAIT WALL — 18 BAITS (click: equip / buy pack of 5)", 28, 184, 16.5, "#b8860b", "left", "900");
  BAITS.forEach((b, i) => {
    const x = 28 + (i % 3) * 152, y = 200 + Math.floor(i / 3) * 62;
    const sel = S.bait === b.id;
    panel(x, y, 144, 56, sel ? "#fff3b0" : "#fffaf0", sel ? "#e8a100" : "#c9bfa4");
    ctx.fillStyle = `hsl(${(b.id * 47) % 360} 75% 55%)`; ctx.beginPath(); ctx.arc(x + 20, y + 20, 11, 0, 7); ctx.fill();
    txt(fit(b.name, 100, 12.5), x + 37, y + 17, 12.5, "#33270f", "left", "800");
    txt(`${b.price}c / pack of 5`, x + 37, y + 36, 12, "#7a6a4a", "left", "700");
    txt(`x${S.baitStock[b.id] || 0}`, x + 10, y + 47, 12.5, "#4a6070", "left", "800");
    clicks.push({ x, y, w: 144, h: 56, fn: () => buyBait(b.id) });
  });
  txt("ROD RACK — 14 RODS (click: buy / equip)", 502, 184, 16.5, "#b8860b", "left", "900");
  RODS.forEach((r, i) => {
    const x = 502, y = 200 + i * 26.5;
    const sel = S.rod === r.id, owned = S.rodsOwned[r.id];
    panel(x, y, 330, 23, sel ? "#fff3b0" : "#fffaf0", sel ? "#e8a100" : "#d8cdb2");
    ctx.strokeStyle = `hsl(${(r.id * 61) % 360} 65% 42%)`; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x + 10, y + 16); ctx.quadraticCurveTo(x + 34, y + 2, x + 62, y + 8); ctx.stroke();
    txt(fit(`${r.id + 1}. ${r.name}`, 176, 13.5), x + 70, y + 12, 13.5, "#33270f", "left", "800");
    txt(sel ? "EQUIPPED" : owned ? "OWNED" : `${r.price}c`, x + 320, y + 12, 12.5, sel ? "#b8860b" : "#4a6070", "right", "900");
    clicks.push({ x, y, w: 330, h: 23, fn: () => buyRod(r.id) });
  });
  // price board: today's top prices
  panel(852, 196, 400, 168, "#123a52", "#ffd166");
  txt("TODAY'S PRICE BOARD (coins / kg)", 1052, 216, 16, "#ffd166", "center", "900");
  [...SPECIES].sort((a, b) => b.price - a.price).slice(0, 5).forEach((sp, i) => {
    const y = 248 + i * 23;
    drawFish(892, y, 15, sp.hue, sp.shape, 1, 1, false);
    txt(fit(sp.name, 240, 15), 922, y, 15, "#ffffff", "left", "700");
    txt(`${sp.price}c`, 1232, y, 15, "#ffd166", "right", "900");
  });
  txt("DAILY ORDERS — click to deliver from creel", 852, 388, 16, "#5a3d1a", "left", "900");
  S.orders.forEach((o, i) => {
    const y = 404 + i * 42, sp = SPECIES[o.species];
    panel(852, y, 400, 36, o.done ? "#d8ecd8" : "#fffaf0", "#c9bfa4");
    drawFish(884, y + 18, 16, sp.hue, sp.shape, 1, 1, false);
    txt(fit(`${o.buyer}: ${o.n}x ${sp.name}${o.done ? " — DONE" : ""}`, 290, 14.5), 912, y + 18, 14.5, "#33270f", "left", "800");
    txt(`${o.pay}c`, 1232, y + 18, 15, "#b8860b", "right", "900");
    clicks.push({ x: 852, y, w: 400, h: 36, fn: () => deliverOrder(i) });
  });
  panel(852, 536, 400, 62, "#fffaf0", "#c9bfa4");
  txt("QUESTS + LEDGER", 1052, 552, 15, "#5a3d1a", "center", "900");
  const open = QUESTS.filter((q) => !S.questsDone[q.id]).slice(0, 2);
  open.forEach((q, i) => txt(fit(`${q.text} (${Math.min(questProgress(q), q.goal)}/${q.goal}) → ${q.reward}c`, 380, 13.5), 1052, 574 + i * 18, 13.5, "#4a6070", "center", "700"));
  if (!open.length) txt("All 12 quests complete. Legend.", 1052, 580, 14, "#1c5c46", "center", "800");
  // buttons
  const btn = (x, w, label, fill, fn) => { panel(x, 600, w, 46, fill, "#5a3d1a"); txt(label, x + w / 2, 623, 18, "#ffffff", "center", "900"); clicks.push({ x, y: 600, w, h: 46, fn }); };
  btn(28, 210, "SELL CREEL  [S]", "#1c7a4d", sellCreel);
  btn(252, 210, "NEXT DAY  [N]", "#2b5ea8", nextDay);
  btn(502, 330, "BACK TO THE PIER  [Enter]", "#b8860b", () => { S.mode = "ready"; });
  txt(fit(S.msg || "Sell at dusk. Prices move with the tide.", 380, 13.5), 1052, 623, 13.5, "#5a3d1a", "center", "700");
}
function buyBait(id) {
  if (S.bait === id || (S.baitStock[id] || 0) > 0 && S.bait !== id && S.coins < BAITS[id].price) { S.bait = id; S.msg = `Equipped ${BAITS[id].name} (x${S.baitStock[id] || 0}).`; return; }
  if (S.coins < BAITS[id].price) { S.msg = `Need ${BAITS[id].price}c for ${BAITS[id].name}.`; return; }
  S.coins -= BAITS[id].price; S.baitStock[id] = (S.baitStock[id] || 0) + 5; S.bait = id; sfx.coin();
  S.msg = `Bought 5x ${BAITS[id].name}. Species that love it bite 3x harder.`;
}
function buyRod(id) {
  if (S.rodsOwned[id]) { S.rod = id; S.msg = `Equipped ${RODS[id].name} (power x${RODS[id].power}).`; return; }
  if (S.coins < RODS[id].price) { S.msg = `${RODS[id].name} costs ${RODS[id].price}c — sell fish and finish quests.`; return; }
  S.coins -= RODS[id].price; S.rodsOwned[id] = true; S.rod = id; sfx.coin();
  S.msg = `Bought ${RODS[id].name}. Bigger fish, calmer tension.`;
}
function drawHelp() {
  grad(0, 120, W, 532, "#f7ead2", "#e8d5ae");
  panel(240, 150, 800, 470, "rgba(255,250,235,.98)", "#8a5a33");
  txt("HOW TO FISH THE TIDELEDGER", 640, 188, 27, "#8a5a33", "center", "900");
  const lines = [
    "1-8 / click: choose one of 8 waters. Weather, tide and moon shift the odds.",
    "Hold mouse / SPACE: charge the cast. Release: throw. Farther = bigger fish.",
    "Watch the bobber. Nibbles tease; on BITE! click / SPACE inside the window.",
    "Fight: hold to reel, release when tension screams or the fish surges.",
    "Every catch is counted: catch card, 72-species logbook, aquarium trophies.",
    "B: cycle bait (18)   R: cycle rod (14)   L: logbook   A: aquarium",
    "M: dusk market — sell creel, deliver orders, buy baits/rods, chase 12 quests.",
    "N: next day. Fourteen days to the festival weigh-in: heaviest fish wins.",
    "Eight legendaries hide one per water. Full moon + storm edge wakes them.",
    "Captain Sef remembers your deeds. Make the ledger worth reading.",
  ];
  lines.forEach((l, i) => txt(l, 640, 232 + i * 36, 18, "#14324a", "center", "700"));
  txt("H / Enter / click: back", 640, 596, 17, "#8a5a33", "center", "800");
}
function drawFestival() {
  grad(0, 120, W, 532, "#2b2d5c", "#574b90");
  for (let i = 0; i < 90; i++) { ctx.fillStyle = `hsl(${(i * 47) % 360} 90% 70%)`;
    ctx.fillRect((i * 173) % W, 140 + ((i * 89 + S.t * 60) % 460), 7, 11); }
  txt("FESTIVAL WEIGH-IN — DAY 14", 640, 210, 42, "#ffd166", "center", "900");
  const best = S.trophies[0];
  if (best) { const sp = SPECIES[best.species];
    drawFish(640, 360, 130, sp.hue, sp.shape, 1, 1, true);
    txt(`Your glory: ${sp.name} — ${best.kg.toFixed(1)} kg`, 640, 500, 28, "#ffffff", "center", "900"); }
  txt(`Caught ${S.caught} · Species ${speciesCount()}/72 · Earned ${S.earned}c · Quests ${Object.keys(S.questsDone).length}/12`, 640, 548, 20, "#eaf6fb", "center", "800");
  txt(fit(`Sef: "${npcMemory()}"`, 1000, 18), 640, 590, 18, "#ffe9a8", "center", "700");
  txt("Enter: fish a new season", 640, 628, 17, "#ffffff", "center", "800");
}

// ---------------- update + input ----------------
let holding = false;
function update(dt) {
  S.t += dt;
  if (S.mode === "charging") { S.power += S.powerDir * dt * 0.85; if (S.power > 1) { S.power = 1; S.powerDir = -1; } if (S.power < 0) { S.power = 0; S.powerDir = 1; } }
  if (S.mode === "flying") { S.flyT += dt * 1.6; if (S.flyT >= 1) { S.mode = "waiting"; S.waitT = R(1.6, 4.2) / biteMul(); S.nibbleT = 0; sfx.splash(); } }
  if (S.mode === "waiting") {
    S.waitT -= dt;
    if (rng() < dt * 0.55) S.nibbleT = 0.7;
    if (S.nibbleT > 0) S.nibbleT -= dt;
    if (S.waitT <= 0) { S.mode = "bite"; S.biteT = 1.15; sfx.bite(); }
  }
  if (S.mode === "bite") { S.biteT -= dt; if (S.biteT <= 0) { S.msg = "It slipped the hook. Cast again."; S.mode = "ready"; advancePhase(); } }
  if (S.mode === "fight") {
    const rodPower = RODS[S.rod].power, tier = S.fish.species.tier;
    S.surgeT -= dt;
    if (S.surgeT <= 0) { S.surging = !S.surging; S.surgeT = S.surging ? R(0.7, 1.3) : R(1.1, 2.3); }
    if (holding) {
      S.tension += dt * (0.34 + tier * 0.11 + (S.surging ? 0.5 : 0)) / rodPower;
      S.dist -= dt * 0.16 * rodPower; S.stamina -= dt * (0.1 + tier * 0.02);
    } else {
      S.tension -= dt * 0.42; S.dist += dt * (S.surging ? 0.13 : 0.045); S.stamina -= dt * 0.025;
    }
    S.tension = clamp(S.tension, 0, 1.15); S.dist = clamp(S.dist, 0, 1.15);
    if (S.tension >= 1) { S.msg = "SNAP! The line broke. A stronger rod calms the red zone."; sfx.snap(); S.mode = "ready"; advancePhase(); }
    else if (S.dist >= 1.05) { S.msg = "It ran to deep water and shook the hook."; S.mode = "ready"; advancePhase(); }
    else if (S.dist <= 0.02 || S.stamina <= 0) { landFish(); advancePhase(); }
  }
}
function press() {
  holding = true;
  if (S.mode === "ready") startCharge();
  else if (S.mode === "bite" || S.mode === "waiting") hookAttempt();
  else if (S.mode === "catch" || S.mode === "help") S.mode = "ready";
  else if (S.mode === "festival") location.reload();
}
function release() { holding = false; if (S.mode === "charging") releaseCast(); }
function cycleBait() { for (let i = 1; i <= 18; i++) { const id = (S.bait + i) % 18; if ((S.baitStock[id] || 0) > 0) { S.bait = id; break; } }
  S.msg = `Bait: ${BAITS[S.bait].name} x${S.baitStock[S.bait] || 0}.`; }
function cycleRod() { const owned = RODS.filter((r) => S.rodsOwned[r.id]); const i = owned.findIndex((r) => r.id === S.rod);
  S.rod = owned[(i + 1) % owned.length].id; S.msg = `Rod: ${RODS[S.rod].name} (power x${RODS[S.rod].power}).`; }

cv.addEventListener("pointerdown", (e) => {
  const r = cv.getBoundingClientRect();
  const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  for (const c of clicks) if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) { c.fn(); return; }
  press();
});
window.addEventListener("pointerup", release);
window.addEventListener("keydown", (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === " " || k === "enter") { e.preventDefault();
    if (S.mode === "market" && k === "enter") { S.mode = "ready"; return; }
    press(); return; }
  if (k >= "1" && k <= "8" && S.mode === "ready") { S.water = +k - 1; S.msg = `${WATERS[S.water].name} — ${WATERS[S.water].tag}.`; }
  else if (k === "b") cycleBait();
  else if (k === "r") cycleRod();
  else if (k === "l") S.mode = S.mode === "logbook" ? "ready" : "logbook";
  else if (k === "a") S.mode = S.mode === "aquarium" ? "ready" : "aquarium";
  else if (k === "m") S.mode = S.mode === "market" ? "ready" : "market";
  else if (k === "h") S.mode = S.mode === "help" ? "ready" : "help";
  else if (k === "s" && S.mode === "market") sellCreel();
  else if (k === "n" && S.mode === "market") nextDay();
  else if (k === "escape") S.mode = "ready";
});
window.addEventListener("keyup", (e) => { if (e.key === " ") release(); });

function footerText() {
  if (S.mode === "charging") return "Release to cast — farther casts meet bigger, rarer fish";
  if (S.mode === "waiting") return "Watch the bobber… nibbles tease, BITE means click / SPACE";
  if (S.mode === "bite") return "BITE! Click / SPACE now to hook it!";
  if (S.mode === "fight") return "Hold mouse / SPACE to reel — release when tension screams or it surges";
  if (S.mode === "market") return "Market: click baits / rods / orders · S sell · N next day · Enter back to the pier";
  if (S.mode === "catch" || S.mode === "logbook") return "Enter keep fishing · M market · L logbook · A aquarium · H help";
  if (S.mode === "aquarium") return "Your eight heaviest fish, kept alive. A / Enter back to the pier";
  if (S.msg) return S.msg;
  return "Hold mouse / SPACE to cast · Keys 1-8 waters · B bait · R rod · L logbook · A aquarium · M market · H help";
}
function render() {
  clicks.length = 0;
  ctx.fillStyle = "#0b2233"; ctx.fillRect(0, 0, W, H);
  if (S.mode === "fight") drawFight();
  else if (S.mode === "market") drawMarket();
  else if (S.mode === "catch") drawCatch();
  else if (S.mode === "logbook") drawLogbook();
  else if (S.mode === "aquarium") drawAquarium();
  else if (S.mode === "help") drawHelp();
  else if (S.mode === "festival") drawFestival();
  else drawScene();
  drawHUD();
  footer(footerText());
  document.getElementById("status").textContent = footerText();
}

// ---------------- screenshot presets: a rich mid-season, four distinct states ----------------
function presetRich() {
  S.day = 9; S.phase = 0; S.weather = 0; S.tide = 0; S.coins = 1486; S.caught = 143;
  S.earned = 5210; S.heaviest = 21.6; S.epic = 7; S.legendary = 1;
  S.bait = 5; S.rod = 4; S.rodsOwned = { 0: true, 1: true, 2: true, 3: true, 4: true, 5: true };
  BAITS.forEach((b, i) => { S.baitStock[b.id] = [12, 14, 9, 7, 6, 11, 5, 4, 8, 3, 2, 1, 6, 4, 3, 2, 5, 1][i]; });
  for (let i = 0; i < 51; i++) { const sp = SPECIES[(i * 7) % 72]; S.log[sp.id] = { n: 1 + (i % 6), best: sp.kg * 1.4 }; }
  S.creel = [5, 15, 23, 41].map((id) => ({ species: id, kg: SPECIES[id].kg * 1.3, value: Math.round(SPECIES[id].kg * SPECIES[id].price * 1.3), shiny: id === 23, day: 9, water: SPECIES[id].water }));
  S.trophies = [...S.creel].sort((a, b) => b.kg - a.kg);
  S.watersFished = { 0: true, 1: true, 2: true, 3: true, 4: true, 5: true, 6: true };
  S.questsDone = { 0: true, 2: true, 4: true, 7: true };
  S.event = EVENTS[1];
  S.npcLine = "143 fish and one legend, Juno. The ledger has a gold page now.";
  newOrders();
  S.orders = [
    { buyer: "Chef Lina", species: 15, n: 2, pay: 640, done: false },
    { buyer: "Innkeeper Rosa", species: 32, n: 1, pay: 520, done: false },
    { buyer: "Ferryman Theo", species: 50, n: 3, pay: 450, done: true },
  ];
}
rollDay(true);
S.msg = "Day 1 of 14. Hold mouse / SPACE to charge your first cast. H for help.";
if (SHOT === "cast") { presetRich(); S.mode = "charging"; S.power = 0.68; }
else if (SHOT === "fight") { presetRich(); S.water = 4; S.phase = 3; S.weather = 4;
  S.fish = { species: SPECIES[44], kgGuess: 38.5 }; S.mode = "fight"; S.tension = 0.66; S.stamina = 0.58; S.dist = 0.55; S.surging = true; }
else if (SHOT === "catch") { presetRich(); S.water = 2;
  S.lastCatch = { species: 26, kg: 17.8, value: 9256, shiny: true, day: 9, water: 2 }; S.mode = "catch"; }
else if (SHOT === "market") { presetRich(); S.phase = 2; S.mode = "market"; S.msg = ""; }
else if (SHOT === "aquarium") { presetRich(); S.mode = "aquarium"; }

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!SHOT) update(dt); else S.t = 2.4; // frozen, reproducible screenshot states
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
console.log(TITLE, "ready:", SPECIES.length, "species,", WATERS.length, "waters,", BAITS.length, "baits,", RODS.length, "rods,", QUESTS.length, "quests");
