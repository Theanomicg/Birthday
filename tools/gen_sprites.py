"""Generate overworld character sprites (16x24) for the birthday RPG.

Skins are pixel-art re-creations based on the two uploaded photos:
  - Roshika: shoulder-length dark wavy hair, all-black outfit, silver watch
  - Nik: dark wavy hair with fringe, black turtleneck, beige pants
Other friends fit the Gangtok cast.

Sheet layout per character (8 frames, 16x24 each):
  [D0 D1 U0 U1 L0 L1 R0 R1]  -> 128x24 PNG
Rows: 0-10 head, 11-17 body, 18-23 legs. Sprite feet sit at row 23.
"""
from PIL import Image, ImageDraw
import os

W, H = 16, 24
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "sprites")
os.makedirs(OUT, exist_ok=True)

def blank():
    return ["."] * 16

def fill(r, x0, x1, ch):
    for x in range(x0, x1 + 1):
        r[x] = ch

def rowstr(r):
    s = "".join(r)
    assert len(s) == 16, s
    return s

def pal(hair, skin, top, top2, bottom, bottom2, shoe, accent, accent2, special):
    return {
        "0": (18, 16, 18),
        "1": hair[0], "2": hair[1], "3": hair[2],
        "4": skin[0], "5": skin[1],
        "6": (28, 22, 24), "7": (245, 242, 236),
        "8": top, "9": top2,
        "a": bottom, "b": bottom2,
        "c": shoe, "d": accent, "e": accent2, "f": special,
    }

DARK_HAIR = ((26, 20, 18), (46, 35, 28), (66, 50, 41))
BROWN_SKIN = ((196, 138, 92), (162, 108, 70))
TAN_SKIN = ((176, 122, 80), (144, 96, 62))

# ------------------------------------------------------- head templates
# rows 0-4 (hair silhouette), built per style
def hair_top(style):
    rows = []
    r = blank(); fill(r, 6, 9, "0"); rows.append(rowstr(r))
    r = blank(); fill(r, 4, 11, "0"); fill(r, 5, 10, "1"); rows.append(rowstr(r))
    r = blank(); fill(r, 3, 12, "0"); fill(r, 4, 11, "1"); rows.append(rowstr(r))
    if style == "volume":  # Asmita: extra-wide hair
        r = blank(); fill(r, 2, 13, "0"); fill(r, 3, 12, "1")
        r[6] = "2"; r[10] = "2"; rows.append(rowstr(r))
        r = blank(); fill(r, 2, 13, "0"); fill(r, 3, 12, "1"); rows.append(rowstr(r))
    elif style == "beanie":  # Thapa
        r = blank(); fill(r, 2, 13, "0"); fill(r, 3, 12, "d"); rows.append(rowstr(r))
        r = blank(); fill(r, 2, 13, "0"); fill(r, 3, 12, "d")
        r[4] = "e"; r[5] = "e"; r[6] = "e"; rows.append(rowstr(r))  # beanie brim shade
    else:
        r = blank(); fill(r, 2, 13, "0"); fill(r, 3, 12, "1")
        r[6] = "2"; r[10] = "2"; rows.append(rowstr(r))
        r = blank(); fill(r, 2, 13, "0"); fill(r, 3, 12, "1"); rows.append(rowstr(r))
    return rows

def face_row(pattern):
    assert len(pattern) == 8, pattern
    return "..01" + pattern + "10.."

FACE_DOWN = [
    face_row("44444444"),   # r5 forehead
    face_row("46644664"),   # r6 eyes
    face_row("46644664"),   # r7 eyes
    face_row("44445444"),   # r8 nose
    face_row("44466444"),   # r9 mouth
    face_row("44444444"),   # r10 chin
]

FACE_UP = [face_row("11111111") for _ in range(6)]

def head_down(style):
    return hair_top(style) + FACE_DOWN

def head_up(style):
    return hair_top(style) + FACE_UP

