/* ============================================================
   audio.js — chiptune engine + drop-in music file support
   ------------------------------------------------------------
   To use your own songs, drop files in /music :
     music/cozy.mp3      -> replaces the exploration theme
     music/birthday.mp3  -> replaces the happy birthday song
   (mp3 / ogg / wav / m4a all work; first format found wins)
   If a file is missing the built-in chiptune plays instead.
   ============================================================ */
(function () {
  "use strict";

  var NOTE_RE = /^([A-G])([#b]?)(-?\d)$/;
  var SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  function freq(name) {
    var m = NOTE_RE.exec(name);
    if (!m) return 0;
    var s = SEMI[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
    var midi = (parseInt(m[3], 10) + 1) * 12 + s;
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  /* ---------- track definitions ---------- */
  // pattern tokens: NOTE/DUR  (dur in beats),  R/D = rest
  var TRACKS = {
    title: {
      bpm: 132, loop: true,
      voices: [
        { wave: "square", gain: 0.16, pat:
          "E5/1 G5/1 A5/1 B5/1 C6/1 B5/1 A5/1 G5/1 " +
          "F#5/1 A5/1 B5/1 C6/1 D6/1 C6/1 B5/1 A5/1 " +
          "G5/1 B5/1 C6/1 D6/1 E6/2 D6/1 C6/1 " +
          "B5/1 A5/1 G5/1 F#5/1 E5/2 R/1" },
        { wave: "triangle", gain: 0.20, pat:
          "E3/2 B3/2 E3/2 B3/2 A3/2 E3/2 A3/2 E3/2 " +
          "C3/2 G3/2 C3/2 G3/2 G3/2 D3/2 G3/2 D3/2 " +
          "C3/2 G3/2 C3/2 G3/2 A3/2 E3/2 A3/2 E3/2 " +
          "E3/2 B3/2 E3/2 B3/2 E3/2 B3/2 E3/2 B3/2" }
      ]
    },

    cozy: {
      bpm: 96, loop: true,
      voices: [
        { wave: "square", gain: 0.13, pat:
          "E4/1 G4/1 A4/1 G4/1 E4/1 D4/1 C4/2 R/2 " +
          "D4/1 E4/1 G4/1 A4/1 G4/2 E4/2 D4/1 R/1 " +
          "C4/1 D4/1 E4/1 G4/1 A4/1 G4/1 E4/2 D4/2 " +
          "E4/1 D4/1 C4/1 D4/1 E4/2 D4/2 C4/2 R/2 " +
          "E4/1 G4/1 A4/1 C5/1 B4/1 A4/1 G4/2 E4/2 " +
          "D4/1 E4/1 G4/1 A4/1 G4/1 E4/1 D4/2 R/2 " +
          "C4/1 D4/1 E4/1 G4/1 A4/1 B4/1 C5/2 A4/2 " +
          "G4/1 E4/1 D4/1 E4/1 C4/2 R/2 R/1" },
        { wave: "triangle", gain: 0.22, pat:
          "C3/2 G3/2 E3/2 G3/2 C3/2 G3/2 E3/2 G3/2 " +
          "A2/2 E3/2 C3/2 E3/2 A2/2 E3/2 C3/2 E3/2 " +
          "F2/2 C3/2 A3/2 C3/2 F2/2 C3/2 A3/2 C3/2 " +
          "G2/2 D3/2 B3/2 D3/2 G2/2 D3/2 B3/2 D3/2 " +
          "C3/2 G3/2 E3/2 G3/2 C3/2 G3/2 E3/2 G3/2 " +
          "A2/2 E3/2 C3/2 E3/2 A2/2 E3/2 C3/2 E3/2 " +
          "F2/2 C3/2 A3/2 C3/2 G2/2 D3/2 B3/2 D3/2 " +
          "C3/2 G3/2 E3/2 G3/2 C3/2 G3/2 E3/2 G3/2" },
        { wave: "sine", gain: 0.07, pat:
          "G5/1 R/1 E5/1 R/1 A5/1 R/1 G5/1 R/1 " +
          "E5/1 R/1 D5/1 R/1 C5/1 R/1 D5/1 R/1 " +
          "E5/1 R/1 G5/1 R/1 A5/1 R/1 G5/1 R/1 " +
          "E5/1 R/1 D5/1 R/1 C5/1 R/1 R/1 R/1 " +
          "G5/1 R/1 A5/1 R/1 C6/1 R/1 B5/1 R/1 " +
          "A5/1 R/1 G5/1 R/1 E5/1 R/1 D5/1 R/1 " +
          "E5/1 R/1 G5/1 R/1 A5/1 R/1 B5/1 R/1 " +
          "C6/1 R/1 G5/1 R/1 E5/1 R/1 R/1 R/1" }
      ]
    },

    home: {
      bpm: 84, loop: true,
      voices: [
        { wave: "triangle", gain: 0.18, pat:
          "C4/1 E4/1 G4/1 E4/1 A3/1 C4/1 E4/1 C4/1 " +
          "F3/1 A3/1 C4/1 A3/1 G3/1 B3/1 D4/1 B3/1 " +
          "C4/1 E4/1 G4/1 E4/1 A3/1 C4/1 E4/1 C4/1 " +
          "F3/1 G3/1 A3/1 B3/1 C4/2 R/2 R/1" },
        { wave: "sine", gain: 0.09, pat:
          "G4/2 R/1 E4/2 R/1 C4/2 R/1 E4/2 R/1 " +
          "A4/2 R/1 E4/2 R/1 C4/2 R/1 R/1 R/1 " +
          "F4/2 R/1 C4/2 R/1 A4/2 R/1 C4/2 R/1 " +
          "G4/2 R/1 D4/2 R/1 B3/2 R/1 D4/2 R/1" }
      ]
    },

    eve: {
      bpm: 88, loop: true,
      voices: [
        { wave: "square", gain: 0.12, pat:
          "A4/1 C5/1 E5/1 D5/1 C5/1 B4/1 A4/2 R/2 " +
          "G4/1 B4/1 D5/1 C5/1 B4/1 A4/1 G4/2 R/2 " +
          "F4/1 A4/1 C5/1 B4/1 A4/1 G4/1 F4/2 E4/2 " +
          "E4/1 F4/1 G4/1 A4/1 B4/2 C5/2 B4/1 R/1 " +
          "A4/1 C5/1 E5/1 D5/1 C5/1 B4/1 A4/2 R/2 " +
          "G4/1 B4/1 D5/1 E5/1 D5/1 C5/1 B4/2 R/2 " +
          "A4/1 B4/1 C5/1 D5/1 E5/1 D5/1 C5/2 B4/2 " +
          "A4/1 G4/1 F4/1 E4/1 A4/2 R/2 R/1" },
        { wave: "triangle", gain: 0.20, pat:
          "A2/2 E3/2 A3/2 E3/2 A2/2 E3/2 A3/2 E3/2 " +
          "G2/2 D3/2 G3/2 D3/2 G2/2 D3/2 G3/2 D3/2 " +
          "F2/2 C3/2 F3/2 C3/2 F2/2 C3/2 F3/2 C3/2 " +
          "E2/2 B2/2 E3/2 B2/2 E2/2 B2/2 E3/2 B2/2 " +
          "A2/2 E3/2 A3/2 E3/2 A2/2 E3/2 A3/2 E3/2 " +
          "G2/2 D3/2 G3/2 D3/2 G2/2 D3/2 G3/2 D3/2 " +
          "F2/2 C3/2 F3/2 C3/2 G2/2 D3/2 G3/2 D3/2 " +
          "A2/2 E3/2 A3/2 E3/2 A2/2 E3/2 A3/2 E3/2" }
      ]
    },

    // Happy Birthday (public domain melody) — chiptune fallback
    birthday: {
      bpm: 104, loop: true,
      voices: [
        { wave: "square", gain: 0.16, pat:
          "G4/0.5 G4/0.5 A4/1 G4/1 C5/1 B4/2 " +
          "G4/0.5 G4/0.5 A4/1 G4/1 D5/1 C5/2 " +
          "G4/0.5 G4/0.5 G5/1 E5/1 C5/1 B4/1 A4/1 " +
          "F5/0.5 F5/0.5 E5/1 C5/1 D5/1 C5/2" },
        { wave: "triangle", gain: 0.22, pat:
          "C3/1.5 G3/1 E3/1 G3/1 C3/1.5 G3/1 E3/1 G3/1 " +
          "C3/1.5 G3/1 E3/1 G3/1 C3/1.5 G3/1 E3/1 G3/1 " +
          "C3/1.5 G3/1 E3/1 G3/1 C3/1.5 G3/1 E3/1 G3/1 " +
          "F2/1.5 C3/1 A3/1 C3/1 C3/1.5 G3/1 E3/1 G3/1" },
        { wave: "sine", gain: 0.07, pat:
          "E5/1 R/1 C5/1 R/1 G5/1 R/1 E5/1 R/1 " +
          "E5/1 R/1 C5/1 R/1 A5/1 R/1 G5/1 R/1 " +
          "E5/1 R/1 C5/1 R/1 B5/1 R/1 G5/1 R/1 " +
          "A5/1 R/1 G5/1 R/1 F5/1 R/1 E5/1 R/1" }
      ]
    }
  };

  /* ---------- external file manifest (drop-in songs) ---------- */
  var EXT_CANDIDATES = {
    cozy:     ["music/cozy.mp3", "music/cozy.ogg", "music/cozy.m4a", "music/cozy.wav", "music/pokemon-emerald-theme.mp3"],
    birthday: ["music/birthday.mp3", "music/birthday.ogg", "music/birthday.m4a", "music/birthday.wav"]
  };

  var A = {
    ctx: null, master: null, musicG: null, sfxG: null,
    ready: false,
    cur: null,          // {name, kind:'chiptune'|'ext', audio}
    timer: null,
    musicNodes: [],     // queued chiptune oscillators; stopped when tracks change
    loopStart: 0,       // ctx time when current loop pass started
    ext: {},            // name -> HTMLAudioElement (loaded) | null (missing)
    _lastBlip: 0,
    volume: 1
  };

  function setVolume(v) {
    A.volume = v;
    if (A.master) A.master.gain.value = 0.9 * v;
    Object.keys(A.ext).forEach(function (name) {
      if (A.ext[name]) A.ext[name].volume = v;
    });
    try { localStorage.setItem("roshikaQuestVolume", String(v)); } catch (e) {}
    return v;
  }

  function ensureCtx() {
    if (A.ctx) return A.ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    A.ctx = new AC();
    A.master = A.ctx.createGain(); A.master.gain.value = 0.9 * A.volume;
    A.musicG = A.ctx.createGain(); A.musicG.gain.value = 1.0;
    A.sfxG = A.ctx.createGain(); A.sfxG.gain.value = 0.7;
    A.musicG.connect(A.master); A.sfxG.connect(A.master);
    A.master.connect(A.ctx.destination);
    A.ready = true;
    return A.ctx;
  }

  /* preload drop-in files (non-blocking) */
  function preloadExternal() {
    Object.keys(EXT_CANDIDATES).forEach(function (name) {
      A.ext[name] = null; // assume missing until proven otherwise
      var list = EXT_CANDIDATES[name];
      var i = 0;
      function tryNext() {
        if (i >= list.length) return;
        var url = list[i++];
        var el = new Audio();
        el.volume = A.volume;
        el.preload = "auto";
        el.loop = true;
        var done = false;
        el.addEventListener("canplaythrough", function () {
          if (done) return; done = true;
          A.ext[name] = el;
        }, { once: true });
        el.addEventListener("error", function () {
          if (done) return; done = true;
          A.ext[name] = null;
          tryNext();
        }, { once: true });
        el.src = url;
        el.load();
      }
      tryNext();
    });
  }

  /* ---------- pattern parsing ---------- */
  function parsePat(pat) {
    var toks = pat.trim().split(/\s+/);
    var evs = [], beat = 0;
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i].split("/");
      var n = t[0], d = parseFloat(t[1] || "1");
      if (!isFinite(d) || d <= 0) d = 1;
      if (n !== "R" && n !== "-") evs.push({ b: beat, f: freq(n), d: d });
      beat += d;
    }
    return { evs: evs, beats: beat };
  }

  var parsedCache = {};
  function getParsed(trackName) {
    if (!parsedCache[trackName]) {
      var tr = TRACKS[trackName];
      var out = { spb: 60 / tr.bpm, loop: tr.loop, voices: [], beats: 0 };
      tr.voices.forEach(function (v) {
        var p = parsePat(v.pat);
        out.voices.push({ wave: v.wave, gain: v.gain, evs: p.evs });
        out.beats = Math.max(out.beats, p.beats);
      });
      parsedCache[trackName] = out;
    }
    return parsedCache[trackName];
  }

  function scheduleLoop(t0) {
    var p = getParsed(A.cur.name);
    var spb = p.spb;
    p.voices.forEach(function (v) {
      v.evs.forEach(function (ev) {
        var t = t0 + ev.b * spb;
        var dur = ev.d * spb * 0.92;
        var osc = A.ctx.createOscillator();
        var g = A.ctx.createGain();
        osc.type = v.wave;
        osc.frequency.value = ev.f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(v.gain, t + 0.012);
        g.gain.setValueAtTime(v.gain, t + Math.max(0.02, dur - 0.05));
        g.gain.linearRampToValueAtTime(0.0001, t + dur);
        osc.connect(g); g.connect(A.musicG);
        osc.start(t); osc.stop(t + dur + 0.05);
        A.musicNodes.push(osc);
      });
    });
  }

  function startChiptune(name) {
    var p = getParsed(name);
    var loopDur = p.beats * p.spb;
    A.loopStart = A.ctx.currentTime + 0.08;
    scheduleLoop(A.loopStart);
    if (A.timer) clearInterval(A.timer);
    A.timer = setInterval(function () {
      if (!A.cur || A.cur.name !== name || A.cur.kind !== "chiptune") return;
      // schedule ahead: keep one full loop scheduled at all times
      while (A.loopStart + loopDur < A.ctx.currentTime + 1.2) {
        A.loopStart += loopDur;
        scheduleLoop(A.loopStart);
      }
    }, 250);
  }

  function stopAll() {
    if (A.timer) { clearInterval(A.timer); A.timer = null; }
    /* Clearing the interval alone leaves already scheduled Web Audio notes alive.
       Stop them explicitly so a new MP3 never overlaps the previous chiptune. */
    for (var i = 0; i < A.musicNodes.length; i++) {
      try { A.musicNodes[i].stop(); } catch (e) {}
    }
    A.musicNodes = [];
    if (A.cur && A.cur.kind === "ext" && A.cur.audio) {
      try { A.cur.audio.pause(); A.cur.audio.currentTime = 0; } catch (e) {}
    }
    A.cur = null;
  }

  /* play a track: 'cozy' | 'birthday' prefer external files */
  function play(name) {
    if (!ensureCtx()) return;
    if (A.ctx.state === "suspended") A.ctx.resume();
    if (A.cur && A.cur.name === name) return;
    stopAll();

    var ext = A.ext[name];
    if (ext) {
      try {
        ext.currentTime = 0;
        var pr = ext.play();
        if (pr && pr.catch) pr.catch(function () {});
        A.cur = { name: name, kind: "ext", audio: ext };
        return;
      } catch (e) { /* fall through to chiptune */ }
    }
    if (!TRACKS[name]) return;
    A.cur = { name: name, kind: "chiptune", audio: null };
    startChiptune(name);
  }

  /* ---------- SFX ---------- */
  function tone(f0, f1, dur, wave, gain, delay) {
    if (!ensureCtx()) return;
    var t = A.ctx.currentTime + (delay || 0);
    var osc = A.ctx.createOscillator();
    var g = A.ctx.createGain();
    osc.type = wave || "square";
    osc.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    g.gain.setValueAtTime(gain || 0.18, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(A.sfxG);
    osc.start(t); osc.stop(t + dur + 0.03);
  }

  function noise(dur, gain, delay) {
    if (!ensureCtx()) return;
    var t = A.ctx.currentTime + (delay || 0);
    var len = Math.max(1, Math.floor(A.ctx.sampleRate * dur));
    var buf = A.ctx.createBuffer(1, len, A.ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = A.ctx.createBufferSource();
    src.buffer = buf;
    var g = A.ctx.createGain();
    g.gain.value = gain || 0.2;
    src.connect(g); g.connect(A.sfxG);
    src.start(t);
  }

  var SFX = {
    blip: function () {
      var now = performance.now();
      if (now - A._lastBlip < 45) return;
      A._lastBlip = now;
      tone(1180, 1180, 0.03, "square", 0.06);
    },
    confirm: function () { tone(880, 1320, 0.09, "square", 0.14); },
    cancel:  function () { tone(500, 320, 0.1, "square", 0.13); },
    bump:    function () { tone(140, 90, 0.08, "square", 0.1); },
    door:    function () { noise(0.18, 0.14); tone(300, 600, 0.14, "triangle", 0.1); },
    right:   function () { tone(700, 700, 0.06, "square", 0.14); tone(1050, 1050, 0.1, "square", 0.14, 0.07); },
    wrong:   function () { tone(300, 180, 0.16, "sawtooth", 0.12); tone(200, 140, 0.2, "sawtooth", 0.1, 0.1); },
    quest:   function () { [660, 880, 1100, 1320].forEach(function (f, i) { tone(f, f, 0.09, "square", 0.13, i * 0.07); }); },
    fanfare: function () { [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { tone(f, f, 0.14, "square", 0.15, i * 0.12); }); },
    pop:     function () { noise(0.09, 0.25); tone(900, 300, 0.1, "square", 0.12); },
    blow:    function () { noise(0.5, 0.2); },
    phone:   function () { tone(1200, 1200, 0.09, "sine", 0.16); tone(900, 900, 0.09, "sine", 0.16, 0.13); tone(1200, 1200, 0.09, "sine", 0.16, 0.26); },
    crash:   function () { noise(0.3, 0.3); tone(220, 60, 0.3, "sawtooth", 0.16); },
    step:    function () { tone(240, 200, 0.03, "triangle", 0.04); }
  };

  function ambient(place) {
    if (!ensureCtx() || A.volume === 0) return;
    if (place === "viewpoint") {
      noise(0.55, 0.025); tone(180, 130, 0.35, "sine", 0.025, 0.05);
    } else if (place === "shop") {
      tone(1550, 1850, 0.07, "sine", 0.045); tone(1850, 1550, 0.12, "sine", 0.035, 0.08);
    } else if (place === "road") {
      noise(0.22, 0.022); tone(95, 72, 0.28, "sawtooth", 0.025);
    }
  }

  function cycleVolume() {
    var next = A.volume > 0.75 ? 0.5 : A.volume > 0.1 ? 0 : 1;
    return setVolume(next);
  }

  try {
    var saved = parseFloat(localStorage.getItem("roshikaQuestVolume"));
    if (saved === 0 || saved === 0.5 || saved === 1) A.volume = saved;
  } catch (e) {}

  function sfx(name) { if (SFX[name]) SFX[name](); }

  function unlock() {
    if (!ensureCtx()) return;
    if (A.ctx.state === "suspended") A.ctx.resume();
  }

  window.AudioSys = {
    play: play,
    stop: stopAll,
    sfx: sfx,
    ambient: ambient,
    cycleVolume: cycleVolume,
    get volume() { return A.volume; },
    unlock: unlock,
    preload: preloadExternal,
    get current() { return A.cur ? A.cur.name : null; }
  };
})();
