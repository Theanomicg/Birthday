# ROSHIKA: The Birthday Quest

A surprise 8-bit birthday adventure — a gift from Nik 💝

An Emerald/FireRed-style mini RPG: study for a mock test, run errands through
Development Area, dodge Choying's emotional damage, survive Thapa's bike, and
follow a mysterious group chat to the viewpoint… where a birthday surprise is
waiting.

## Play

Just open **`index.html`** in any modern browser (double-click it — no install,
no build step, works offline except for the pixel font).

It's also GitHub Pages ready: every path is relative, so enabling
Pages on this repo plays it at `https://theanomicg.github.io/Birthday/`.

## Controls

| Key | Action |
| --- | --- |
| Arrow keys / WASD | Move |
| Z / Enter / Space | Talk, confirm, advance dialogue |
| X / Esc | Task list menu |
| Shift | Run |

~15 minutes end to end. Choices don't lock you out of anything — this is a
flowing story, not a collector game.

## Adding real songs (drop-in slots)

The game ships with built-in chiptune music, and has two slots where real
audio files take over automatically the moment they exist:

```
music/
  cozy.mp3      → replaces the exploration theme
  birthday.mp3  → replaces the happy-birthday finale song
```

`.mp3`, `.ogg`, `.m4a`, or `.wav` all work (first format found wins).
Drop a file in `music/` named `cozy` or `birthday` and it plays instead of
the chiptune — no code changes needed. If the file is missing, the built-in
track plays, so nothing breaks.

## Project layout

```
index.html          entry point
css/style.css       page + letter styling
js/game.js          engine: loop, movement, dialogue VM, quiz, cutscenes, render
js/story.js         all dialogue, quests, Nik's letter, credits
js/maps.js          world maps (ASCII tiles), NPCs, warps, triggers
js/audio.js         chiptune synth + drop-in music slots
js/tileset.js       generated tile manifest
js/sprites.js       generated sprite manifest
assets/tiles/       16×16 tileset PNG
assets/sprites/     16×24 walking sprites (8 characters)
tools/              Python generators for the pixel art + invariant checker
music/              drop your songs here
```

Regenerate art with `python tools/gen_tiles.py` and `python tools/gen_sprites.py`
(requires Pillow). Validate maps/story with `node tools/check.js`.

## Made with ❤️

Happy birthday, Roshi — from Nik.