def head_side(style):
    """Right-facing profile."""
    rows = []
    r = blank(); fill(r, 6, 9, "0"); rows.append(rowstr(r))
    r = blank(); fill(r, 4, 11, "0"); fill(r, 5, 10, "1"); rows.append(rowstr(r))
    r = blank(); fill(r, 3, 12, "0"); fill(r, 4, 11, "1"); rows.append(rowstr(r))
    if style == "volume":
        r = blank(); fill(r, 2, 13, "0"); fill(r, 3, 12, "1"); rows.append(rowstr(r))
        r = blank(); fill(r, 2, 13, "0"); fill(r, 3, 12, "1"); rows.append(rowstr(r))
    elif style == "beanie":
        r = blank(); fill(r, 2, 13, "0"); fill(r, 3, 12, "d"); rows.append(rowstr(r))
        r = blank(); fill(r, 2, 13, "0"); fill(r, 3, 12, "d")
        r[4] = "e"; r[5] = "e"; rows.append(rowstr(r))
    else:
        r = blank(); fill(r, 2, 13, "0"); fill(r, 3, 12, "1")
        r[6] = "2"; rows.append(rowstr(r))
        r = blank(); fill(r, 2, 13, "0"); fill(r, 3, 12, "1"); rows.append(rowstr(r))
    # profile face rows: back outline x2, hair x3..x7, face x8..x12, front outline x13
    def srow(hair_end, face_pat, front="0"):
        r = blank()
        r[2] = "0"
        fill(r, 3, hair_end, "1")
        fill(r, 8, 12, "4")
        for i, ch in enumerate(face_pat):
            r[8 + i] = ch
        r[13] = front
        return rowstr(r)
    # r5 hairline (fringe over forehead)
    r = blank(); r[2] = "0"; fill(r, 3, 10, "1"); fill(r, 11, 12, "4"); r[13] = "0"
    rows.append(rowstr(r))
    rows.append(srow(7, "446644"))   # eye upper (x8..x13 replaced partially)
    rows.append(srow(7, "446644"))   # eye lower
    # nose row with bump to x14
    r = blank(); r[2] = "0"; fill(r, 3, 7, "1"); fill(r, 8, 13, "4"); r[14] = "0"
    rows.append(rowstr(r))
    r = blank(); r[2] = "0"; fill(r, 3, 7, "1"); fill(r, 8, 12, "4"); r[11] = "6"
    rows.append(rowstr(r))          # mouth
    r = blank(); r[2] = "0"; fill(r, 3, 7, "1"); fill(r, 8, 12, "4"); r[13] = "0"
    rows.append(rowstr(r))          # chin
    return rows

# ------------------------------------------------------- body templates
def body_down(style, opts):
    rows = ["." * 16 for _ in range(13)]  # rows 11..23
    hi = opts.get("high_neck", False)
    neck = "8" if hi else "4"
    # r11 neck + shoulders
    r = blank(); r[2] = "0"; fill(r, 3, 12, "8"); r[6] = neck; r[7] = neck
    r[8] = neck; r[9] = neck; r[13] = "0"
    rows[0] = rowstr(r)
    # r12 shoulders/chest with arms
    r = blank(); r[2] = "0"; fill(r, 3, 4, "9"); fill(r, 5, 10, "8")
    fill(r, 11, 12, "9"); r[13] = "0"
    rows[1] = rowstr(r)
    # r13 chest
    r = blank(); r[2] = "0"; fill(r, 3, 4, "9"); fill(r, 5, 10, "8")
    fill(r, 11, 12, "9"); r[13] = "0"
    if opts.get("has_cross"):
        r[7] = "d"; r[6] = "d"; r[8] = "d"   # crossbar
    rows[2] = rowstr(r)
    # r14 chest lower
    r = blank(); r[2] = "0"; fill(r, 3, 4, "9"); fill(r, 5, 10, "8")
    fill(r, 11, 12, "9"); r[13] = "0"
    if opts.get("has_cross"):
        r[7] = "d"
    rows[3] = rowstr(r)
    # r15 waist / belt
    r = blank(); r[2] = "0"; fill(r, 3, 12, "9"); r[13] = "0"
    if opts.get("has_bag"):
        r[11] = "d"; r[12] = "d"
    rows[4] = rowstr(r)
    # r16 hips
    r = blank(); r[2] = "0"; fill(r, 3, 4, "9"); fill(r, 5, 10, "8")
    fill(r, 11, 12, "9"); r[13] = "0"
    if opts.get("has_bag"):
        r[12] = "d"
    rows[5] = rowstr(r)
    # r17 hands
    r = blank(); r[2] = "0"; r[3] = "9"; r[4] = "4"; fill(r, 5, 10, "8")
    r[11] = "4"; r[12] = "9"; r[13] = "0"
    if opts.get("has_watch"):
        r[4] = "d"
    if opts.get("has_bag"):
        r[12] = "d"
    rows[6] = rowstr(r)
    # legs r18..r23
    if style in ("skirt", "dress"):
        r = blank(); r[2] = "0"; fill(r, 3, 12, "a"); r[13] = "0"
        rows[7] = rowstr(r)   # skirt hem
        for i in (8, 9, 10):
            r = blank(); r[2] = "0"; r[3] = "0"
            fill(r, 4, 6, "4"); fill(r, 9, 11, "4"); r[7] = "0"; r[8] = "0"
            r[12] = "0"; r[13] = "0"
            rows[i] = rowstr(r)
        for i in (11, 12):
            r = blank(); r[3] = "0"; fill(r, 4, 6, "c"); r[7] = "0"
            r[8] = "0"; fill(r, 9, 11, "c"); r[12] = "0"
            rows[i] = rowstr(r)
    else:
        r = blank(); r[2] = "0"; fill(r, 3, 12, "a"); r[13] = "0"
        rows[7] = rowstr(r)   # hips
        r = blank(); r[2] = "0"; fill(r, 3, 6, "a"); fill(r, 9, 12, "a"); r[13] = "0"
        rows[8] = rowstr(r)   # upper legs (gap x7,x8)
        r = blank(); r[2] = "0"; r[3] = "a"; fill(r, 4, 6, "b")
        fill(r, 9, 11, "b"); r[12] = "a"; r[13] = "0"
        rows[9] = rowstr(r)
        rows[10] = rowstr(r)
        r = blank(); r[2] = "0"; fill(r, 3, 5, "c"); r[6] = "0"
        r[9] = "0"; fill(r, 10, 12, "c"); r[13] = "0"
        rows[11] = rowstr(r)  # shoes
        rows[12] = rowstr(r)
    return rows

