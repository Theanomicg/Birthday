/* Headless invariant checker: maps, warps, hotspots, NPCs, story steps.
   Run: node tools/check.js  */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const sandbox = { window: {}, console, Math, performance: { now: () => 0 } };
sandbox.window = sandbox;
sandbox.window.G = { flags: {}, map: "home", npcState: {} };
vm.createContext(sandbox);

function load(rel) {
  const code = fs.readFileSync(path.join(root, rel), "utf8");
  vm.runInContext(code, sandbox, { filename: rel });
}

load("js/tileset.js");
load("js/sprites.js");
load("js/maps.js");
load("js/story.js");

const { MAPS, C2T, SOLID, STORY } = sandbox.window;
let errors = 0;
const err = (m) => { errors++; console.log("  ERROR: " + m); };
const ok = (m) => console.log("  ok: " + m);

console.log("\n== maps ==");
for (const id of Object.keys(MAPS)) {
  const m = MAPS[id];
  console.log("-- " + id + " (" + m.w + "x" + m.h + ") " + m.name);
  if (m.tiles.length !== m.h) err(`${id}: ${m.tiles.length} rows, expected ${m.h}`);
  m.tiles.forEach((row, y) => {
    if (row.length !== m.w) err(`${id}: row ${y} len ${row.length}, expected ${m.w}`);
    for (const ch of row) if (!(ch in C2T)) err(`${id}: unknown tile char '${ch}' at row ${y}`);
  });

  const solid = (mp, x, y) => {
    if (x < 0 || y < 0 || x >= mp.w || y >= mp.h) return true;
    return SOLID.indexOf(mp.tiles[y][x]) >= 0;
  };
  const walk = (mp, x, y) => !solid(mp, x, y);

  // warps
  for (const w of m.warps) {
    if (solid(m, w.x, w.y)) err(`${id}: warp (${w.x},${w.y}) stands on solid tile`);
    const t = MAPS[w.to];
    if (!t) { err(`${id}: warp target map '${w.to}' missing`); continue; }
    if (solid(t, w.tx, w.ty)) err(`${id}: warp dest (${w.tx},${w.ty}) in ${w.to} is solid`);
    console.log(`  ok: warp (${w.x},${w.y}) -> ${w.to}(${w.tx},${w.ty})`);
  }

  // spawn
  if (m.spawn && solid(m, m.spawn.x, m.spawn.y)) err(`${id}: spawn on solid`);

  // npcs
  for (const n of m.npcs || []) {
    if (solid(m, n.x, n.y)) err(`${id}: npc ${n.id} on solid tile (${n.x},${n.y})`);
    else console.log(`  ok: npc ${n.id} at (${n.x},${n.y})`);
  }

  // hotspots: must be reachable (some walkable neighbor)
  for (const h of m.hotspots || []) {
    if (!(h.x >= 0 && h.y >= 0 && h.x < m.w && h.y < m.h)) { err(`${id}: hotspot ${h.id} oob`); continue; }
    const nb = [[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy]) => walk(m, h.x+dx, h.y+dy));
    if (!nb) err(`${id}: hotspot ${h.id} at (${h.x},${h.y}) has no walkable neighbor`);
  }

  // triggers
  for (const t of m.triggers || []) {
    if (t.zone) {
      const z = t.zone;
      if (z.x0 < 0 || z.y0 < 0 || z.x1 >= m.w || z.y1 >= m.h) err(`${id}: trigger zone out of bounds`);
      // zone must contain at least one walkable tile
      let any = false;
      for (let y = z.y0; y <= z.y1; y++) for (let x = z.x0; x <= z.x1; x++) if (walk(m, x, y)) any = true;
      if (!any) err(`${id}: trigger zone has no walkable tiles`);
      else console.log(`  ok: trigger zone ${t.id}`);
    }
  }
}

console.log("\n== story script coverage ==");
for (const id of Object.keys(MAPS)) {
  const m = MAPS[id];
  const scripts = STORY.scripts[id] || {};
  const need = new Set();
  for (const n of m.npcs || []) need.add(n.id);
  for (const h of m.hotspots || []) need.add(h.id);
  for (const k of need) if (!scripts[k]) console.log(`  note: ${id}/${k} has no script (fallback sfx)`);
  for (const k of Object.keys(scripts)) if (!need.has(k)) console.log(`  note: ${id} script '${k}' unused`);
}

