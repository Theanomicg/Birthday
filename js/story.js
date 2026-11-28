/* ============================================================
   story.js — all dialogue, cutscenes, quests, letter, credits
   Written in the voices captured from the real chat.
   ============================================================ */
(function () {
  "use strict";

  var C = {
    roshi: "#ffd27a",
    nik:   "#7ec8ff",
    choy:  "#ff8ab5",
    thapa: "#a8e6a1",
    sari:  "#ffb3c1",
    joe:   "#c8b6ff",
    asmi:  "#f7a8c4",
    aunty: "#e8d6a8",
    note:  "#c8b6ff",
    phone: "#9fe0a0",
    all:   "#ff8ab5"
  };

  /* ---------------------------------------------------------
     OBJECTIVES — derived from flags, shown in HUD
     --------------------------------------------------------- */
  function objective() {
    var f = window.G ? window.G.flags : {};
    if (!f.studied)   return "Finish your mock test (Z at the desk)";
    if (!f.choying)   return "Meet Choying in the lane — scooty lesson";
    if (!f.thapa)     return "Talk to Thapa — he's waiting by his bike";
    if (!f.sarika)    return "Buy study supplies at Sarika's medical shop";
    if (!f.joe)       return "Talk to Joe — he's been asking for you";
    if (!f.invited)   return "Check your phone...";
    if (!f.finaleStarted) return "Head EAST to the viewpoint — everyone's waiting";
    if (!f.candles)   return "Blow out the candles (Z at the cake)";
    return "Happy birthday, Roshi. ❤️";
  }

  /* ---------------------------------------------------------
     TITLE INTRO (black screen narration)
     --------------------------------------------------------- */
  var intro = [
    { bg: "black" },
    { wait: 500 },
    { say: "GANGTOK, SIKKIM", who: "" },
    { say: "DEVELOPMENT AREA", who: "" },
    { wait: 400 },
    { say: "30 NOVEMBER", who: "" },
    { say: "For most people, just another Sunday.", who: "" },
    { say: "For ROSHIKA... it is her birthday.", who: "" },
    { say: "One year until the judgeship. First: a mock test.", who: "" },
    { wait: 600 },
    { say: "MEANWHILE — Bagdogra airport, last night, 11:40 PM", who: "" },
    { say: "\"I am here 😭 bb has no idea\"", who: "???", col: C.nik },
    { say: "The surprise is ON.", who: "NIK", col: C.nik },
    { wait: 500 },
    { fn: function () { window.G.blackBG = false; window.G.fadeA = 1; } },
    { fade: { from: 1, to: 0, dur: 700 } },
    { music: "home" },
    { toast: "OBJECTIVE: " + objective() }
  ];

  /* ---------------------------------------------------------
     PHONE CUTSCENE (after mock test)
     --------------------------------------------------------- */
  function phoneSteps() {
    return [
      { sfx: "phone" },
      { say: "New message!", who: "PHONE", col: C.phone },
      { say: "Good morning bb", who: "NIK", col: C.nik },
      { say: "Happy birthdayyy in advance 😭🎉", who: "NIK", col: C.nik },
      { say: "...it's not even midnight and you're already late", who: "ROSHIKA", col: C.roshi },
      { say: "Study well today. Judge madam 😌", who: "NIK", col: C.nik },
      { say: "I will. Mock test first.", who: "ROSHIKA", col: C.roshi },
      { say: "I wish I was there hww", who: "NIK", col: C.nik },
      { say: "Liar. You have IQM work.", who: "ROSHIKA", col: C.roshi },
      { say: "😭❤️", who: "NIK", col: C.nik },
      { wait: 350 },
      { sfx: "phone" },
      { say: "New message from Choying!", who: "PHONE", col: C.phone },
      { say: "Park ma aaja scooty sikna parne thyo hoina?", who: "CHOYING", col: C.choy },
      { say: "Aaja pakka. Ma chu lane ma.", who: "CHOYING", col: C.choy },
      { flag: "phoneShown" },
      { toast: "OBJECTIVE: Meet Choying in the lane" }
    ];
  }

  /* ---------------------------------------------------------
     GROUP CHAT CUTSCENE (after all 4 errands)
     --------------------------------------------------------- */
  function groupSteps() {
    return [
      { sfx: "phone" },
      { say: "Development Area Gang — 4 new messages", who: "PHONE", col: C.phone },
      { say: "VIEWPOINT. 7 PM. DON'T be late.", who: "ASMITA", col: C.asmi },
      { say: "I'm bringing cake 🎂", who: "SARIKA", col: C.sari },
      { say: "I'm bringing my emotional damage", who: "CHOYING", col: C.choy },
      { say: "I'm bringing the bike (sober this time)", who: "THAPA", col: C.thapa },
      { say: "I'm bringing... faith?", who: "JOE", col: C.joe },
      { say: "Roshi — it's important. Come.", who: "ASMITA", col: C.asmi },
      { wait: 350 },
      { sfx: "phone" },
      { say: "bb", who: "NIK", col: C.nik },
      { say: "go to the viewpoint ❤️", who: "NIK", col: C.nik },
      { say: "Why is everyone being weird", who: "ROSHIKA", col: C.roshi },
      { say: "JUST GO 😭", who: "NIK", col: C.nik },
      { flag: "invited" },
      { music: "eve" },
      { toast: "OBJECTIVE: Head EAST to the viewpoint" }
    ];
  }

  /* ---------------------------------------------------------
     MOCK TEST (quiz)
     --------------------------------------------------------- */
  function quizResult(score) {
    var steps = [];
    if (score >= 5) {
      steps.push({ say: "5/5. Flawless.", who: "ROSHIKA", col: C.roshi });
      steps.push({ say: "One year from now, the courtroom won't know what hit it.", who: "ROSHIKA", col: C.roshi });
    } else if (score >= 3) {
      steps.push({ say: score + "/5. Cleared.", who: "ROSHIKA", col: C.roshi });
      steps.push({ say: "Enough to become a judge. Probably. Law is funny like that.", who: "ROSHIKA", col: C.roshi });
    } else {
      steps.push({ say: score + "/5... passed with grace marks 😭", who: "ROSHIKA", col: C.roshi });
      steps.push({ say: "The judiciary survives another day. Barely.", who: "ROSHIKA", col: C.roshi });
    }
    steps.push({ sfx: "quest" });
    steps.push({ toast: "TASK COMPLETE: Mock test finished" });
    return steps;
  }

  var QUIZ = {
    law: {
      title: "MOCK TEST — Judicial Services Prep",
      pass: 3,
      qs: [
        { q: "Which Article of the Constitution guarantees the Right to Life?",
          opts: ["Article 19", "Article 21", "Article 14", "Article 32"], a: 1,
          ok: "Correct! Article 21. Future judge behaviour.",
          no: "It's Article 21. Write it down 10 times." },
        { q: "The IPC has been replaced by which new law?",
          opts: ["Bharatiya Nyaya Sanhita", "CrPC", "Evidence Act", "RTI Act"], a: 0,
          ok: "BNS. You're scary prepared.",
          no: "BNS — Bharatiya Nyaya Sanhita. The IPC is gone, ro." },
        { q: "The highest judicial authority in India is the...",
          opts: ["High Court", "Parliament", "Supreme Court", "President"], a: 2,
          ok: "Supreme Court. Obviously.",
          no: "Supreme Court! Where you'll be sitting one day." },
        { q: "Fundamental Rights live in which Part of the Constitution?",
          opts: ["Part III", "Part IV", "Part I", "Schedule 8"], a: 0,
          ok: "Part III. Textbook perfect.",
          no: "Part III — Fundamental Rights. Remember it." },
        { q: "Choying asks you to validate his Diya decision. You...",
          opts: ["Validate him fully", "Never validate 😌", "Call Diya yourself", "Ask Thapa"], a: 1,
          ok: "Correct. We listen, we don't judge — and we definitely don't validate.",
          no: "The correct answer is: never validate. You already know this." }
      ]
    }
  };

  /* ---------------------------------------------------------
     FINALE (viewpoint trigger)
     --------------------------------------------------------- */
  var finale = [
    { sfx: "fanfare" },
    { say: "SURPRISE!!!!!!!!", who: "EVERYONE", col: C.all },
    { say: "HAPPY BIRTHDAY ROOOO!", who: "CHOYING", col: C.choy },
    { say: "Cake first, tears later.", who: "SARIKA", col: C.sari },
    { say: "I prayed for this moment. Literally. This morning.", who: "JOE", col: C.joe },
    { say: "See? Sober. Told you.", who: "THAPA", col: C.thapa },
    { say: "I picked the outfit. You're welcome.", who: "ASMITA", col: C.asmi },
    { say: "...", who: "ROSHIKA", col: C.roshi },
    { say: "Okay — one more person came a really, really long way.", who: "ASMITA", col: C.asmi },
    { fade: { from: 0, to: 1, dur: 450 } },
    { spawn: { id: "nik", sprite: "nik", x: 10, y: 4, dir: "down" } },
    { wait: 450 },
    { fade: { from: 1, to: 0, dur: 450 } },
    { walk: { id: "nik", path: [[10, 5], [10, 6]], speed: 3.2 } },
    { say: "Happy birthday bb 😭❤️", who: "NIK", col: C.nik },
    { say: "I'm not in Manipal, ro. I was on a flight last night.", who: "NIK", col: C.nik },
    { say: "...", who: "ROSHIKA", col: C.roshi },
    { say: "You're an idiot.", who: "ROSHIKA", col: C.roshi },
    { say: "Your idiot. Now come here.", who: "NIK", col: C.nik },
    { flag: "finaleStarted" },
    { toast: "Blow out the candles! (Z at the cake)" }
  ];

  /* ---------------------------------------------------------
     NIK'S LETTER
     --------------------------------------------------------- */
  var letter = {
    head: "Roshi,",
    body: [
      "Happy birthday, robroo. 🎂",
      "You're going to say \u201cwhy are you being sappy\u201d — so I'll be quick.",
      "In one year you'll be a judge, and the whole courtroom will have to listen to you. I've watched you study when you're tired, argue when you're right, and stay kind when you don't have to be. That's the girl I get to love.",
      "I was on a flight last night so I could be the first face you see today. Worth it. (Please don't tell Dinesh — he'll fire me. Again. For the third time.)",
      "Thank you for never validating Choying, for never riding with Thapa, for saying \u201cno, Joe\u201d so many times it became a catchphrase, and for overthinking yourself to sleep every night. I'll be here to untangle it.",
      "You once said you wanted to love me like the very first time you loved me. I do. Every time. Even when you're glitchin. Even when you say \u201cI'm mad tired\u201d at 2 PM.",
      "I'm still younger than you — give me one year. I'll grow into it. (In spirit. I'll be taller in spirit.)",
      "You owe me a cheesecake, by the way.",
      "Now come here. Cake first, tears later."
    ],
    sig: "yours always,\nNik ❤️"
  };

  /* ---------------------------------------------------------
     CREDITS
     --------------------------------------------------------- */
  var credits = [
    "ROSHIKA: THE BIRTHDAY QUEST",
    "",
    "a gift from Nik",
    "",
    "--------------------------------",
    "",
    "CAST",
    "",
    "ROSHIKA ... herself",
    "NIK ... the guy on the flight",
    "CHOYING ... the yellow scooter",
    "THAPA ... the bike (sober)",
    "SARIKA ... the medical shop",
    "JOE ... the chamber",
    "ASMITA ... the outfit",
    "AUNTY ... the blessing",
    "",
    "--------------------------------",
    "",
    "SPECIAL THANKS",
    "",
    "Choying's emotional damage",
    "Thapa's potholes",
    "Sarika's boyfriend's money",
    "Joe's faith",
    "Asmita's room (unseen)",
    "Dinesh (not invited)",
    "",
    "--------------------------------",
    "",
    "Made with \u2764\ufe0f by Nik",
    "30 November 2026",
    "",
    "HAPPY BIRTHDAY, ROSHI",
    "",
    "",
    "",
    "press ENTER to play again"
  ];

  /* ---------------------------------------------------------
     SCRIPTS
     --------------------------------------------------------- */

  /* ---------- HOME ---------- */
  var homeScripts = {

    table: function () {
      var f = window.G.flags;
      if (!f.studied) {
        return [
          { say: "The desk. One mock test between you and the judgeship.", who: "ROSHIKA", col: C.roshi },
          { say: "Sit down. Focus. One hour.", who: "ROSHIKA", col: C.roshi },
          { quiz: "law" },
          { flag: "studied" }
        ];
      }
      return [
        { say: "Test done. Notes everywhere. Normal Roshi things.", who: "ROSHIKA", col: C.roshi },
        { say: "One year. That's all it takes.", who: "ROSHIKA", col: C.roshi }
      ];
    },

    bed: function () {
      return [
        { say: "Your bed. Still warm. Tempting.", who: "ROSHIKA", col: C.roshi },
        { say: "No. Birthday missions first. Sleep later.", who: "ROSHIKA", col: C.roshi }
      ];
    },

    shelf: function () {
      return [
        { say: "Law books, energy drinks, one sad chocolate from August.", who: "ROSHIKA", col: C.roshi },
        { say: "Hmm. Sarika's shop will have supplies.", who: "ROSHIKA", col: C.roshi }
      ];
    },

    window: function () {
      var f = window.G.flags;
      if (f.invited) {
        return [
          { say: "The lane is glowing orange. Everyone's heading up the hill.", who: "ROSHIKA", col: C.roshi },
          { say: "Why is everyone being so weird today...", who: "ROSHIKA", col: C.roshi }
        ];
      }
      return [
        { say: "Gangtok. Mountains, mist, and absolutely everyone knowing your business.", who: "ROSHIKA", col: C.roshi },
        { say: "Somewhere out there, Choying is waiting with a yellow scooter.", who: "ROSHIKA", col: C.roshi }
      ];
    }
  };

  /* ---------- STREET ---------- */
  var streetScripts = {

    choying: function () {
      var f = window.G.flags;
      if (!f.choyingTalked) {
        return [
          { say: "BRO. She texted me again.", who: "CHOYING", col: C.choy },
          { say: "Diya. Again.", who: "CHOYING", col: C.choy },
          { say: "...", who: "ROSHIKA", col: C.roshi },
          { say: "Tell me I did the right thing leaving her.", who: "CHOYING", col: C.choy },
          { say: "Validate me. Please. Just a little validation 😭", who: "CHOYING", col: C.choy },
          {
            choice: {
              opts: ["Validate him", "Don't validate 😌"],
              branches: [
                /* validate */
                [
                  { say: "I... guess you did right?", who: "ROSHIKA", col: C.roshi },
                  { say: "THANK YOU. Finally someone.", who: "CHOYING", col: C.choy },
                  { say: "Validation received. I am healed.", who: "CHOYING", col: C.choy },
                  { say: "...why did I just say that.", who: "ROSHIKA", col: C.roshi }
                ],
                /* don't validate */
                [
                  { say: "No.", who: "ROSHIKA", col: C.roshi },
                  { say: "Ayyy even you? 😭", who: "CHOYING", col: C.choy },
                  { say: "We listen, we don't judge. We also don't validate.", who: "ROSHIKA", col: C.roshi },
                  { say: "You're worse than Thapa", who: "CHOYING", col: C.choy }
                ]
              ]
            }
          },
          { flag: "choyingTalked" },
          { say: "Anyway — scooty aaja sikne? Yellow scooter ready cha.", who: "CHOYING", col: C.choy },
          {
            choice: {
              opts: ["Learn today", "Not until you sort things with Diya"],
              branches: [
                [
                  { say: "Okay okay — hop on!", who: "CHOYING", col: C.choy },
                  { wait: 400 },
                  { sfx: "crash" },
                  { say: "...", who: "ROSHIKA", col: C.roshi },
                  { say: "The fence says no, Roshi.", who: "CHOYING", col: C.choy },
                  { say: "I'll learn when your life is less of a crash.", who: "ROSHIKA", col: C.roshi },
                  { say: "Ayyy 💀", who: "CHOYING", col: C.choy }
                ],
                [
                  { say: "Not until you sort things with Diya.", who: "ROSHIKA", col: C.roshi },
                  { say: "Ayyy everybody betraying me", who: "CHOYING", col: C.choy },
                  { say: "Also stop seeking validation from me. I don't give it. 😌", who: "ROSHIKA", col: C.roshi },
                  { say: "You're worse than Thapa", who: "CHOYING", col: C.choy }
                ]
              ]
            }
          },
          { flag: "choying" },
          { sfx: "quest" },
          { toast: "TASK COMPLETE: Survived the Choying encounter" }
        ];
      }
      /* repeat talk */
      if (!f.invited) {
        return [
          { say: "Diya texted. Again. I'm saving my emotional damage for later.", who: "CHOYING", col: C.choy },
          { say: "Good. There's a limit, even for you.", who: "ROSHIKA", col: C.roshi }
        ];
      }
      return [
        { say: "7 PM! Viewpoint! Don't be late, birthday person!", who: "CHOYING", col: C.choy },
        { say: "I'm always on time. It's you people I worry about.", who: "ROSHIKA", col: C.roshi }
      ];
    },

    thapa: function () {
      var f = window.G.flags;
      if (!f.thapaTalked) {
        return [
          { say: "Yo. Lift chahiyo?", who: "THAPA", col: C.thapa },
          { say: "Bike ready cha. Ma ta bilkul high chaina aaja 😶", who: "THAPA", col: C.thapa },
          { say: "(He is absolutely not sober.)", who: "ROSHIKA", col: C.roshi },
          {
            choice: {
              opts: ["Take the lift", "Decline politely"],
              branches: [
                [
                  { say: "One small lift...", who: "ROSHIKA", col: C.roshi },
                  { wait: 400 },
                  { sfx: "crash" },
                  { say: "I saw my whole life flash. Never again.", who: "ROSHIKA", col: C.roshi },
                  { say: "Ayyy that was just a pothole", who: "THAPA", col: C.thapa }
                ],
                [
                  { say: "Hasss, ma ta hidda chalchu. Take care la.", who: "ROSHIKA", col: C.roshi },
                  { say: "Suit yourself", who: "THAPA", col: C.thapa },
                  { say: "Btw — Choying lai bhana Diya sanga sambhandha rakhna.", who: "THAPA", col: C.thapa },
                  { say: "Last time pani same bheko thyo. Usley ta lastai dukha pako thyo.", who: "THAPA", col: C.thapa },
                  { say: "(First useful thing Thapa has ever said.)", who: "ROSHIKA", col: C.roshi }
                ]
              ]
            }
          },
          { flag: "thapaTalked" },
          { say: "Anyway — aaja park ma chhu. Choying ko scooty sikna parcha hoina?", who: "THAPA", col: C.thapa },
          { flag: "thapa" },
          { sfx: "quest" },
          { toast: "TASK COMPLETE: Survived Thapa" }
        ];
      }
      if (!f.invited) {
        return [
          { say: "Bike's fine. I'm fine. Everything's fine 😶", who: "THAPA", col: C.thapa },
          { say: "Famous last words.", who: "ROSHIKA", col: C.roshi }
        ];
      }
      return [
        { say: "Viewpoint 7 PM. I'll bring the bike. Slowly.", who: "THAPA", col: C.thapa },
        { say: "Walk, Thapa. For everyone's sake.", who: "ROSHIKA", col: C.roshi }
      ];
    },

    aunty: function () {
      var f = window.G.flags;
      if (!f.invited) {
        return [
          { say: "Birthday ho aaja timro? Aama lai bhana, mitho banauchha", who: "AUNTY", col: C.aunty },
          { say: "Hoina aunty, ...holia.", who: "ROSHIKA", col: C.roshi },
          { say: "La la, dhalo dhalo 🙏", who: "AUNTY", col: C.aunty },
          { say: "(I did not lie. I almost lied.)", who: "ROSHIKA", col: C.roshi }
        ];
      }
      return [
        { say: "La, birthday ko din ma rato rato hau! 🙏", who: "AUNTY", col: C.aunty },
        { say: "Thank you, aunty ❤️", who: "ROSHIKA", col: C.roshi }
      ];
    },

    asmita_door: function () {
      return [
        { say: "*knock knock*", who: "" },
        { say: "Locked. There's a note taped to the door.", who: "ROSHIKA", col: C.roshi },
        { say: "Gone to work. See you at 7! Bring appetite. — A", who: "NOTE", col: C.note },
        { say: "...why does everyone sound suspicious today", who: "ROSHIKA", col: C.roshi }
      ];
    },

    choying_door: function () {
      return [
        { say: "Choying's house.", who: "ROSHIKA", col: C.roshi },
        { say: "From inside: 'DIYA I SWEAR—'", who: "" },
        { say: "Some things never change.", who: "ROSHIKA", col: C.roshi }
      ];
    },

    home_door: function () {
      return [
        { say: "Your own door. You just came out of it.", who: "ROSHIKA", col: C.roshi },
        { say: "Mission first. Room later.", who: "ROSHIKA", col: C.roshi }
      ];
    },

    sign: function () {
      return [
        { say: "DEVELOPMENT AREA — Gangtok.", who: "ROSHIKA", col: C.roshi },
        { say: "Population: everyone knows everyone.", who: "ROSHIKA", col: C.roshi }
      ];
    },

    scooter: function () {
      return [
        { say: "Choying's yellow scooter. Practically a landmark of Development Area.", who: "ROSHIKA", col: C.roshi },
        { say: "Brighter than his love life. Which is saying something.", who: "ROSHIKA", col: C.roshi }
      ];
    }
  };

  /* ---------- ROAD ---------- */
  var roadScripts = {

    sarika: function () {
      var f = window.G.flags;
      if (!f.sarikaTalked) {
        return [
          { say: "The usual?", who: "SARIKA", col: C.sari },
          { say: "Energy drink + biscuits. Exam season.", who: "ROSHIKA", col: C.roshi },
          { say: "Take this too — on the house. It's my boyfriend's money anyway 😌", who: "SARIKA", col: C.sari },
          { say: "...your boyfriend funds my caffeine?", who: "ROSHIKA", col: C.roshi },
          { say: "He's buying me a car after marriage. Maybe. If I don't change my mind.", who: "SARIKA", col: C.sari },
          { say: "Sarika, you'll change your mind by Thursday.", who: "ROSHIKA", col: C.roshi },
          { say: "Obviously. Anyway — happy birthday for tomor— I mean, today. Don't tell anyone I said it early.", who: "SARIKA", col: C.sari },
          { flag: "sarikaTalked" },
          { flag: "sarika" },
          { sfx: "quest" },
          { toast: "TASK COMPLETE: Party supplies secured" }
        ];
      }
      if (!f.invited) {
        return [
          { say: "Boyfriend just transferred again. The car is coming. Someday.", who: "SARIKA", col: C.sari },
          { say: "Thursday, Sarika. Thursday.", who: "ROSHIKA", col: C.roshi }
        ];
      }
      return [
        { say: "7 PM! And Roshi — cake is my contribution. Don't you dare arrive early.", who: "SARIKA", col: C.sari },
        { say: "Wouldn't dream of it.", who: "ROSHIKA", col: C.roshi }
      ];
    },

    joe: function () {
      var f = window.G.flags;
      if (!f.joeTalked) {
        return [
          { say: "Roshi! Perfect timing.", who: "JOE", col: C.joe },
          { say: "My dad's chamber — you should join. Internship, free. I already told him about you.", who: "JOE", col: C.joe },
          { say: "Joe, I'm prepping for Judicial Services, not chamber life.", who: "ROSHIKA", col: C.roshi },
          { say: "One year is long! Experience counts. Plus — free chai.", who: "JOE", col: C.joe },
          {
            choice: {
              opts: ["Maybe later", "Definitely not"],
              branches: [
                [
                  { say: "Maybe later, Joe. Promise... kind of.", who: "ROSHIKA", col: C.roshi },
                  { say: "'Maybe later' is how it starts! I'll tell dad!", who: "JOE", col: C.joe },
                  { say: "JOE NO—", who: "ROSHIKA", col: C.roshi }
                ],
                [
                  { say: "Definitely not.", who: "ROSHIKA", col: C.roshi },
                  { say: "Cold. But fair.", who: "JOE", col: C.joe }
                ]
              ]
            }
          },
          { flag: "joeTalked" },
          { say: "Also — can you set me up with someone? Single aunty nearby?", who: "JOE", col: C.joe },
          { say: "No, Joe.", who: "ROSHIKA", col: C.roshi },
          { say: "Why does everyone—", who: "JOE", col: C.joe },
          { say: "Fine. Also, have you thought about faith? Because I was reading this morning—", who: "JOE", col: C.joe },
          { say: "Love you Joe, bye!", who: "ROSHIKA", col: C.roshi },
          { say: "She's running. She always runs.", who: "JOE", col: C.joe },
          { flag: "joe" },
          { sfx: "quest" },
          { toast: "TASK COMPLETE: Dodged Joe's chamber offer" }
        ];
      }
      if (!f.invited) {
        return [
          { say: "I'm praying for your birthday, Roshi. Just so you know.", who: "JOE", col: C.joe },
          { say: "Thank you, Joe. Genuinely. ❤️", who: "ROSHIKA", col: C.roshi }
        ];
      }
      return [
        { say: "7 PM! I'll be early. I like being early. It's a virtue.", who: "JOE", col: C.joe },
        { say: "It's not, but okay Joe.", who: "ROSHIKA", col: C.roshi }
      ];
    },

    sign: function () {
      return [
        { say: "GANGTOK — 1,650 m above sea level.", who: "ROSHIKA", col: C.roshi },
        { say: "And about 2 meters above everyone's drama.", who: "ROSHIKA", col: C.roshi }
      ];
    },

    bench: function () {
      var f = window.G.flags;
      if (f.invited) {
        return [
          { say: "Empty bench. Normally you'd sit and overthink for an hour.", who: "ROSHIKA", col: C.roshi },
          { say: "Not tonight. Tonight something's happening.", who: "ROSHIKA", col: C.roshi }
        ];
      }
      return [
        { say: "The thinking bench. Where you solve everyone's problems except your own.", who: "ROSHIKA", col: C.roshi },
        { say: "Sit later. Errands now.", who: "ROSHIKA", col: C.roshi }
      ];
    },

    shop: function () {
      return [
        { say: "SARIKA'S MEDICAL & GENERAL STORE", who: "" },
        { say: "Half the street calls it 'the protection shop'. Sarika loves that.", who: "ROSHIKA", col: C.roshi },
        { say: "Talk to Sarika at the counter.", who: "ROSHIKA", col: C.roshi }
      ];
    }
  };

  /* ---------- VIEWPOINT ---------- */
  var viewpointScripts = {

    cake: function () {
      var f = window.G.flags;
      if (!f.finaleStarted) {
        return [
          { say: "A cake. With your name on it. Interesting.", who: "ROSHIKA", col: C.roshi },
          { say: "ROSHI, in candles. Someone has been planning.", who: "ROSHIKA", col: C.roshi },
          { say: "Wait... where's everyone? And where's Nik?", who: "ROSHIKA", col: C.roshi }
        ];
      }
      if (!f.candles) {
        return [
          { sfx: "blow" },
          { confetti: true },
          { wait: 700 },
          { say: "...", who: "ROSHIKA", col: C.roshi },
          { say: "Make a wish!", who: "ASMITA", col: C.asmi },
          { say: "I don't need one. But I made it anyway.", who: "ROSHIKA", col: C.roshi },
          { flag: "candles" },
          { music: "birthday" },
          { sfx: "fanfare" },
          { letter: true },
          { wait: 900 },
          { credits: true }
        ];
      }
      return [
        { say: "Best. Birthday. Ever.", who: "ROSHIKA", col: C.roshi },
        { say: "Don't cry. Don't cry. Don't cry—", who: "ROSHIKA", col: C.roshi },
        { say: "Too late 😭❤️", who: "CHOYING", col: C.choy }
      ];
    },

    banner: function () {
      var f = window.G.flags;
      if (f.finaleStarted) {
        return [
          { say: "HAPPY BIRTHDAY ROSHI — hand-painted by Joe. He cried a little.", who: "ROSHIKA", col: C.roshi }
        ];
      }
      return [
        { say: "A banner. Being hidden behind it... is bad planning.", who: "ROSHIKA", col: C.roshi },
        { say: "HAPPY BIRTHDAY ROSHI??", who: "ROSHIKA", col: C.roshi },
        { say: "It IS my birthday today. How did they—", who: "ROSHIKA", col: C.roshi }
      ];
    },

    /* friends, pre-cutscene (before finale trigger they're unreachable — but keep safe repeats) */
    choying: function () {
      return [{ say: "Shh shh shh. Nothing. We're just... standing.", who: "CHOYING", col: C.choy }];
    },
    thapa: function () {
      return [{ say: "Sober. See? 💪", who: "THAPA", col: C.thapa }];
    },
    sarika: function () {
      return [{ say: "Cake's in the cooler. Nobody touch it.", who: "SARIKA", col: C.sari }];
    },
    joe: function () {
      return [{ say: "I've been praying all day. All day, Roshi.", who: "JOE", col: C.joe }];
    },
    asmita: function () {
      return [{ say: "Outfit: approved. Timing: perfect. Me: obviously.", who: "ASMITA", col: C.asmi }];
    },
    nik: function () {
      return [
        { say: "You made it 😭❤️", who: "NIK", col: C.nik },
        { say: "Now go blow out your candles before Choying eats them.", who: "NIK", col: C.nik }
      ];
    }
  };

  /* ---------------------------------------------------------
     PENDING FLAG TRIGGERS (phone events, anywhere)
     --------------------------------------------------------- */
  var triggers = [
    {
      id: "phone",
      when: function () { var f = window.G.flags; return !!f.studied && !f.phoneShown; },
      steps: phoneSteps
    },
    {
      id: "groupchat",
      when: function () {
        var f = window.G.flags;
        return !!f.choying && !!f.thapa && !!f.sarika && !!f.joe && !f.invited;
      },
      steps: groupSteps
    }
  ];

  window.STORY = {
    intro: intro,
    objective: objective,
    quiz: QUIZ,
    quizResult: quizResult,
    finale: finale,
    letter: letter,
    credits: credits,
    triggers: triggers,
    scripts: {
      home: homeScripts,
      street: streetScripts,
      road: roadScripts,
      viewpoint: viewpointScripts
    },
    colors: C
  };
})();