def body_side(style, opts):
    rows = ["." * 16 for _ in range(13)]
    hi = opts.get("high_neck", False)
    neck = "8" if hi else "4"
    # r11 shoulders (narrower: x4..x11, outline x3/x12)
    r = blank(); r[3] = "0"; fill(r, 4, 11, "8"); r[7] = neck; r[8] = neck
    r[12] = "0"
    rows[0] = rowstr(r)
    # r12..r14 torso with back arm x4, front arm x11
    for i in range(1, 4):
        r = blank(); r[3] = "0"; r[4] = "9"; fill(r, 5, 10, "8"); r[11] = "9"
        r[12] = "0"
        if i == 1 and opts.get("has_cross"):
            r[7] = "d"; r[6] = "d"; r[8] = "d"
        if i == 2 and opts.get("has_cross"):
            r[7] = "d"
        rows[i] = rowstr(r)
    # r15 belt
    r = blank(); r[3] = "0"; fill(r, 4, 11, "9"); r[12] = "0"
    if opts.get("has_bag"):
        r[10] = "d"; r[11] = "d"
    rows[4] = rowstr(r)
    # r16 hips
    r = blank(); r[3] = "0"; r[4] = "9"; fill(r, 5, 10, "8"); r[11] = "9"; r[12] = "0"
    if opts.get("has_bag"):
        r[11] = "d"
    rows[5] = rowstr(r)
    # r17 hands
    r = blank(); r[3] = "0"; r[4] = "4"; fill(r, 5, 10, "8"); r[11] = "4"; r[12] = "0"
    if opts.get("has_watch"):
        r[4] = "d"
    if opts.get("has_bag"):
        r[11] = "d"
    rows[6] = rowstr(r)
    # legs
    if style in ("skirt", "dress"):
        r = blank(); r[3] = "0"; fill(r, 4, 11, "a"); r[12] = "0"
        rows[7] = rowstr(r)
        for i in (8, 9, 10):
            r = blank(); r[3] = "0"; fill(r, 4, 6, "4"); r[7] = "0"; r[8] = "0"
            fill(r, 9, 11, "4"); r[12] = "0"
            rows[i] = rowstr(r)
        for i in (11, 12):
            r = blank(); r[3] = "0"; fill(r, 4, 6, "c"); r[7] = "0"; r[8] = "0"
            fill(r, 9, 11, "c"); r[12] = "0"
            rows[i] = rowstr(r)
    else:
        r = blank(); r[3] = "0"; fill(r, 4, 11, "a"); r[12] = "0"
        rows[7] = rowstr(r)
        r = blank(); r[3] = "0"; fill(r, 4, 7, "b"); fill(r, 8, 11, "a"); r[12] = "0"
        rows[8] = rowstr(r)
        rows[9] = rowstr(r)
        r = blank(); r[3] = "0"; fill(r, 4, 7, "c"); r[8] = "0"
        fill(r, 9, 11, "c"); r[12] = "0"
        rows[10] = rowstr(r)
        rows[11] = rowstr(r)
        r = blank(); r[3] = "0"; fill(r, 4, 7, "c"); r[8] = "0"
        fill(r, 9, 11, "c"); r[12] = "0"
        rows[12] = rowstr(r)
    return rows