console.log("\n== finale path ==");
{
  const vp = MAPS.viewpoint;
  const solid = (x, y) => SOLID.indexOf(vp.tiles[y][x]) >= 0;
  const pathTiles = [[10,4],[10,5],[10,6]];
  for (const [x,y] of pathTiles) if (solid(x,y)) err(`finale path tile (${x},${y}) solid`);
  const cakeApproach = [[9,6],[10,6],[10,5]];
  for (const [x,y] of cakeApproach) if (solid(x,y)) err(`cake approach (${x},${y}) solid`);
  if (!errors) ok("finale path + cake approach walkable");
}

console.log("\n== story steps ==");
const STEP_KEYS = ["say","choice","wait","fade","walk","quiz","letter","credits",
                   "flag","sfx","music","toast","bg","fn","confetti","spawn","hide"];
let stepCount = 0;
function checkSteps(steps, where) {
  if (!Array.isArray(steps)) { err(`${where}: not an array`); return; }
  for (const st of steps) {
    stepCount++;
    if (typeof st !== "object" || st === null) { err(`${where}: non-object step`); continue; }
    const keys = Object.keys(st);
    if (!keys.some(k => STEP_KEYS.includes(k))) err(`${where}: unrecognized step ${JSON.stringify(st).slice(0,80)}`);
    if (st.choice) {
      if (st.choice.opts.length !== st.choice.branches.length) err(`${where}: choice opts/branches mismatch`);
      for (const b of st.choice.branches) checkSteps(b, where + "/branch");
    }
  }
}

checkSteps(STORY.intro, "intro");
checkSteps(STORY.finale, "finale");
for (const mid of Object.keys(STORY.scripts))
  for (const k of Object.keys(STORY.scripts[mid]))
    checkSteps(STORY.scripts[mid][k](), `scripts.${mid}.${k}`);
for (const t of STORY.triggers) checkSteps(t.steps(), `trigger.${t.id}`);
for (const s of [0,1,2,3,4,5]) checkSteps(STORY.quizResult(s), `quizResult(${s})`);
ok(`${stepCount} story steps valid`);

console.log("\n== flags referenced vs set ==");
{
  const flagsSet = new Set();
  const flagsRead = new Set();
  function scan(steps) {
    for (const st of steps) {
      if (st.flag) flagsSet.add(st.flag);
      if (st.choice) st.choice.branches.forEach(scan);
    }
  }
  scan(STORY.intro); scan(STORY.finale);
  for (const mid of Object.keys(STORY.scripts))
    for (const k of Object.keys(STORY.scripts[mid]))
      scan(STORY.scripts[mid][k]());
  for (const t of STORY.triggers) scan(t.steps());
  // read from objective() + gate strings: crude grep of source
  const storySrc = fs.readFileSync(path.join(root, "js/story.js"), "utf8");
  const objSrc = fs.readFileSync(path.join(root, "js/game.js"), "utf8");
  (storySrc + objSrc).replace(/flags\.([A-Za-z_]+)/g, (_, f) => flagsRead.add(f));
  (storySrc + objSrc).replace(/f\.([A-Za-z_]+)/g, (_, f) => flagsRead.add(f));
  (storySrc + objSrc).replace(/gate:\s*"!?([A-Za-z_]+)"/g, (_, f) => flagsRead.add(f));
  for (const f of flagsRead) {
    if (!flagsSet.has(f)) console.log(`  note: flag '${f}' read but never set in scripts (may be set elsewhere)`);
  }
  console.log(`  set: ${[...flagsSet].join(", ")}`);
}

console.log("\n== quiz ==");
{
  const q = STORY.quiz.law;
  q.qs.forEach((item, i) => {
    if (!item.q || !item.opts || typeof item.a !== "number") err(`quiz q${i} malformed`);
    if (item.a < 0 || item.a >= item.opts.length) err(`quiz q${i} answer index oob`);
    if (!item.ok || !item.no) err(`quiz q${i} missing feedback`);
  });
  ok(`${q.qs.length} quiz questions`);
}

console.log("\n== letter & credits ==");
{
  const L = STORY.letter;
  if (!L.head || !L.body || !L.body.length || !L.sig) err("letter malformed");
  ok(`letter: ${L.body.length} paragraphs, ${L.body.join("").length} chars`);
  if (!STORY.credits.length) err("credits empty");
  ok(`credits: ${STORY.credits.length} lines`);
}

console.log("\n" + (errors ? `${errors} ERROR(S)` : "ALL CHECKS PASSED"));
process.exit(errors ? 1 : 0);
