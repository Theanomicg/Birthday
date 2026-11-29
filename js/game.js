/* ============================================================
   game.js — engine: loop, movement, dialogue VM, quiz, render
   ============================================================ */
(function () {
  "use strict";

  /* ---------------- constants ---------------- */
  var TILE = 16, VW = 240, VH = 160;
  var DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  var DIR_BASE = { down: 0, up: 2, left: 4, right: 6 };
  var STEP_WALK = 0.21, STEP_RUN = 0.13;
  var TYPE_SPEED = 45; /* chars per second */

  var canvas = document.getElementById("screen");
  var ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  var MAPS = window.MAPS, C2T = window.C2T, SOLID = window.SOLID;
  var TILE_NAMES = window.TILE_NAMES || [];
  var SPRITE_NAMES = window.SPRITE_NAMES || [];
  var TILE_IDX = {};
  for (var ti = 0; ti < TILE_NAMES.length; ti++) TILE_IDX[TILE_NAMES[ti]] = ti;

  /* ---------------- state ---------------- */
  var G = window.G = {
    mode: "title",           /* title|play|script|warp|quiz|letter|credits|menu */
    map: "home",
    flags: {},
    triggered: {},
    queue: [],
    waiting: false,
    say: null,
    choice: null,
    quiz: null,
    fade: null,
    fadeA: 0,
    blackBG: false,
    menu: false,
    toast: null,
    confetti: [],
    confettiOn: false,
    creditsY: 0,
    creditsDone: false,
    lastDir: "down",
    gateToastAt: 0,
    bumpAt: 0,
    player: null,
    npcState: {},
    activeWalk: null,
    sparkles: [], ambientAt: 0
  };

  /* ---------------- assets ---------------- */
  var imgs = { tileset: null, sprites: {} };

  function loadImage(src) {
    return new Promise(function (res) {
      var im = new Image();
      im.onload = function () { res(im); };
      im.onerror = function () { res(null); };
      im.src = src;
    });
  }

  /* ---------------- helpers ---------------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function mapDef() { return MAPS[G.map]; }

  function tileChar(x, y) {
    var m = mapDef();
    if (x < 0 || y < 0 || x >= m.w || y >= m.h) return null;
    var row = m.tiles[y];
    return row ? row.charAt(x) : null;
  }

  function isSolid(x, y) {
    var ch = tileChar(x, y);
    if (ch === null || ch === undefined) return true;
    return SOLID.indexOf(ch) >= 0;
  }

  function npcAt(x, y) {
    var reg = G.npcState[G.map];
    if (!reg) return null;
    for (var id in reg) {
      var n = reg[id];
      if (n && n.visible && n.x === x && n.y === y) return n;
    }
    return null;
  }

  function getNpc(id) { return (G.npcState[G.map] || {})[id] || null; }

  function hotspotAt(x, y) {
    var m = mapDef();
    for (var i = 0; i < m.hotspots.length; i++) {
      var h = m.hotspots[i];
      if (h.x === x && h.y === y) return h;
    }
    return null;
  }

  function warpAt(x, y) {
    var m = mapDef();
    for (var i = 0; i < m.warps.length; i++) {
      var w = m.warps[i];
      if (w.x === x && w.y === y) return w;
    }
    return null;
  }

  function gateBlocks(w) {
    if (!w.gate) return false;
    var msg = null;
    if (w.gate.charAt(0) === "!") {
      if (G.flags[w.gate.slice(1)]) msg = w.gateMsg || "Not yet.";
    } else {
      if (!G.flags[w.gate]) msg = w.gateMsg || "Not yet.";
    }
    if (msg) {
      var now = performance.now();
      if (now - G.gateToastAt > 2200) {
        G.gateToastAt = now;
        showToast(msg);
        AudioSys.sfx("cancel");
      }
      return true;
    }
    return false;
  }

  function blocked(x, y) {
    if (isSolid(x, y)) return true;
    if (npcAt(x, y)) return true;
    var w = warpAt(x, y);
    if (w && gateBlocks(w)) return true;
    return false;
  }

  /* ---------------- text wrap / draw ---------------- */
  function wrapText(str, maxChars) {
    var words = String(str).split(" "), lines = [], cur = "";
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      while (w.length > maxChars) { /* hard break very long words */
        if (cur) { lines.push(cur); cur = ""; }
        lines.push(w.slice(0, maxChars));
        w = w.slice(maxChars);
      }
      if (!cur) cur = w;
      else if ((cur + " " + w).length <= maxChars) cur += " " + w;
      else { lines.push(cur); cur = w; }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function text(str, x, y, size, color, align) {
    ctx.font = size + 'px "Press Start 2P", monospace';
    ctx.textAlign = align || "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = color || "#ffffff";
    ctx.fillText(str, x, y);
  }

  function drawBox(x, y, w, h) {
    ctx.fillStyle = "#e8e8f4"; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#171733"; ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
    ctx.fillStyle = "#2d2d5e"; ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
  }

  /* ---------------- tiles & sprites ---------------- */
  function drawTile(name, dx, dy) {
    var i = TILE_IDX[name];
    if (i === undefined || !imgs.tileset) return;
    ctx.drawImage(imgs.tileset, (i % 8) * 16, ((i / 8) | 0) * 16, 16, 16, dx, dy, 16, 16);
  }

  function drawCharSprite(spriteName, dir, frame, dx, dy, scale) {
    var img = imgs.sprites[spriteName];
    if (!img) return;
    var base = DIR_BASE[dir] || 0;
    var f = base + (frame ? 1 : 0);
    scale = scale || 1;
    ctx.drawImage(img, f * 16, 0, 16, 24, dx, dy, 16 * scale, 24 * scale);
  }

  /* ---------------- init ---------------- */
  function initNpcState() {
    G.npcState = {};
    for (var mid in MAPS) {
      G.npcState[mid] = {};
      var list = MAPS[mid].npcs || [];
      for (var i = 0; i < list.length; i++) {
        var n = list[i];
        G.npcState[mid][n.id] = {
          sprite: n.sprite, x: n.x, y: n.y, dir: n.dir || "down",
          visible: true, walk: null, phase: Math.random() * 6.28
        };
      }
    }
  }

  function boot() {
    initNpcState();
    var sp = MAPS.home.spawn;
    G.player = {
      tx: sp.x, ty: sp.y, dir: sp.dir,
      moving: false, fromX: sp.x, fromY: sp.y, prog: 0, steps: 0
    };
    G.mode = "title";
    fit();
    requestAnimationFrame(frame);
  }

  /* ---------------- music ---------------- */
  function mapMusic() {
    var f = G.flags;
    if (G.map === "home") return "home";
    if (G.map === "viewpoint") return f.candles ? "birthday" : "cozy";
    return f.invited ? "eve" : "cozy";
  }

  function setMusic(name) {
    if (AudioSys.current !== name) AudioSys.play(name);
  }

  /* ---------------- toast ---------------- */
  function showToast(t) { G.toast = { text: t, t: 0 }; }

  function interactionSparkle(tx, ty) {
    for (var i = 0; i < 5; i++) {
      G.sparkles.push({ x: tx * 16 + 8 + (i - 2) * 3, y: ty * 16 + 6 + (i % 2) * 4, t: 0.42 + i * 0.05 });
    }
  }

  /* ---------------- movement ---------------- */
  function tryMove(dir) {
    var p = G.player;
    p.dir = dir;
    G.lastDir = dir;
    var d = DIRV[dir];
    var nx = p.tx + d[0], ny = p.ty + d[1];
    if (blocked(nx, ny)) {
      var now = performance.now();
      if (now - G.bumpAt > 350) { G.bumpAt = now; AudioSys.sfx("bump"); }
      return;
    }
    p.moving = true;
    p.fromX = p.tx; p.fromY = p.ty;
    p.tx = nx; p.ty = ny;
    p.prog = 0;
    p.steps++;
  }

  function stepDur() {
    var run = keys.run ? STEP_RUN : STEP_WALK;
    return run;
  }

  function onStepComplete() {
    var p = G.player;
    var w = warpAt(p.tx, p.ty);
    if (w && !gateBlocks(w)) {
      startWarp(w);
      return;
    }
    /* map triggers */
    var m = mapDef();
    for (var i = 0; i < m.triggers.length; i++) {
      var t = m.triggers[i];
      if (t.fired) continue;
      var hit = false;
      if (t.zone) {
        var z = t.zone;
        hit = p.tx >= z.x0 && p.tx <= z.x1 && p.ty >= z.y0 && p.ty <= z.y1;
      } else if (t.tile) {
        hit = t.tile.x === p.tx && t.tile.y === p.ty;
      }
      if (hit) {
        t.fired = true;
        if (t.id === "finale") { G.toast = null; runScript(STORY.finale.slice()); }
        else if (t.script) runScript(t.script());
        return;
      }
    }
  }

  function startWarp(w) {
    G.mode = "warp";
    startFade(0, 1, 220, function () {
      G.map = w.to;
      var p = G.player;
      p.tx = w.tx; p.ty = w.ty;
      p.fromX = w.tx; p.fromY = w.ty;
      p.dir = w.dir || "down";
      p.moving = false; p.prog = 0;
      G.lastDir = p.dir;
      setMusic(mapMusic());
      AudioSys.sfx("door");
      startFade(1, 0, 220, function () { G.mode = "play"; });
    });
  }

  /* ---------------- fade ---------------- */
  function startFade(from, to, dur, cb) {
    G.fade = { from: from, to: to, dur: Math.max(1, dur), t: 0, a: from, cb: cb };
  }

  function updateFade(dt) {
    var f = G.fade;
    if (!f) return;
    f.t += dt * 1000;
    var k = clamp(f.t / f.dur, 0, 1);
    f.a = f.from + (f.to - f.from) * k;
    if (k >= 1) {
      G.fade = null;
      G.fadeA = f.to;
      var cb = f.cb;
      if (cb) cb();
    } else {
      G.fadeA = f.a;
    }
  }

  /* ---------------- script VM ---------------- */
  function runScript(steps) {
    G.queue = steps.slice();
    G.mode = "script";
    G.say = null;
    G.choice = null;
    G.waiting = false;
    advance();
  }

  function advance() {
    while (G.queue.length) {
      var st = G.queue.shift();
      if (execStep(st)) return; /* yielded */
    }
    /* queue drained */
    G.mode = "play";
    G.say = null;
    G.choice = null;
    G.waiting = false;
    G.waitKind = null;
    checkFlagTriggers();
  }

  function execStep(st) {
    if (st.say !== undefined) {
      G.say = { text: String(st.say), who: st.who || "", col: st.col || "#fff", shown: 0 };
      G.waiting = true; G.waitKind = "say";
      return true;
    }
    if (st.choice) {
      G.choice = { opts: st.choice.opts, branches: st.choice.branches, sel: 0 };
      if (G.say) G.say.shown = G.say.text.length;
      G.waiting = true; G.waitKind = "choice";
      return true;
    }
    if (st.wait) {
      G.waitUntil = performance.now() + st.wait;
      G.waiting = true; G.waitKind = "wait";
      return true;
    }
    if (st.fade) {
      startFade(st.fade.from, st.fade.to, st.fade.dur, function () {
        G.waiting = false; advance();
      });
      G.waiting = true; G.waitKind = "fade";
      return true;
    }
    if (st.walk) {
      if (startWalk(st.walk)) { G.waiting = true; G.waitKind = "walk"; return true; }
      return false;
    }
    if (st.quiz) { startQuiz(st.quiz); G.waiting = true; G.waitKind = "quiz"; return true; }
    if (st.letter) { showLetter(); G.waiting = true; G.waitKind = "letter"; return true; }
    if (st.memory) { showMemory(); G.waiting = true; G.waitKind = "memory"; return true; }
    if (st.credits) { startCredits(); G.waiting = true; G.waitKind = "credits"; return true; }

    /* synchronous steps */
    if (st.flag) { G.flags[st.flag] = true; return false; }
    if (st.sfx) { AudioSys.sfx(st.sfx); return false; }
    if (st.music) { setMusic(st.music); return false; }
    if (st.toast) { showToast(st.toast); return false; }
    if (st.bg) { G.blackBG = (st.bg === "black"); return false; }
    if (st.fn) { st.fn(); return false; }
    if (st.confetti) { startConfetti(); return false; }
    if (st.spawn) {
      var s = st.spawn;
      G.npcState[G.map][s.id] = {
        sprite: s.sprite, x: s.x, y: s.y, dir: s.dir || "down",
        visible: true, walk: null, phase: 0
      };
      return false;
    }
    if (st.hide) {
      var n = getNpc(st.hide);
      if (n) n.visible = false;
      return false;
    }
    return false;
  }

  function advanceDialogue() {
    if (G.choice) {
      var br = G.choice.branches[G.choice.sel] || [];
      for (var i = br.length - 1; i >= 0; i--) G.queue.unshift(br[i]);
      G.choice = null;
      G.waiting = false;
      G.waitKind = null;
      AudioSys.sfx("confirm");
      advance();
      return;
    }
    if (G.waitKind === "say" && G.say) {
      if (G.say.shown < G.say.text.length) {
        G.say.shown = G.say.text.length; /* instant complete */
      } else {
        G.waiting = false;
        G.waitKind = null;
        AudioSys.sfx("blip");
        advance();
      }
    }
    /* waits/fades/walks ignore extra presses */
  }

  /* ---------------- NPC walking ---------------- */
  function startWalk(w) {
    var n = getNpc(w.id);
    if (!n || !w.path || !w.path.length) return false;
    n.walk = {
      path: w.path.slice(), i: 0, prog: 0,
      fromX: n.x, fromY: n.y, speed: w.speed || 3.2
    };
    setDirToward(n, w.path[0]);
    G.activeWalk = n;
    return true;
  }

  function setDirToward(n, tile) {
    var dx = tile[0] - n.x, dy = tile[1] - n.y;
    if (Math.abs(dx) > Math.abs(dy)) n.dir = dx > 0 ? "right" : "left";
    else if (dy !== 0) n.dir = dy > 0 ? "down" : "up";
  }

  function updateWalk(dt) {
    var n = G.activeWalk;
    if (!n || !n.walk) return;
    var wk = n.walk;
    var tgt = wk.path[wk.i];
    wk.prog += dt * wk.speed;
    if (wk.prog >= 1) {
      wk.fromX = tgt[0]; wk.fromY = tgt[1];
      n.x = tgt[0]; n.y = tgt[1];
      wk.i++; wk.prog = 0;
      if (wk.i >= wk.path.length) {
        n.walk = null;
        G.activeWalk = null;
        G.waiting = false;
        advance();
        return;
      }
      setDirToward(n, wk.path[wk.i]);
    }
  }

  function npcDrawPos(n) {
    if (n.walk) {
      var wk = n.walk, tgt = wk.path[wk.i];
      return {
        x: lerp(wk.fromX, tgt[0], wk.prog) * 16,
        y: lerp(wk.fromY, tgt[1], wk.prog) * 16,
        moving: true, frame: wk.i & 1
      };
    }
    return { x: n.x * 16, y: n.y * 16, moving: false, frame: 0 };
  }

  /* ---------------- flag triggers ---------------- */
  function checkFlagTriggers() {
    if (G.mode !== "play") return;
    for (var i = 0; i < STORY.triggers.length; i++) {
      var t = STORY.triggers[i];
      if (G.triggered[t.id]) continue;
      if (t.when()) {
        G.triggered[t.id] = true;
        runScript(t.steps());
        return;
      }
    }
  }

  /* ---------------- interaction ---------------- */
  function interact() {
    var p = G.player;
    var d = DIRV[p.dir];
    var fx = p.tx + d[0], fy = p.ty + d[1];

    var n = npcAt(fx, fy);
    if (n) { talkNpc(n); return; }

    if (isSolid(fx, fy)) {
      /* counter-talk: look beyond the solid tile */
      var n2 = npcAt(fx + d[0], fy + d[1]);
      if (n2) { talkNpc(n2); return; }
      var hs = hotspotAt(fx, fy);
      if (hs) { talkHotspot(hs); return; }
      AudioSys.sfx("cancel");
      return;
    }

    var hs2 = hotspotAt(fx, fy);
    if (hs2) { talkHotspot(hs2); return; }
  }

  function talkNpc(n) {
    var id = nKey(n);
    var fn = id && STORY.scripts[G.map] && STORY.scripts[G.map][id];
    if (fn) { interactionSparkle(n.x, n.y); AudioSys.sfx("confirm"); runScript(fn()); }
    else AudioSys.sfx("cancel");
  }

  /* npc registry key == script key (ids match sprite ids in our maps) */
  function nKey(n) {
    var reg = G.npcState[G.map];
    for (var id in reg) if (reg[id] === n) return id;
    return null;
  }

  function talkHotspot(h) {
    var fn = STORY.scripts[G.map] && STORY.scripts[G.map][h.id];
    if (fn) { interactionSparkle(h.x, h.y); AudioSys.sfx("confirm"); runScript(fn()); }
    else AudioSys.sfx("cancel");
  }

  /* ---------------- quiz ---------------- */
  function startQuiz(name) {
    var def = STORY.quiz[name];
    G.quiz = { def: def, i: 0, sel: 0, score: 0, phase: "q", fb: "", fbOk: true };
    G.mode = "quiz";
    AudioSys.sfx("confirm");
  }

  function quizInput(action) {
    var q = G.quiz;
    if (!q) return;
    var cur = q.def.qs[q.i];
    if (q.phase === "q") {
      var n = cur.opts.length;
      if (action === "up" || action === "left") { q.sel = (q.sel + n - 1) % n; AudioSys.sfx("blip"); }
      else if (action === "down" || action === "right") { q.sel = (q.sel + 1) % n; AudioSys.sfx("blip"); }
      else if (action === "confirm") {
        if (q.sel === cur.a) { q.score++; q.fb = cur.ok; q.fbOk = true; AudioSys.sfx("right"); }
        else { q.fb = cur.no; q.fbOk = false; AudioSys.sfx("wrong"); }
        q.phase = "fb";
      }
    } else if (action === "confirm") {
      q.i++;
      if (q.i >= q.def.qs.length) finishQuiz();
      else { q.phase = "q"; q.sel = 0; AudioSys.sfx("blip"); }
    }
  }

  function finishQuiz() {
    var res = STORY.quizResult(G.quiz.score);
    G.quiz = null;
    G.mode = "script";
    for (var i = res.length - 1; i >= 0; i--) G.queue.unshift(res[i]);
    G.waiting = false;
    G.waitKind = null;
    advance();
  }

  /* ---------------- letter ---------------- */
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function showLetter() {
    var L = STORY.letter;
    var html = '<p class="head">' + esc(L.head) + "</p>";
    for (var i = 0; i < L.body.length; i++) html += "<p>" + esc(L.body[i]) + "</p>";
    html += '<span class="sig">' + esc(L.sig).replace(/\n/g, "<br>") + "</span>";
    document.getElementById("letterBody").innerHTML = html;
    document.getElementById("letter").classList.remove("hidden");
    G.mode = "letter";
  }

  function closeLetter() {
    document.getElementById("letter").classList.add("hidden");
    G.mode = "script";
    G.waiting = false;
    G.waitKind = null;
    advance();
  }

  function showMemory() { G.mode = "memory"; }
  function closeMemory() {
    G.mode = "script";
    G.waiting = false;
    G.waitKind = null;
    advance();
  }

  /* ---------------- credits ---------------- */
  function startCredits() {
    G.mode = "credits";
    G.creditsY = VH + 30;
    G.creditsDone = false;
  }

  function creditsTarget() {
    return 70 - (STORY.credits.length - 1) * 14;
  }

  function creditsInput() {
    if (!G.creditsDone) {
      G.creditsY = creditsTarget();
      G.creditsDone = true;
    } else {
      location.reload();
    }
  }

  /* ---------------- confetti ---------------- */
  var CONF_COLORS = ["#ff5f7e", "#ffd166", "#06d6a0", "#4cc9f0", "#c77dff", "#ffffff"];
  function startConfetti() {
    G.confettiOn = true;
    for (var i = 0; i < 140; i++) spawnConfetti(Math.random() * VH);
  }
  function spawnConfetti(yo) {
    G.confetti.push({
      x: Math.random() * VW,
      y: (yo === undefined ? -4 : yo),
      vx: (Math.random() - 0.5) * 14,
      vy: 16 + Math.random() * 34,
      c: CONF_COLORS[(Math.random() * CONF_COLORS.length) | 0],
      w: 2 + ((Math.random() * 2) | 0),
      ph: Math.random() * 6.28
    });
  }
  function updateConfetti(dt) {
    if (G.confettiOn && G.confetti.length < 150 && Math.random() < dt * 14) spawnConfetti(-4);
    for (var i = G.confetti.length - 1; i >= 0; i--) {
      var p = G.confetti[i];
      p.y += p.vy * dt;
      p.x += (p.vx + Math.sin(p.y / 18 + p.ph) * 8) * dt;
      if (p.x < -6) p.x = VW + 4;
      if (p.x > VW + 6) p.x = -4;
      if (p.y > VH + 6) G.confetti.splice(i, 1);
    }
  }

  /* ---------------- input ---------------- */
  var keys = { up: false, down: false, left: false, right: false, run: false };

  var KEYMAP = {
    ArrowUp: "up", KeyW: "up",
    ArrowDown: "down", KeyS: "down",
    ArrowLeft: "left", KeyA: "left",
    ArrowRight: "right", KeyD: "right",
    KeyZ: "confirm", Enter: "confirm", NumpadEnter: "confirm", Space: "confirm",
    KeyX: "cancel", Escape: "cancel", KeyV: "volume",
    ShiftLeft: "run", ShiftRight: "run"
  };

  window.addEventListener("keydown", function (e) {
    var a = KEYMAP[e.code];
    if (!a) return;
    e.preventDefault();
    if (a === "run") { keys.run = true; return; }
    if (a === "up" || a === "down" || a === "left" || a === "right") {
      if (!keys[a]) onPress(a, true);
      keys[a] = true;
      return;
    }
    if (!e.repeat) onPress(a, false);
  });

  window.addEventListener("keyup", function (e) {
    var a = KEYMAP[e.code];
    if (!a) return;
    if (a === "run") keys.run = false;
    else keys[a] = false;
  });

  function onPress(action) {
    AudioSys.unlock();
    switch (G.mode) {
      case "title":
        if (action === "confirm") startGame();
        break;

      case "play":
        if (G.menu) {
          if (action === "volume") { var mv = AudioSys.cycleVolume(); showToast("VOLUME: " + (mv === 0 ? "OFF" : (mv * 100) + "%")); break; }
          if (action === "confirm" || action === "cancel") { G.menu = false; G.mode = "play"; AudioSys.sfx("cancel"); }
          break;
        }
        if (action === "confirm") interact();
        else if (action === "cancel") { G.menu = true; G.mode = "menu"; AudioSys.sfx("confirm"); }
        break;

      case "menu":
        if (action === "volume") { var v = AudioSys.cycleVolume(); showToast("VOLUME: " + (v === 0 ? "OFF" : (v * 100) + "%")); break; }
        if (action === "confirm" || action === "cancel") { G.menu = false; G.mode = "play"; AudioSys.sfx("cancel"); }
        break;

      case "script":
        if (action === "confirm") advanceDialogue();
        else if (G.choice && (action === "up" || action === "down")) {
          var n = G.choice.opts.length;
          G.choice.sel = (G.choice.sel + (action === "up" ? n - 1 : 1)) % n;
          AudioSys.sfx("blip");
        }
        break;

      case "quiz":
        quizInput(action);
        break;

      case "letter":
        if (action === "confirm" || action === "cancel") { AudioSys.sfx("confirm"); closeLetter(); }
        break;

      case "memory":
        if (action === "confirm" || action === "cancel") { AudioSys.sfx("confirm"); closeMemory(); }
        break;

      case "credits":
        if (action === "confirm") creditsInput();
        break;
    }
  }

  function startGame() {
    AudioSys.unlock();
    AudioSys.preload();
    setMusic("title");
    AudioSys.sfx("confirm");
    runScript(STORY.intro.slice());
  }

  /* ---------------- update ---------------- */
  function update(dt, now) {
    if (G.toast) G.toast.t += dt;
    updateFade(dt);
    updateConfetti(dt);
    for (var si = G.sparkles.length - 1; si >= 0; si--) {
      G.sparkles[si].t -= dt;
      if (G.sparkles[si].t <= 0) G.sparkles.splice(si, 1);
    }

    if (G.mode === "play" && !G.menu && now > G.ambientAt) {
      var place = G.map === "viewpoint" ? "viewpoint" : G.map === "road" ? (G.player.tx < 9 ? "shop" : "road") : null;
      if (place) AudioSys.ambient(place);
      G.ambientAt = now + 5200 + Math.random() * 3800;
    }

    if (G.mode === "play" && !G.menu) {
      /* player movement */
      var p = G.player;
      if (p.moving) {
        p.prog += dt / stepDur();
        if (p.prog >= 1) {
          p.prog = 1;
          p.moving = false;
          onStepComplete();
        }
      }
      if (!p.moving && G.mode === "play") {
        var dir = null;
        if (keys[G.lastDir]) dir = G.lastDir;
        else if (keys.up) dir = "up";
        else if (keys.down) dir = "down";
        else if (keys.left) dir = "left";
        else if (keys.right) dir = "right";
        if (dir) tryMove(dir);
      }
    } else if (G.mode === "script") {
      /* typewriter */
      if (G.waitKind === "say" && G.say && G.say.shown < G.say.text.length) {
        G.say.shown = Math.min(G.say.text.length, G.say.shown + dt * TYPE_SPEED);
      }
      /* timed wait */
      if (G.waitKind === "wait" && now >= G.waitUntil) {
        G.waitUntil = 0;
        G.waiting = false;
        G.waitKind = null;
        advance();
      }
      if (G.waitKind === "walk") updateWalk(dt);
    } else if (G.mode === "credits") {
      if (!G.creditsDone) {
        G.creditsY -= 30 * dt;
        if (G.creditsY <= creditsTarget()) { G.creditsY = creditsTarget(); G.creditsDone = true; }
      }
    }
  }

  /* ---------------- render: world ---------------- */
  function camPos() {
    var p = G.player;
    var px, py;
    if (p.moving) {
      px = lerp(p.fromX, p.tx, p.prog) * 16;
      py = lerp(p.fromY, p.ty, p.prog) * 16;
    } else {
      px = p.tx * 16;
      py = p.ty * 16;
    }
    var m = mapDef();
    var camX = Math.round(clamp(px + 8 - VW / 2, 0, Math.max(0, m.w * 16 - VW)));
    var camY = Math.round(clamp(py + 8 - VH / 2, 0, Math.max(0, m.h * 16 - VH)));
    return { x: camX, y: camY, px: px, py: py };
  }

  function renderWorld(now) {
    if (G.blackBG) {
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, VW, VH);
      return;
    }
    var m = mapDef();
    var c = camPos();

    /* tiles */
    var x0 = Math.floor(c.x / 16), x1 = Math.min(m.w - 1, Math.floor((c.x + VW) / 16));
    var y0 = Math.floor(c.y / 16), y1 = Math.min(m.h - 1, Math.floor((c.y + VH) / 16));
    for (var ty = y0; ty <= y1; ty++) {
      var row = m.tiles[ty];
      for (var tx = x0; tx <= x1; tx++) {
        var name = C2T[row.charAt(tx)];
        if (name) drawTile(name, tx * 16 - c.x, ty * 16 - c.y);
      }
    }

    /* entities sorted by feet-y */
    var ents = [];
    var reg = G.npcState[G.map] || {};
    for (var id in reg) {
      var n = reg[id];
      if (!n || !n.visible) continue;
      var dp = npcDrawPos(n);
      ents.push({ y: dp.y, npc: n, dp: dp });
    }
    ents.push({ y: c.py, player: true });
    ents.sort(function (a, b) { return a.y - b.y; });

    for (var i = 0; i < ents.length; i++) {
      var e = ents[i];
      if (e.player) {
        var p = G.player;
        var frame = p.moving ? (p.steps & 1) : 0;
        drawCharSprite("roshika", p.dir, frame, Math.round(c.px - c.x), Math.round(c.py - c.y - 8), 1);
      } else {
        var nn = e.npc, d2 = e.dp;
        var fr = d2.frame;
        if (!d2.moving) {
          /* subtle idle flicker */
          fr = (Math.sin(now / 420 + nn.phase) > 0.82) ? 1 : 0;
        }
        drawCharSprite(nn.sprite, nn.dir, fr, Math.round(d2.x - c.x), Math.round(d2.y - c.y - 8), 1);
      }
    }

    renderWorldPolish(c, now);

    /* evening tint */
    if (G.flags.invited && G.map !== "home") {
      ctx.fillStyle = "rgba(24,18,66,0.30)";
      ctx.fillRect(0, 0, VW, VH);
    }
    if (G.map === "viewpoint" && G.flags.invited) renderViewpointMist(now);
  }

  function renderWorldPolish(c, now) {
    /* Small gold markers keep the active route readable without extra UI. */
    var target = null, f = G.flags;
    if (G.map === "street" && !f.choying) target = { x: 13, y: 5 };
    else if (G.map === "street" && !f.thapa) target = { x: 9, y: 10 };
    else if (G.map === "road" && !f.sarika) target = { x: 3, y: 7 };
    else if (G.map === "road" && !f.joe) target = { x: 14, y: 11 };
    if (target && Math.floor(now / 360) % 2 === 0) {
      text("!", target.x * 16 + 6 - c.x, target.y * 16 - 8 - c.y, 6, "#ffe49a");
    }
    for (var i = 0; i < G.sparkles.length; i++) {
      var s = G.sparkles[i], a = clamp(s.t / 0.65, 0, 1);
      ctx.globalAlpha = a;
      ctx.fillStyle = "#fff1a8";
      ctx.fillRect(Math.round(s.x - c.x), Math.round(s.y - c.y - (1 - a) * 7), 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  /* A little evening mist makes the viewpoint feel lived-in without obscuring play. */
  function renderViewpointMist(now) {
    var drift = (now / 65) % (VW + 72);
    ctx.save();
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = "#e6eaff";
    for (var i = 0; i < 3; i++) {
      var x = ((drift + i * 88) % (VW + 72)) - 36;
      var y = 16 + i * 31;
      ctx.fillRect(Math.round(x), y, 46, 2);
      ctx.fillRect(Math.round(x + 8), y + 2, 30, 1);
    }
    ctx.restore();
  }

  /* ---------------- render: HUD ---------------- */
  function renderHUD() {
    /* compact objective chip — bottom-left, only during free play */
    if (G.mode !== "play" || G.menu || G.say || G.choice || G.blackBG) return;
    var obj = STORY.objective();
    /* Keep the task card out of the room's desk and doorway. */
    /* A wider card keeps full destination names visible instead of
       truncating the last line (for example, Asmita). */
    var lines = wrapText(obj, 21);
    if (lines.length > 3) lines = lines.slice(0, 3);
    var maxLen = 0;
    for (var i = 0; i < lines.length; i++) maxLen = Math.max(maxLen, lines[i].length);
    var w = Math.min(152, (maxLen + 2) * 6 + 14), h = lines.length * 9 + 8;
    var x = 4, y = 4;
    drawBox(x, y, w, h);
    for (var j = 0; j < lines.length; j++) {
      text((j === 0 ? "\u25b8 " : "  ") + lines[j], x + 7, y + 6 + j * 9, 6, j === 0 ? "#ffe9a8" : "#c9c9e8");
    }
  }

  function renderToast() {
    if (!G.toast) return;
    var t = G.toast;
    if (t.t > 3.6) { G.toast = null; return; }
    if (G.mode === "title" || G.mode === "credits" || G.mode === "letter" ||
        G.mode === "quiz" || G.mode === "menu") return;
    var a = t.t > 3 ? (3.6 - t.t) / 0.6 : 1;
    var lines = wrapText(t.text, 21);
    if (lines.length > 3) lines = lines.slice(0, 3);
    var maxLen = 0;
    for (var i = 0; i < lines.length; i++) maxLen = Math.max(maxLen, lines[i].length);
    var w = Math.min(156, maxLen * 6 + 18), h = lines.length * 10 + 12;
    var x = Math.max(2, Math.round((VW - w) / 2)), y = 38;
    ctx.globalAlpha = a;
    drawBox(x, y, w, h);
    for (var j = 0; j < lines.length; j++) {
      text(lines[j], Math.round(x + w / 2), y + 8 + j * 10, 6, "#fff9d6", "center");
    }
    ctx.globalAlpha = 1;
  }

  /* ---------------- render: dialogue / choice ---------------- */
  function renderDialogue() {
    var s = G.say;
    if (!s) return;
    var boxY = 102, boxH = 54;
    drawBox(4, boxY, 232, boxH);

    /* name plate */
    if (s.who) {
      var pw = s.who.length * 8 + 14;
      drawBox(8, boxY - 10, pw, 16);
      text(s.who, 15, boxY - 6, 8, s.col || "#fff");
    }

    var shown = s.text.slice(0, Math.floor(s.shown));
    var lines = wrapText(shown, 27);
    if (lines.length > 4) lines = lines.slice(0, 4);
    for (var i = 0; i < lines.length; i++) {
      text(lines[i], 12, boxY + 8 + i * 11, 8, "#f4f4ff");
    }
    /* advance arrow */
    if (s.shown >= s.text.length && Math.floor(performance.now() / 400) % 2 === 0 && !G.choice) {
      text("\u25bc", 224, boxY + boxH - 12, 8, "#ffe9a8");
    }
  }

  function renderChoice() {
    var ch = G.choice;
    if (!ch) return;
    var n = ch.opts.length;
    var h = n * 12 + 14;
    var y = 102 - h - 2;
    drawBox(4, y, 232, h);
    for (var i = 0; i < n; i++) {
      var sel = i === ch.sel;
      text(sel ? "\u25b6" : " ", 12, y + 8 + i * 12, 6, "#ffe9a8");
      text(ch.opts[i], 26, y + 8 + i * 12, 6, sel ? "#ffffff" : "#9c9cc8");
    }
  }

  /* ---------------- render: quiz ---------------- */
  function renderQuiz() {
    var q = G.quiz;
    if (!q) return;
    var cur = q.def.qs[q.i];

    /* options (top) */
    if (q.phase === "q") {
      var oh = cur.opts.length * 12 + 14;
      drawBox(4, 4, 232, oh);
      for (var i = 0; i < cur.opts.length; i++) {
        var sel = i === q.sel;
        text(sel ? "\u25b6" : " ", 12, 12 + i * 12, 6, "#ffe9a8");
        text(cur.opts[i], 26, 12 + i * 12, 6, sel ? "#ffffff" : "#9c9cc8");
      }
    }

    /* question (bottom) */
    drawBox(4, 96, 232, 60);
    text(q.def.title, 12, 102, 6, "#7ec8ff");
    if (q.phase === "q") {
      var lines = wrapText(cur.q, 36);
      if (lines.length > 3) lines = lines.slice(0, 3);
      for (var j = 0; j < lines.length; j++) {
        text(lines[j], 12, 116 + j * 11, 6, "#f4f4ff");
      }
      text((q.i + 1) + "/" + q.def.qs.length + "  \u25b8 Z to answer", 12, 144, 6, "#8f8fbf");
    } else {
      var fl = wrapText(q.fb, 36);
      if (fl.length > 3) fl = fl.slice(0, 3);
      for (var k = 0; k < fl.length; k++) {
        text(fl[k], 12, 116 + k * 11, 6, q.fbOk ? "#8ef0a8" : "#ff9a9a");
      }
      text("\u25b8 Z to continue", 12, 144, 6, "#8f8fbf");
    }
  }

  /* ---------------- render: menu ---------------- */
  function renderMenu() {
    ctx.fillStyle = "rgba(4,4,12,0.66)";
    ctx.fillRect(0, 0, VW, VH);
    drawBox(12, 8, 216, 144);

    text("TASK LIST", 120, 16, 8, "#ffe9a8", "center");
    var f = G.flags;
    var tasks = [
      ["Guitar clue found", f.woke],
      ["Choying's clue", f.choying],
      ["Thapa's clue", f.thapa],
      ["Sarika's clue", f.sarika],
      ["Postcard read", f.bench],
      ["Joe's direction", f.joe],
      ["Asmita's envelope", f.asmita],
      ["Viewpoint invite", f.invited],
      ["Viewpoint reached", f.finaleStarted],
      ["Candles blown", f.candles]
    ];
    for (var i = 0; i < tasks.length; i++) {
      var done = tasks[i][1];
      text(done ? "\u2713" : "\u25cb", 22, 28 + i * 9, 6, done ? "#8ef0a8" : "#8f8fbf");
      text(tasks[i][0], 36, 28 + i * 9, 6, done ? "#e8e8f4" : "#8f8fbf");
    }
    text("ARROWS/WASD: move \u00b7 Z: talk", 22, 126, 6, "#9c9cc8");
    text("SHIFT: run \u00b7 V: volume \u00b7 X: close", 22, 137, 6, "#9c9cc8");
    text("VOL " + (AudioSys.volume === 0 ? "OFF" : (AudioSys.volume * 100) + "%"), 206, 16, 6, "#8ef0a8", "right");
  }

  /* ---------------- render: title ---------------- */
  function renderTitle(now) {
    ctx.fillStyle = "#05050e";
    ctx.fillRect(0, 0, VW, VH);

    /* stars */
    for (var i = 0; i < 40; i++) {
      var sx = (i * 97) % VW, sy = (i * 53) % VH;
      var tw = (Math.sin(now / 500 + i) + 1) / 2;
      ctx.fillStyle = "rgba(255,255,255," + (0.15 + tw * 0.5) + ")";
      ctx.fillRect(sx, sy, 1, 1);
    }

    text("ROSHIKA", 122, 22, 24, "#4a2340", "center");
    text("ROSHIKA", 120, 20, 24, "#ffd27a", "center");
    text("THE BIRTHDAY QUEST", 120, 52, 8, "#f4f4ff", "center");

    drawCharSprite("roshika", "down", (Math.floor(now / 500) % 2), 76, 74, 2);
    drawCharSprite("nik", "down", (Math.floor(now / 500 + 1) % 2), 132, 74, 2);

    text("A GIFT FROM NIK", 120, 128, 6, "#7ec8ff", "center");
    if (Math.floor(now / 550) % 2 === 0) {
      text("PRESS ENTER TO START", 120, 138, 8, "#ffe9a8", "center");
    }
    text("BEST WITH SOUND \u00b7 LAPTOP RECOMMENDED", 120, 150, 6, "#8f8fbf", "center");
  }

  function renderMemory(now) {
    ctx.fillStyle = "#171426"; ctx.fillRect(0, 0, VW, VH);
    for (var i = 0; i < 20; i++) { ctx.fillStyle = i % 3 ? "#493d65" : "#6d5c87"; ctx.fillRect((i * 29) % VW, (i * 47) % VH, 1, 1); }
    ctx.fillStyle = "#f7f0de"; ctx.fillRect(31, 14, 178, 130);
    ctx.fillStyle = "#d8c8a4"; ctx.fillRect(35, 18, 170, 92);
    ctx.fillStyle = "#718eb0"; ctx.fillRect(39, 22, 162, 84);
    ctx.fillStyle = "#506d75"; ctx.fillRect(39, 75, 162, 31);
    ctx.fillStyle = "#314852"; ctx.fillRect(48, 66, 36, 40); ctx.fillRect(89, 54, 40, 52); ctx.fillRect(145, 63, 48, 43);
    ctx.fillStyle = "#ffe49a"; for (var j = 0; j < 9; j++) ctx.fillRect(48 + j * 17, 70 + ((j * 11) % 17), 2, 2);
    drawCharSprite("roshika", "down", Math.floor(now / 480) % 2, 89, 68, 1);
    drawCharSprite("nik", "down", Math.floor(now / 480 + 1) % 2, 132, 68, 1);
    text("GANGTOK", 120, 116, 8, "#51394d", "center");
    text("30 NOVEMBER 2026", 120, 127, 6, "#6d5b51", "center");
    text("FIRST YEAR TOGETHER", 120, 139, 6, "#6d5b51", "center");
    if (Math.floor(now / 550) % 2 === 0) text("PRESS ENTER", 120, 151, 6, "#ffe49a", "center");
  }

  /* ---------------- render: credits ---------------- */
  function renderCredits(now) {
    ctx.fillStyle = "#05050e";
    ctx.fillRect(0, 0, VW, VH);

    var lines = STORY.credits;
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i];
      if (ln.indexOf("press ENTER") >= 0) continue;
      var y = G.creditsY + i * 14;
      if (y < -12 || y > VH + 4) continue;
      var big = /ROSHIKA:|HAPPY BIRTHDAY/.test(ln);
      var head = /^(CAST|SPECIAL THANKS)$/.test(ln);
      text(ln, 120, Math.round(y), big ? 8 : 6,
        big ? "#ffd27a" : head ? "#7ec8ff" : ln === "" ? "#fff" : "#d8d8ee",
        "center");
    }

    drawCharSprite("roshika", "down", (Math.floor(now / 460) % 2), 16, 116, 1);
    drawCharSprite("nik", "down", (Math.floor(now / 460 + 1) % 2), 208, 116, 1);

    if (G.creditsDone) {
      if (Math.floor(now / 550) % 2 === 0) {
        text("press ENTER to play again", 120, 146, 6, "#ffe9a8", "center");
      }
    }
  }

  /* ---------------- render: confetti / fade ---------------- */
  function renderConfetti() {
    for (var i = 0; i < G.confetti.length; i++) {
      var p = G.confetti[i];
      ctx.fillStyle = p.c;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.w, p.w + 1);
    }
  }

  function renderFade() {
    if (G.fadeA > 0.001) {
      ctx.fillStyle = "rgba(0,0,0," + clamp(G.fadeA, 0, 1) + ")";
      ctx.fillRect(0, 0, VW, VH);
    }
  }

  /* ---------------- main render ---------------- */
  function render(now) {
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, VW, VH);

    if (G.mode === "title") { renderTitle(now); return; }
    if (G.mode === "memory") { renderMemory(now); return; }
    if (G.mode === "credits") { renderCredits(now); renderConfetti(); renderFade(); return; }

    renderWorld(now);
    renderHUD();

    if (G.mode === "menu") renderMenu();
    if (G.mode === "script") {
      if (G.say) renderDialogue();
      if (G.choice) renderChoice();
    }
    if (G.mode === "quiz") renderQuiz();

    renderToast();
    renderConfetti();
    renderFade();
  }

  /* ---------------- main loop ---------------- */
  var lastTs = 0;
  function frame(ts) {
    var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0;
    lastTs = ts;
    update(dt, ts);
    render(ts);
    requestAnimationFrame(frame);
  }

  /* ---------------- fit ---------------- */
  function fit() {
    var s = Math.max(1, Math.floor(Math.min(window.innerWidth / VW, window.innerHeight / VH)));
    canvas.style.width = (VW * s) + "px";
    canvas.style.height = (VH * s) + "px";
  }
  window.addEventListener("resize", fit);

  /* ---------------- load assets & boot ---------------- */
  var pending = 1 + SPRITE_NAMES.length;
  function oneDone() { pending--; if (pending <= 0) boot(); }

  loadImage("assets/tiles/tileset.png").then(function (im) { imgs.tileset = im; oneDone(); });
  SPRITE_NAMES.forEach(function (nm) {
    loadImage("assets/sprites/" + nm + ".png").then(function (im) {
      imgs.sprites[nm] = im;
      oneDone();
    });
  });
})();