# ------------------------------------------------------- per-char config
CHARS = {
    "roshika": dict(
        hair_style="normal",
        # A warm jacket and denim make the player easy to distinguish from
        # street NPCs and the dark path, while preserving her dark hair.
        pal=pal(DARK_HAIR, BROWN_SKIN, (176, 76, 104), (136, 50, 78),
                (62, 82, 120), (44, 60, 94), (38, 34, 42),
                (214, 218, 224), (170, 176, 184), (255, 255, 255)),
        style="pants",
        opts=dict(has_watch=True),
        hair_len=4, hair_extra="wave",
    ),
    "nik": dict(
        hair_style="normal",
        pal=pal(DARK_HAIR, BROWN_SKIN, (40, 40, 50), (30, 30, 38),
                (214, 202, 164), (190, 177, 140), (44, 44, 50),
                (255, 255, 255), (200, 200, 200), (255, 255, 255)),
        style="pants",
        opts=dict(high_neck=True),
        hair_len=0, hair_extra=None,
    ),
    "choying": dict(
        hair_style="normal",
        pal=pal(((42, 33, 24), (61, 49, 38), (86, 70, 54)), BROWN_SKIN,
                (70, 130, 190), (50, 100, 155), (58, 74, 107), (44, 58, 85),
                (240, 240, 240), (220, 220, 220), (190, 190, 190), (255, 255, 255)),
        style="pants", opts={},
        hair_len=0, hair_extra=None,
    ),
    "thapa": dict(
        hair_style="beanie",
        pal=pal(((31, 26, 22), (50, 42, 36), (70, 60, 52)), TAN_SKIN,
                (92, 96, 104), (72, 76, 84), (50, 54, 62), (38, 42, 48),
                (40, 42, 48), (176, 64, 64), (138, 46, 46), (255, 255, 255)),
        style="pants", opts={},
        hair_len=0, hair_extra=None,
    ),
    "sarika": dict(
        hair_style="normal",
        pal=pal(DARK_HAIR, BROWN_SKIN, (216, 110, 158), (180, 85, 130),
                (48, 48, 56), (36, 36, 44), (124, 50, 66),
                (240, 200, 90), (200, 160, 60), (255, 255, 255)),
        style="pants", opts={},
        hair_len=3, hair_extra="tail",
    ),
    "joe": dict(
        hair_style="normal",
        pal=pal(((36, 28, 22), (55, 44, 35), (78, 63, 49)), TAN_SKIN,
                (240, 238, 230), (214, 212, 202), (64, 70, 84), (50, 55, 66),
                (44, 44, 48), (232, 196, 81), (200, 170, 60), (255, 255, 255)),
        style="pants", opts=dict(has_cross=True),
        hair_len=0, hair_extra=None,
    ),
    "asmita": dict(
        hair_style="volume",
        pal=pal(DARK_HAIR, BROWN_SKIN, (134, 86, 186), (108, 68, 156),
                (134, 86, 186), (108, 68, 156), (206, 170, 80),
                (214, 178, 84), (180, 146, 60), (255, 255, 255)),
        style="dress", opts=dict(has_bag=True),
        hair_len=6, hair_extra="wave",
    ),
    "aunty": dict(
        hair_style="normal",
        pal=pal(((60, 52, 46), (90, 80, 72), (120, 110, 100)), TAN_SKIN,
                (222, 186, 96), (192, 158, 76), (54, 134, 102), (40, 108, 80),
                (70, 54, 40), (240, 240, 240), (200, 200, 200), (255, 255, 255)),
        style="skirt", opts={},
        hair_len=1, hair_extra=None,
    ),
}

