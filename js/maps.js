/* ============================================================
   maps.js — world data (ASCII tiles, NPCs, warps, hotspots)
   Legend:
     . grass   , tallgrass  : path    ; dirt    * flowers
     W wall    R roof       E edge    N window  D door
     1 2 3 4   trees (2x2: 12 / 34)
     F fence   L/l bench    S sign    O rock
     f floor   I iwall      [ bed_t   ] bed_b
     T table   H shelf      C counter M meds    g rug
     V scooter K bike       X cake    a/e/o balloons
     z banner  w water      h hill    p lamp    = road stripe
   ============================================================ */
(function () {
  "use strict";

  window.MAPS = {

    /* ---------------- Roshika's room (12 x 10, cosy and lived-in) ---------------- */
    home: {
      name: "Roshika's Room",
      w: 12, h: 10,
      tiles: [
        "IIIIINIIIIII",
        "If[ffffTqPHI",
        "If]ffffffffI",
        "IfffffggfffI",
        "IfffffggfffI",
        "IffffffffffI",
        "IffffffffffI",
        "IffffffffffI",
        "IffffffffffI",
        "IIIIIIDIIIII"
      ],
      npcs: [],
      hotspots: [
        { x: 7,  y: 1, id: "table" },
        { x: 2,  y: 1, id: "bed" },
        { x: 2,  y: 2, id: "bed" },
        { x: 10, y: 1, id: "shelf" },
        { x: 8,  y: 1, id: "guitar" },
        { x: 9,  y: 1, id: "photos" },
        { x: 5,  y: 0, id: "window" }
      ],
      warps: [
        { x: 6, y: 9, to: "street", tx: 4, ty: 5, dir: "down" }
      ],
      triggers: [],
      spawn: { x: 2, y: 3, dir: "up" }
    },

    /* ---------------- Development Area street (24 x 18) ---------------- */
    street: {
      name: "Development Area",
      w: 24, h: 18,
      tiles: [
        "121212121212121212121212",
        "343434343434343434343434",
        "..RRRRRR..RRRRRR..RRRRR.",
        "..EEEEEE..EEEEEE..EEEEE.",
        "..WWDWNW..WNWDWN..WNWDW.",
        "....:...p...:S..p...:V..",
        "::::::::::::::::::::::::",
        "::::::::::::::::::::::::",
        "..12........:....*......",
        "..34........:...........",
        ".........S..:...........",
        ".....K......:...........",
        "............:...........",
        "............:..*...*....",
        "............:.....12....",
        "............:.....34....",
        "FFFFFFFFFFFF:FFFFFFFFFFF",
        "............:..........."
      ],
      npcs: [
        { id: "asmita",  sprite: "asmita",  x: 10, y: 6,  dir: "down"  },
        { id: "choying", sprite: "choying", x: 19, y: 6,  dir: "down"  },
        { id: "thapa",   sprite: "thapa",   x: 5,  y: 10, dir: "down"  },
        { id: "aunty",   sprite: "aunty",   x: 14, y: 12, dir: "down"  }
      ],
      hotspots: [
        { x: 12, y: 4, id: "asmita_door" },
        { x: 20, y: 4, id: "choying_door" },
        { x: 13, y: 5, id: "sign" },
        { x: 21, y: 5, id: "scooter" },
        { x: 9,  y: 10, id: "route_sign" },
        { x: 4,  y: 4, id: "home_door" }
      ],
      warps: [
        { x: 4,  y: 4,  to: "home",     tx: 6, ty: 8, dir: "up"    },
        { x: 12, y: 17, to: "road",     tx: 1, ty: 9,  dir: "right" }
      ],
      triggers: [],
      spawn: { x: 4, y: 5, dir: "down" }
    },

    /* ---------------- Gangtok road / town (26 x 16) ---------------- */
    road: {
      name: "Gangtok Road",
      w: 26, h: 16,
      tiles: [
        "12121212121212121212121212",
        "34343434343434343434343434",
        "..........................",
        "..RRRRRR..................",
        "..EEEEEE..................",
        "..WMMMMW..................",
        "..W::::W..................",
        "..CCCCCC..................",
        "::::::::::::::::::::::::::",
        "==========================",
        "::::::::::::::::::::::::::",
        "..............S....K......",
        "................Ll........",
        ".........*........*.......",
        "......................12..",
        "......................34.."
      ],
      npcs: [
        { id: "sarika", sprite: "sarika", x: 5,  y: 6,  dir: "down" },
        { id: "joe",    sprite: "joe",    x: 18, y: 11, dir: "left" }
      ],
      hotspots: [
        { x: 14, y: 11, id: "sign" },
        { x: 16, y: 12, id: "bench" },
        { x: 3,  y: 7,  id: "shop" }
      ],
      warps: [
        { x: 0,  y: 9,  to: "street",    tx: 12, ty: 16, dir: "up"   },
        { x: 25, y: 9,  to: "viewpoint", tx: 9,  ty: 12, dir: "up",
          gate: "invited",
          gateMsg: "It's getting dark... finish your errands first." }
      ],
      triggers: [],
      spawn: { x: 1, y: 9, dir: "right" }
    },

    /* ---------------- Viewpoint (20 x 14) ---------------- */
    viewpoint: {
      name: "Gangtok Viewpoint",
      w: 20, h: 14,
      tiles: [
        "hhhhhhhhhhhhhhhhhhhh",
        "h..a..p......p..e..h",
        "h..................h",
        "h.....zzzzzzzz.....h",
        "h..................h",
        "h...p....X....p....h",
        "h..o.............a.h",
        "h.....::....::.....h",
        "h........::........h",
        "hhhhhhhhh::hhhhhhhhh",
        "hhhhhhhhh::hhhhhhhhh",
        "hhhhhhhhh::hhhhhhhhh",
        "hhhhhhhhh::hhhhhhhhh",
        "hhhhhhhhh::hhhhhhhhh"
      ],
      npcs: [
        { id: "choying", sprite: "choying", x: 6,  y: 6, dir: "down" },
        { id: "thapa",   sprite: "thapa",   x: 8,  y: 6, dir: "down" },
        { id: "sarika",  sprite: "sarika",  x: 11, y: 6, dir: "down" },
        { id: "joe",     sprite: "joe",     x: 13, y: 6, dir: "down" },
        { id: "asmita",  sprite: "asmita",  x: 15, y: 6, dir: "down" }
      ],
      hotspots: [
        { x: 9, y: 5, id: "cake" },
        { x: 7, y: 3, id: "banner" },
        { x: 8, y: 3, id: "banner" },
        { x: 11, y: 3, id: "banner" },
        { x: 12, y: 3, id: "banner" }
      ],
      warps: [
        { x: 9,  y: 13, to: "road", tx: 24, ty: 9, dir: "left", gate: "!finaleStarted",
          gateMsg: "No leaving before the cake! 🎂" },
        { x: 10, y: 13, to: "road", tx: 24, ty: 9, dir: "left", gate: "!finaleStarted",
          gateMsg: "No leaving before the cake! 🎂" }
      ],
      triggers: [
        { zone: { x0: 1, y0: 1, x1: 18, y1: 8 }, once: true, id: "finale" }
      ],
      spawn: { x: 9, y: 12, dir: "up" }
    }
  };

  /* char -> tile name (walkable unless listed solid in game.js) */
  window.C2T = {
    ".": "grass", ",": "tallgrass", ":": "path", ";": "dirt", "*": "flowers",
    "W": "wall", "R": "roof", "E": "roofedge", "N": "window", "D": "door",
    "1": "tree_tl", "2": "tree_tr", "3": "tree_bl", "4": "tree_br",
    "F": "fence", "L": "bench_left", "l": "bench_right", "S": "sign", "O": "rock",
    "f": "floor", "I": "iwall", "[": "bed_t", "]": "bed_b", "q": "guitar",
    "T": "table", "H": "shelf", "P": "photo_wall", "C": "counter", "M": "meds", "g": "rug",
    "V": "scooter", "K": "bike", "X": "cake",
    "a": "balloon_r", "e": "balloon_b", "o": "balloon_y",
    "z": "banner", "w": "water", "h": "hill", "p": "lamp", "=": "stripe"
  };

  /* solid tiles */
  window.SOLID = "WREN1234FLOSl[]THPCMXaeozwhpKVq";
})();
