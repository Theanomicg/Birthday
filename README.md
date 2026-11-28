# ROSHIKA: The Birthday Quest

A small 8-bit birthday adventure — a gift from Nik.

Follow a signposted clue trail through Development Area, reconnect with
Roshika's guitar and Beatles records, and make your way to a birthday surprise
at the Gangtok viewpoint.

## Play

Open `index.html` in a modern browser. There is no build step and all game
assets are local, so it is ready for GitHub Pages at:

`https://theanomicg.github.io/Birthday/`

## Controls

| Key | Action |
| --- | --- |
| Arrow keys / WASD | Move |
| Z / Enter / Space | Talk, confirm, advance dialogue |
| X / Esc | Task list |
| Shift | Run |

The complete trail takes about 10–12 minutes. Choices do not lock players out
of the story.

## Music

The game includes lightweight built-in chiptune music. Optional local tracks
can replace it automatically:

```text
music/
  cozy.mp3      exploration theme
  birthday.mp3  finale theme
```

`.mp3`, `.ogg`, `.m4a`, and `.wav` are supported. If the files are absent, the
built-in music plays instead.

## Development

Run `node tools/check.js` to validate maps and story scripts. Pixel art can be
regenerated with `python tools/gen_tiles.py` and `python tools/gen_sprites.py`
(Pillow required).

Happy birthday, Roshika — from Nik.