def overlay_hair(rows, name, spec, view):
    """Long hair falling past the head."""
    ln = spec["hair_len"]
    extra = spec["hair_extra"]
    if ln <= 0 and extra != "tail":
        return
    for i in range(ln):
        ri = 11 + i
        if ri >= H:
            break
        r = list(rows[ri])
        if view in ("down", "up"):
            if r[2] == "0" or r[3] != ".":
                pass
            # place hair at x3 / x12 when those are body pixels
            if view == "down":
                r[3] = "1"; r[12] = "1"
                if extra == "wave" and i % 2 == 1:
                    r[4] = "2"; r[11] = "2"
            else:
                r[3] = "1"; r[12] = "1"
                if extra == "wave" and i % 2 == 1:
                    r[4] = "2"; r[11] = "2"
        elif view == "side":
            r[4] = "1"; r[5] = "1"
            if extra == "wave" and i % 2 == 1:
                r[6] = "2"
        rows[ri] = "".join(r)
    if extra == "tail":
        for ri in range(12, 12 + ln):
            if ri < H:
                r = list(rows[ri])
                if view in ("down", "up"):
                    r[13] = "1"; r[14] = "0"
                else:
                    r[2] = "1"; r[1] = "0"
                rows[ri] = "".join(r)
    return rows

def make_frames(name, spec):
    style = spec["style"]
    opts = spec["opts"]
    hs = spec["hair_style"]
    # down
    d0 = head_down(hs) + body_down(style, opts)
    overlay_hair(d0, name, spec, "down")
    # up
    u0 = head_up(hs) + body_down(style, opts)
    overlay_hair(u0, name, spec, "up")
    # side right-facing
    s0 = head_side(hs) + body_side(style, opts)
    overlay_hair(s0, name, spec, "side")
    # walk frames
    d1 = list(d0)
    r = list(d1[23]); fill(r, 3, 5, "."); r[6] = "."; d1[23] = rowstr(r)  # left foot up
    u1 = list(u0)
    r = list(u1[23]); fill(r, 3, 5, "."); r[6] = "."; u1[23] = rowstr(r)
    # side walk: back foot lifts + front foot strides
    s1 = list(s0)
    r = list(s1[23]); fill(r, 4, 7, "."); s1[23] = rowstr(r)
    r = list(s1[22]); fill(r, 4, 6, "."); r[7] = "."; fill(r, 9, 12, "c"); r[13] = "0"
    s1[22] = rowstr(r)
    r = list(s1[21]); fill(r, 9, 12, "c"); r[13] = "0"; s1[21] = rowstr(r)
    # left = mirror of right
    l0 = [rowstr(list(reversed(r))) for r in s0]
    l1 = [rowstr(list(reversed(r))) for r in s1]
    frames = [d0, d1, u0, u1, l0, l1, s0, s1]
    for f in frames:
        assert len(f) == H, (name, len(f))
        assert all(len(r) == 16 for r in f), name
    return frames

def render_sheet(name, spec):
    frames = make_frames(name, spec)
    p = spec["pal"]
    sheet = Image.new("RGBA", (W * 8, H), (255, 0, 255, 0))
    dr = ImageDraw.Draw(sheet)
    for fi, grid in enumerate(frames):
        for y, line in enumerate(grid):
            for x, ch in enumerate(line):
                if ch in p:
                    dr.point((fi * W + x, y), fill=p[ch] + (255,))
                elif ch == ".":
                    dr.point((fi * W + x, y), fill=(255, 0, 255, 0))
    sheet.save(os.path.join(OUT, f"{name}.png"))
    return sheet

def main():
    scale = 6
    names = list(CHARS.keys())
    prev = Image.new("RGB", (W * 8 * scale + 40, (H * scale + 34) * len(names)), (40, 40, 48))
    pd = ImageDraw.Draw(prev)
    for i, name in enumerate(names):
        sheet = render_sheet(name, CHARS[name])
        big = sheet.resize((sheet.width * scale, sheet.height * scale), Image.NEAREST)
        y0 = i * (H * scale + 34)
        prev.paste(big, (0, y0 + 26))
        pd.text((4, y0 + 8), name, fill=(255, 255, 255))
    prev.save(os.path.join(OUT, "_preview.png"))
    # manifest as JS: window.SPRITE_NAMES = [...]  (sheet layout: D0 D1 U0 U1 L0 L1 R0 R1)
    js_dir = os.path.join(os.path.dirname(__file__), "..", "js")
    os.makedirs(js_dir, exist_ok=True)
    with open(os.path.join(js_dir, "sprites.js"), "w") as f:
        f.write("// generated by tools/gen_sprites.py -- do not edit\n")
        f.write("window.SPRITE_NAMES = " + repr(names).replace("'", '"') + ";\n")
        f.write("window.SPRITE_FRAME_W = 16;\n")
        f.write("window.SPRITE_FRAME_H = 24;\n")
    print("wrote", len(names), "sprites")

if __name__ == "__main__":
    main()
