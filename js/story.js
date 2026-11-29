/* Dialogue, quests, letter and credits. */
(function () {
  "use strict";
  var C = { roshika: "#ffd27a", nik: "#7ec8ff", choying: "#ff8ab5", thapa: "#a8e6a1", sarika: "#ffb3c1", joe: "#c8b6ff", asmita: "#f7a8c4", aunty: "#e8d6a8", note: "#c8b6ff", phone: "#9fe0a0", all: "#ff8ab5" };

  function objective() {
    var f = window.G ? window.G.flags : {};
    if (!f.woke) return "Read the birthday card on the desk";
    if (!f.choying) return "Follow the yellow-arrow sign to Choying";
    if (!f.thapa) return "Ask Thapa about the second clue";
    if (!f.sarika) return "Visit Sarika's shop for the paper clue";
    if (!f.bench) return "Take the tea to the bench and read the postcard";
    if (!f.joe) return "Find Joe near the viewpoint road";
    if (!f.asmita) return "Return to Development Area and find Asmita";
    if (!f.invited) return "Check your phone";
    if (!f.finaleStarted) return "Follow the signs EAST to the viewpoint";
    if (!f.candles) return "Make a wish at the cake";
    if (f.candles) return "Talk to Nik when you're ready";
    return "Happy birthday, Roshika.";
  }

  var intro = [
    { bg: "black" }, { wait: 500 }, { say: "GANGTOK, SIKKIM", who: "" }, { say: "DEVELOPMENT AREA", who: "" }, { wait: 350 },
    { say: "30 NOVEMBER 2026", who: "" }, { say: "ROSHIKA'S BIRTHDAY", who: "" },
    { say: "The judicial-services notebooks are still closed.", who: "" },
    { say: "Mid-February is when Roshika promised herself she would begin.", who: "" },
    { say: "Today is for being twenty-something, a little lost, and celebrated.", who: "" }, { wait: 500 },
    { say: "Somewhere in town, a small plan is already in motion.", who: "" },
    { say: "It is made by the people who make this place feel like home.", who: "" },
    { fn: function () { window.G.blackBG = false; window.G.fadeA = 1; } }, { fade: { from: 1, to: 0, dur: 700 } }, { music: "home" }
  ];

  function phoneSteps() { return [
    { sfx: "phone" }, { say: "New message", who: "PHONE", col: C.phone }, { say: "Happy birthday, baby.", who: "NIK", col: C.nik },
    { say: "Thank you. You remembered before I had coffee.", who: "ROSHIKA", col: C.roshika }, { say: "Also: no law notes today.", who: "NIK", col: C.nik },
    { say: "They are not law notes. They are a very intimidating empty notebook.", who: "ROSHIKA", col: C.roshika }, { say: "Mid-February. That was the deal. Today, take a proper day off.", who: "NIK", col: C.nik },
    { say: "Fine. One day off.", who: "ROSHIKA", col: C.roshika }, { say: "Good. Start with the yellow arrow outside. Trust the process.", who: "NIK", col: C.nik },
    { say: "That sounds suspiciously like a plan.", who: "ROSHIKA", col: C.roshika }, { say: "Maybe. Go see Choying.", who: "NIK", col: C.nik },
    { flag: "phoneShown" }, { toast: "NEW LEAD: Follow the yellow-arrow sign" }
  ]; }
  function groupSteps() { return [
    { sfx: "phone" }, { say: "Development Area Gang — 4 new messages", who: "PHONE", col: C.phone },
    { say: "Clue trail complete. Viewpoint, 7 PM. Come alone, Roshika.", who: "ASMITA", col: C.asmita }, { say: "And please follow the signs. We made them for a reason.", who: "SARIKA", col: C.sarika },
    { say: "The signs are actually very good.", who: "THAPA", col: C.thapa }, { say: "They are extremely obvious.", who: "JOE", col: C.joe },
    { say: "I have many questions.", who: "ROSHIKA", col: C.roshika }, { say: "Save them for the hill. And bring your brave face.", who: "NIK", col: C.nik },
    { flag: "invited" }, { music: "cozy" }, { toast: "OBJECTIVE: Head EAST to the viewpoint" }
  ]; }

  var QUIZ = { law: { title: "THE QUIET-ROOM QUIZ", pass: 3, qs: [
    { q: "Which Beatles song begins with the words 'Here comes the...' ?", opts: ["Sun", "Moon", "Train", "Birthday"], a: 0, ok: "Sun. A solid beginning.", no: "The sun. A better answer than more overthinking." },
    { q: "Which small thing can make an ordinary day feel like home?", opts: ["A timetable", "A familiar voice", "A courtroom", "A speech"], a: 1, ok: "Exactly. The small things count.", no: "A familiar voice. The small things count." },
    { q: "When does Roshika begin judicial-services preparation?", opts: ["Tomorrow", "Tonight", "Mid-February 2027", "Never"], a: 2, ok: "Correct. The calendar is not a moral failure.", no: "Mid-February 2027. Today is off-duty." },
    { q: "The best birthday instruction is...", opts: ["Do everything perfectly", "Answer every message", "Take the day as it comes", "Make a five-year plan"], a: 2, ok: "Correct. Very difficult. Very necessary.", no: "Take the day as it comes." },
    { q: "When a birthday plan gets suspiciously organised, Roshika should...", opts: ["Enjoy it", "Start a court case", "Hide under the blanket", "Make a timetable"], a: 0, ok: "Correct. Let people be kind to you.", no: "Enjoy it. Let people be kind to you." }
  ] } };
  function quizResult(score) { return [
    { say: score + "/5.", who: "ROSHIKA", col: C.roshika }, { say: score >= 4 ? "You still remember more than you think." : "Not perfect. Still yours.", who: "ROSHIKA", col: C.roshika },
    { say: "Okay. Birthday mission accepted.", who: "ROSHIKA", col: C.roshika }, { flag: "woke" }, { sfx: "quest" }, { toast: "TASK COMPLETE: Opened the first clue" }
  ]; }

  var finale = [
    { sfx: "fanfare" }, { say: "SURPRISE!", who: "EVERYONE", col: C.all }, { say: "Happy birthday, Roshika!", who: "CHOYING", col: C.choying },
    { say: "You followed every sign. We were beginning to worry about the last one.", who: "SARIKA", col: C.sarika }, { say: "The last one was uphill. That was hostile design.", who: "ROSHIKA", col: C.roshika },
    { say: "But you made it. That was the point.", who: "JOE", col: C.joe }, { say: "And every clue arrived intact. Mostly because Sarika took charge of the important parts.", who: "THAPA", col: C.thapa },
    { say: "One more person had a very specific idea about the whole thing.", who: "ASMITA", col: C.asmita }, { fade: { from: 0, to: 1, dur: 450 } },
    { spawn: { id: "nik", sprite: "nik", x: 10, y: 4, dir: "down" } }, { wait: 350 }, { fade: { from: 1, to: 0, dur: 450 } }, { walk: { id: "nik", path: [[10, 5], [10, 6]], speed: 3.2 } },
    { say: "Happy birthday, Roshika.", who: "NIK", col: C.nik }, { say: "You planned a whole detective story around everyone I know?", who: "ROSHIKA", col: C.roshika },
    { say: "Around the little pieces of your world. I wanted today to feel like yours.", who: "NIK", col: C.nik }, { say: "That is annoyingly thoughtful.", who: "ROSHIKA", col: C.roshika },
    { say: "I'll take that.", who: "NIK", col: C.nik }, { flag: "finaleStarted" }, { toast: "Make a wish at the cake" }
  ];

  var letter = { head: "Roshika,", body: [
    "Happy birthday, my love. 🎂",
    "I hope this year is gentle with you, exciting in all the right ways, and full of the things that make you feel most like yourself. I hope we get to celebrate this birthday — and every birthday after it — together for years and years.",
    "I'm sorry I couldn't be there with you today. College had other plans for me and got in the way of the plans I had to see you. But I still wanted to make you something you could keep.",
    "I hope that, years from now, we can open this little game and remember this part of us: our first year together, the people around you, the streets you know by heart, and all the tiny stories that made those days ours.",
    "More than anything, I wanted it to remind you how deeply I love you — on the easy days, the messy ones, and every ordinary day in between.",
    "You deserve to be celebrated, today and always."
  ], sig: "yours always,\nNik ❤️" };
  var credits = ["ROSHIKA: THE BIRTHDAY QUEST", "", "a gift from Nik", "", "--------------------------------", "", "CAST", "", "ROSHIKA ... herself", "NIK ... the surprise", "CHOYING ... the yellow scooter", "THAPA ... keeper of the second clue", "SARIKA ... paper-clue specialist", "JOE ... the viewpoint lookout", "ASMITA ... the organiser", "AUNTY ... neighbourhood wisdom", "", "--------------------------------", "", "Made with ❤️ by Nik", "30 November 2026", "", "HAPPY BIRTHDAY, ROSHIKA", "", "", "press ENTER to play again"];

  var homeScripts = {
    table: function () { var f = window.G.flags; if (!f.woke) return [{ say: "An empty notebook, a February calendar page, and a folded birthday card.", who: "ROSHIKA", col: C.roshika }, { say: "Mid-February is for preparation. Today is not for proving anything.", who: "ROSHIKA", col: C.roshika }, { say: "The card says: 'Four people, four little clues. Start where the scooter is yellow.'", who: "NOTE", col: C.note }, { say: "There is a tiny quiz at the bottom of the card. Very Nik.", who: "ROSHIKA", col: C.roshika }, { quiz: "law" }]; return [{ say: "The desk can wait. The February calendar has not moved.", who: "ROSHIKA", col: C.roshika }]; },
    bed: function () { return [{ say: "The bed makes a convincing case for staying in.", who: "ROSHIKA", col: C.roshika }]; },
    shelf: function () { return [{ say: "Beatles CDs, a tangled charger, and one photo that should probably be framed properly.", who: "ROSHIKA", col: C.roshika }, { say: "A good shelf: slightly chaotic, but familiar.", who: "ROSHIKA", col: C.roshika }]; },
    photos: function () { return [{ say: "A tiny photo wall: familiar faces, familiar hills, and a few good days worth keeping.", who: "ROSHIKA", col: C.roshika }]; },
    guitar: function () { var f = window.G.flags; if (!f.woke) return [
      { say: "My guitar. Slightly out of tune, but still mine.", who: "ROSHIKA", col: C.roshika }, { say: "Maybe I'll pick it up again soon.", who: "ROSHIKA", col: C.roshika }
    ]; return [{ say: "The guitar is still there, waiting without any drama.", who: "ROSHIKA", col: C.roshika }]; },
    window: function () { return [{ say: "Mist over Gangtok, and a yellow arrow pointing down the lane.", who: "ROSHIKA", col: C.roshika }]; }
  };
  var streetScripts = {
    choying: function () { var f = window.G.flags; if (!f.choying) return [
      { say: "There she is. Birthday detective.", who: "CHOYING", col: C.choying }, { say: "You knew about the card on my desk.", who: "ROSHIKA", col: C.roshika },
      { say: "I knew you would find it. Nik asked us to make sure you actually left the house.", who: "CHOYING", col: C.choying }, { say: "That is a fair concern.", who: "ROSHIKA", col: C.roshika },
      { say: "Before the clue: Diya texted me again.", who: "CHOYING", col: C.choying },
      { say: "Choying, please do not start on my birthday.", who: "ROSHIKA", col: C.roshika },
      { say: "I know, I know. It is just weird. I left something steady to go back to something complicated.", who: "CHOYING", col: C.choying },
      { say: "You do not need me to validate that decision. You need to be honest with yourself.", who: "ROSHIKA", col: C.roshika },
      { say: "Fair. That was a very Roshika answer.", who: "CHOYING", col: C.choying },
      { say: "Birthday rule: no Diya analysis. Not today.", who: "ROSHIKA", col: C.roshika },
      { say: "Deal. I can be normal for one clue.", who: "CHOYING", col: C.choying },
      { say: "Your next clue is with Thapa. He is by the bike, pretending the route is a secret mission.", who: "CHOYING", col: C.choying }, { say: "Also, when you feel like it, we can do a slow scooty lesson. No pressure today.", who: "CHOYING", col: C.choying },
      { say: "Slow sounds good.", who: "ROSHIKA", col: C.roshika }, { flag: "choying" }, { sfx: "quest" }, { toast: "CLUE 1: Thapa has the next direction" }
    ]; return [{ say: "Thapa is near the bike. The blue-arrow sign agrees with me.", who: "CHOYING", col: C.choying }]; },
    thapa: function () { var f = window.G.flags; if (!f.thapa) return [
      { say: "Roshika. I have been entrusted with a very important folded piece of paper.", who: "THAPA", col: C.thapa }, { say: "That sounds dangerous in your hands.", who: "ROSHIKA", col: C.roshika },
      { say: "It is completely safe. See? Still folded.", who: "THAPA", col: C.thapa }, { say: "The paper says: 'Find the person with tea, biscuits, and no patience for drama.'", who: "THAPA", col: C.thapa },
      { say: "Sarika.", who: "ROSHIKA", col: C.roshika }, { say: "Exactly. The shop is down the road. I put up the blue sign in case the poetry was too much.", who: "THAPA", col: C.thapa },
      { say: "Also, I saw Choying talking about Diya again. It is strange watching him walk back into that situation.", who: "THAPA", col: C.thapa },
      { say: "I know. But I told him I am not doing Diya talk today.", who: "ROSHIKA", col: C.roshika },
      { say: "Good. It is his mess to understand. We can just be around if he needs us.", who: "THAPA", col: C.thapa },
      { say: "Exactly. Now give me the clue before this becomes another discussion.", who: "ROSHIKA", col: C.roshika },
      { say: "You made the signs?", who: "ROSHIKA", col: C.roshika }, { say: "I held the tape. Asmita did the writing. Important distinction.", who: "THAPA", col: C.thapa },
      { say: "That explains why they are legible.", who: "ROSHIKA", col: C.roshika }, { say: "I accept this compliment with grace.", who: "THAPA", col: C.thapa },
      { say: "The sign is doing excellent work.", who: "ROSHIKA", col: C.roshika }, { flag: "thapa" }, { sfx: "quest" }, { toast: "CLUE 2: Follow the blue arrow to Sarika" }
    ]; return [{ say: "The blue arrow, Roshika. It is confidently pointing to the road.", who: "THAPA", col: C.thapa }]; },
    asmita: function () { var f = window.G.flags; if (!f.joe) return [{ say: "Not yet. Go find the hill philosopher first.", who: "ASMITA", col: C.asmita }]; if (!f.asmita) return [
      { say: "There you are. I was beginning to think Joe had recruited you into a debate.", who: "ASMITA", col: C.asmita },
      { say: "He was very reasonable today. It was unsettling.", who: "ROSHIKA", col: C.roshika },
      { say: "Good. Then you earned the final envelope.", who: "ASMITA", col: C.asmita },
      { say: "Please tell me it is not another riddle about a hill.", who: "ROSHIKA", col: C.roshika },
      { say: "No riddle. Just a little reminder to wear something warm and come to the viewpoint at seven.", who: "ASMITA", col: C.asmita },
      { say: "You have all been suspiciously organised.", who: "ROSHIKA", col: C.roshika },
      { say: "We had a spreadsheet. I will deny that if anyone asks.", who: "ASMITA", col: C.asmita },
      { say: "That explains everything.", who: "ROSHIKA", col: C.roshika },
      { flag: "asmita" }, { sfx: "quest" }, { toast: "FINAL CLUE: Check your phone" }
    ]; return [{ say: "Warm layer, viewpoint, seven. You have all the information now.", who: "ASMITA", col: C.asmita }]; },
    aunty: function () { return [{ say: "Aaja birthday ho, Roshika?", who: "AUNTY", col: C.aunty }, { say: "Ho, aunty. Just going out for a little while.", who: "ROSHIKA", col: C.roshika }, { say: "Ramrari janu. Keep the house lively, hai.", who: "AUNTY", col: C.aunty }, { say: "I will. Thank you, aunty.", who: "ROSHIKA", col: C.roshika }]; },
    asmita_door: function () { return [{ say: "A note: 'No peeking. Viewpoint at 7. — Asmita'", who: "NOTE", col: C.note }]; },
    choying_door: function () { return [{ say: "Choying's door is shut. For once, the lane is quieter than his scooter.", who: "ROSHIKA", col: C.roshika }]; },
    home_door: function () { return [{ say: "The cosy little room can wait. There is a clue trail outside.", who: "ROSHIKA", col: C.roshika }]; },
    sign: function () { return [{ say: "YELLOW ARROW → CHOYING'S SCOOTER", who: "SIGN", col: C.note }, { say: "At least somebody made this easy.", who: "ROSHIKA", col: C.roshika }]; },
    route_sign: function () { return [{ say: "BLUE ARROW ↓ GANGTOK ROAD / SARIKA'S SHOP", who: "SIGN", col: C.note }]; },
    scooter: function () { return [{ say: "Choying's yellow scooty. It shines brighter than the sun itself.", who: "ROSHIKA", col: C.roshika }]; }
  };
  var roadScripts = {
    sarika: function () { var f = window.G.flags; if (!f.sarika) return [
      { say: "You found the shop. Tea or an energy drink?", who: "SARIKA", col: C.sarika }, { say: "Tea. It is my birthday and I am trying to make responsible choices.", who: "ROSHIKA", col: C.roshika },
      { say: "Good. Sit for one minute, then. You look like you have been sent on errands by a committee.", who: "SARIKA", col: C.sarika }, { say: "That is exactly what happened.", who: "ROSHIKA", col: C.roshika },
      { say: "Here. Biscuit, tea, and your clue. No fuss.", who: "SARIKA", col: C.sarika }, { say: "'Ask the person who treats every hill like a sermon.' That has to be Joe.", who: "ROSHIKA", col: C.roshika },
      { say: "Near the viewpoint road. There is a green sign now, before anyone complains.", who: "SARIKA", col: C.sarika }, { say: "You all know me too well.", who: "ROSHIKA", col: C.roshika },
      { say: "Only the obvious things: you love The Beatles and notice every small detail.", who: "SARIKA", col: C.sarika },
      { say: "You also rarely give yourself an easy day when life gets crowded.", who: "SARIKA", col: C.sarika },
      { say: "That was very accurately said for someone handing me a biscuit.", who: "ROSHIKA", col: C.roshika },
      { say: "The biscuit is doing emotional support work. Let it.", who: "SARIKA", col: C.sarika },
      { flag: "sarika" }, { sfx: "quest" }, { toast: "CLUE 3: Follow the green arrow to Joe" }
    ]; return [{ say: "Take the tea with you if you like. The green arrow is by the bench.", who: "SARIKA", col: C.sarika }]; },
    joe: function () { var f = window.G.flags; if (!f.bench) return [{ say: "Sarika said you have tea. The bench is right there; take five minutes first.", who: "JOE", col: C.joe }]; if (!f.joe) return [
      { say: "Happy birthday, Roshika. You look like someone has been sending you in circles.", who: "JOE", col: C.joe }, { say: "They call it a clue trail. I call it cardio.", who: "ROSHIKA", col: C.roshika },
      { say: "Fair. Your last clue is simple: go up to the viewpoint at seven and let people do something kind for you.", who: "JOE", col: C.joe }, { say: "That is not a clue. That is very direct.", who: "ROSHIKA", col: C.roshika },
      { say: "I prefer direct. The hill is already complicated enough.", who: "JOE", col: C.joe }, { say: "You are right about that.", who: "ROSHIKA", col: C.roshika },
      { say: "Also, before you disappear: my dad says his chamber is open whenever you want to see how things work.", who: "JOE", col: C.joe },
      { say: "Tell him I appreciate it. But I am starting my own preparation in February, slowly and properly.", who: "ROSHIKA", col: C.roshika },
      { say: "Fair. I will not ask again tonight.", who: "JOE", col: C.joe },
      { say: "That is a birthday gift in itself.", who: "ROSHIKA", col: C.roshika },
      { say: "And when you are ready, make time for the things you miss. No audience required.", who: "JOE", col: C.joe }, { say: "I'll try.", who: "ROSHIKA", col: C.roshika },
      { say: "Trying counts. Not everything has to become useful to be worth keeping.", who: "JOE", col: C.joe },
      { say: "You have been rehearsing that sentence, haven't you?", who: "ROSHIKA", col: C.roshika },
      { say: "A little. It felt like a birthday sentence.", who: "JOE", col: C.joe },
      { flag: "joe" }, { sfx: "quest" }, { toast: "CLUE 4: The viewpoint is ready" }
    ]; return [{ say: "The viewpoint is east. The green sign is less poetic than me, but accurate.", who: "JOE", col: C.joe }]; },
    sign: function () { return [{ say: "GREEN ARROW → VIEWPOINT / 7 PM", who: "SIGN", col: C.note }, { say: "Finally, an arrow with a destination.", who: "ROSHIKA", col: C.roshika }]; },
    bench: function () { var f = window.G.flags; if (!f.sarika) return [{ say: "The thinking bench. Today, the thinking can wait until after tea.", who: "ROSHIKA", col: C.roshika }]; if (!f.bench) return [
      { say: "A quiet bench, a warm cup of tea, and a postcard tucked under the saucer.", who: "ROSHIKA", col: C.roshika },
      { say: "'For the person who carries everyone else's thoughts: you are allowed to put yours down for a minute.'", who: "NOTE", col: C.note },
      { say: "That is unfairly accurate.", who: "ROSHIKA", col: C.roshika },
      { say: "On the back: 'Joe has the next direction. Let him be direct for once.'", who: "NOTE", col: C.note },
      { say: "Now that sounds like all of them.", who: "ROSHIKA", col: C.roshika },
      { flag: "bench" }, { sfx: "quest" }, { toast: "QUIET MOMENT: Find Joe" }
    ]; return [{ say: "The tea is almost finished. The postcard stays tucked safely in your pocket.", who: "ROSHIKA", col: C.roshika }]; },
    shop: function () { return [{ say: "SARIKA'S GENERAL STORE — TEA, BISCUITS, AND GOOD SENSE", who: "SIGN", col: C.note }]; }
  };
  var viewpointScripts = {
    cake: function () { var f = window.G.flags; if (!f.finaleStarted) return [{ say: "A cake with 'ROSHIKA' on it. That is not subtle.", who: "ROSHIKA", col: C.roshika }]; if (!f.candles) return [{ sfx: "blow" }, { confetti: true }, { wait: 700 }, { say: "Make a wish.", who: "ASMITA", col: C.asmita }, { say: "I think I have one.", who: "ROSHIKA", col: C.roshika }, { flag: "candles" }, { music: "birthday" }, { sfx: "fanfare" }, { toast: "Take a moment. Talk to Nik when you're ready." }]; return [{ say: "The cake is getting smaller, the lights are warm, and nobody seems in a hurry to leave.", who: "ROSHIKA", col: C.roshika }]; },
    banner: function () { return [{ say: "HAPPY BIRTHDAY, ROSHIKA — hand-painted, slightly crooked, perfect.", who: "ROSHIKA", col: C.roshika }]; },
    choying: function () { return [{ say: window.G.flags.candles ? "Good cake, good view, no scooter repairs. A perfect evening." : "The scooter made it up the hill. I did too. Huge day.", who: "CHOYING", col: C.choying }]; }, thapa: function () { return [{ say: window.G.flags.candles ? "I am taking credit for the route. Not the uphill bit." : "I was in charge of directions. Nobody got lost, mostly.", who: "THAPA", col: C.thapa }]; },
    sarika: function () { return [{ say: window.G.flags.candles ? "Stay for the last slice. That is an instruction, not a suggestion." : "Cake first. Questions after.", who: "SARIKA", col: C.sarika }]; }, joe: function () { return [{ say: window.G.flags.candles ? "Some evenings do not need to become anything else. This one is enough." : "Look at that view. Worth every signboard.", who: "JOE", col: C.joe }]; },
    asmita: function () { return [{ say: window.G.flags.candles ? "See? The spreadsheet was worth it." : "You arrived exactly when we needed you to. Obviously.", who: "ASMITA", col: C.asmita }]; }, nik: function () { return window.G.flags.candles ? [{ say: "Before the evening ends, I made you one last thing.", who: "NIK", col: C.nik }, { letter: true }, { memory: true }, { credits: true }] : [{ say: "No pressure. Tonight is enough.", who: "NIK", col: C.nik }]; }
  };
  var triggers = [{ id: "phone", when: function () { var f = window.G.flags; return !!f.woke && !f.phoneShown; }, steps: phoneSteps }, { id: "groupchat", when: function () { var f = window.G.flags; return !!f.choying && !!f.thapa && !!f.sarika && !!f.joe && !!f.asmita && !f.invited; }, steps: groupSteps }];
  window.STORY = { intro: intro, objective: objective, quiz: QUIZ, quizResult: quizResult, finale: finale, letter: letter, credits: credits, triggers: triggers, scripts: { home: homeScripts, street: streetScripts, road: roadScripts, viewpoint: viewpointScripts }, colors: C };
})();
