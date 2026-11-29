"""Generate the 16x16 tileset PNG for the birthday RPG."""
from PIL import Image, ImageDraw
import os

T = 16
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "tiles")
os.makedirs(OUT, exist_ok=True)

def px(d, x0, y0, grid, palette):
    """Draw a 16x16 tile from a list of strings."""
    for y, row in enumerate(grid):
        for x, ch in enumerate(row):
            if ch in palette:
                d.point((x0 + x, y0 + y), fill=palette[ch])

# ---------------------------------------------------------------- palettes
PAL = {
    # grass
    ".": (122, 190, 84),   # grass base
    ",": (106, 173, 72),   # grass shade
    "'": (140, 206, 98),   # grass light
    # road / pavement
    "#": (150, 150, 146),  # pavement
    "%": (132, 132, 128),  # pavement shade
    "&": (166, 166, 162),  # pavement light
    # dirt
    ":": (176, 143, 96),   # dirt
    ";": (156, 124, 80),   # dirt shade
    # walls
    "W": (226, 208, 176),  # wall
    "X": (203, 183, 151),  # wall shade
    "Y": (240, 226, 198),  # wall light
    "Z": (120, 100, 78),   # wood / trim
    # roof
    "R": (188, 96, 78),    # roof base
    "r": (160, 76, 60),    # roof shade
    "q": (214, 120, 96),   # roof light
    # window / glass
    "G": (146, 196, 214),  # glass
    "g": (108, 156, 178),  # glass shade
    # door
    "D": (150, 106, 62),   # door
    "d": (124, 86, 48),    # door shade
    # tree
    "T": (58, 128, 62),    # leaf
    "t": (44, 104, 50),    # leaf shade
    "u": (82, 156, 78),    # leaf light
    "B": (110, 78, 48),    # trunk
    "b": (88, 60, 36),     # trunk shade
    # fence / bench / sign
    "F": (176, 146, 96),
    "f": (150, 122, 76),
    # stone
    "S": (154, 154, 150),
    "s": (128, 128, 124),
    "v": (176, 176, 172),
    # flower
    "P": (236, 120, 160),  # pink
    "p": (250, 214, 90),   # yellow
    "o": (255, 255, 255),  # white
    # interior
    "L": (208, 176, 130),  # wood floor
    "l": (186, 154, 110),  # floor shade
    "M": (172, 138, 96),   # plank line
    "N": (232, 222, 206),  # interior wall
    "n": (212, 200, 182),  # interior wall shade
    # misc
    "K": (40, 40, 44),     # near black
    "k": (70, 70, 76),     # dark
    "1": (232, 84, 84),    # red
    "2": (84, 140, 232),   # blue
    "3": (250, 200, 70),   # yellow
    "4": (120, 90, 160),   # purple
    "5": (250, 250, 250),  # white
    "6": (90, 200, 210),   # cyan
    "7": (60, 60, 66),     # steel dark
    "8": (130, 130, 138),  # steel
    "9": (190, 190, 198),  # steel light
    # rug
    "m": (134, 54, 68),    # rug maroon
    "c": (240, 219, 170),  # rug cream
    # asphalt (road)
    "A": (104, 104, 100),  # asphalt
    "a": (88, 88, 84),     # asphalt shade
    # bedding accent
    "J": (140, 180, 240),  # light blue fold
}

def normalize(grid, name):
    """Force every row to exactly 16 chars (pad with last char, truncate extra)."""
    out = []
    for y, row in enumerate(grid):
        if len(row) < 16:
            print(f"  fix {name} row {y}: {len(row)} -> 16 (padded)")
            row = row + row[-1] * (16 - len(row))
        elif len(row) > 16:
            print(f"  fix {name} row {y}: {len(row)} -> 16 (truncated)")
            row = row[:16]
        out.append(row)
    return out

GRASS = [
    ".,.'..,.'.,.'.,'",
    "'.,.,.'.,.'.,.,.",
    ".,.'.,.',.'.,.'.",
    ".,'.,.,'.,.,'.,,",
    "'.,.'.,.'.,.'.,'",
    ".,.,.'.,.,.'.,.,",
    ".'.,.',.,.'.,.,'",
    ".,'.,.,'.,.,'.,,",
    ".,.'.,.'.,.'.,.'",
    "'.,.,'.,.,'.,.,'",
    ".,.,.'.,.,'.,.,.",
    ".'.,.',.,.,.,.,'",
    ".,'.,.,'.,.,'.,,",
    "'.,.'.,.'.,.'.,'",
    ".,.,.,.,.,.,.,.,",
    ".,.'.,.,'.,.,'.",
]

TALLGRASS = [
    ".,.'.,'.,.'.,'.,",
    "'.,T.,'.,T.,'.,.",
    ".,'.,u'.,'.,'.,'",
    "'.,.,'.,.,'.,.,'",
    ".,T.,'.,T.,'.,T.",
    "'.,'.,.,'.,'.,.,",
    ".,.,'.,.,'.,.,.'",
    "'.,T.,'.,T.,.,'.,",
    ".,'.,u'.,'.,'.,'",
    "'.,.,'.,.,'.,.,'",
    ".,T.,'.,T.,'.,T.",
    "'.,'.,.,'.,'.,.,",
    ".,.,'.,.,'.,.,.'",
    "'.,T.,'.,T.,.,'.,",
    ".,'.,.,'.,'.,.,'",
    "'.,.,.,'.,.,.,.'",
]

PATH = [
    "########&#######",
    "#&#####%####&###",
    "###&####%#&####&",
    "#%%%#&%%#%%%%#%#",
    "#&%%%%%%%%%&&%&#",
    "###%#&%%%%#%###&",
    "#&###%%%%%###&#%",
    "#%%%#%&%%%%#%%%%",
    "####&%%%%%#&###%",
    "#&%%%%%%%%%%%%&%",
    "###%#&%%%%#%#%&#",
    "#%%#%%%%%&%%###%",
    "#&%%%#%%%%%#%&#%",
    "####%%%%%#%####&",
    "#&%#&%%%%%#%&%##",
    "###%%%%%&%%%%#%#",
]

DIRT = [
    ":;:::;:;;:;:::;",
    ";::;::;::::;:::",
    "::;:;:;:::;;:;:",
    ";:;::;:;:::;:;:",
    ":::;;:;::;::;::",
    ";::;:;:;:::;::;",
    ":;;::;:;;:;:::;",
    ";:;:::;:::;;:;:",
    "::;:;:;:::;:::;",
    ";::;;::;::;:;:;",
    ":;::;:;:;:::;::",
    ";;:;:;::;:;:::;",
    ":::;:;:;;::;:;:",
    ";:;::;:;:;:::;:",
    ":;;:;:::;:;::;:",
    ";:;:;::;;::;:;:",
]

def _flowers():
    """Grass tile + three 5px blossoms (petal ring + contrasting centre)."""
    g = [list(r) for r in normalize(GRASS, "grass")]
    for cx, cy, petal, ctr in ((4, 4, "P", "p"), (11, 7, "p", "o"),
                               (7, 12, "o", "p")):
        g[cy][cx] = ctr
        for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
            g[cy + dy][cx + dx] = petal
    return ["".join(r) for r in g]


FLOWERS = _flowers()

WALL = [
    "YYYYYXYWXYWXYWXY",
    "YWXWXYWXWXYWXWXW",
    "XWXWXYWXWXYWXWXY",
    "WXYWXWXYWXWXYWXW",
    "XYWXYWXYWXYWXYWX",
    "WXWXYWXWXYWXWXWX",
    "YWXWXYWXWXYWXWXW",
    "XYWXYWXYWXYWXYWX",
    "WXWXYWXWXYWXWXYW",
    "YWXWXYWXWXYWXWXW",
    "XWXWXYWXWXYWXWXY",
    "WXYWXWXYWXWXYWXW",
    "XYWXYWXYWXYWXYWX",
    "WXWXYWXWXYWXWXWX",
    "YWXWXYWXWXYWXWXW",
    "XXXXXXXXXXXXXXXX",
]

ROOF = [
    "qqqqqqqqqqqqqqqq",
    "qRRRRRqRRRRRqRRR",
    "RRRRRRrRRRRRrRRr",
    "rrrrrrRRRRRRRRrr",
    "RqRRRrrrrrrrrrRR",
    "RRRRRqRRRRRqRRRR",
    "rrrrRRRRRRRrRRRR",
    "RqRRrrrrrrRRRRRr",
    "RRRRRqRRRRRqRRRR",
    "rrrrRRRRRRRrRRRR",
    "RqRRrrrrrrRRRRRr",
    "RRRRRqRRRRRqRRRR",
    "rrrrRRRRRRRrRRRR",
    "RqRRrrrrrrRRRRRr",
    "RRRRRqRRRRRqRRRR",
    "rrrrrrrrrrrrrrrr",
]

ROOF_EDGE = [
    "rrrrrrrrrrrrrrrr",
    "RRRRRRRRRRRRRRRR",
    "rrrrrrrrrrrrrrrr",
    "rrrrrrrrrrrrrrrr",
    "XXXXXXXXXXXXXXXX",
    "WXYWXYWXYWXYWXYW",
    "XYWXYWXYWXYWXYWX",
    "WXWXYWXWXYWXWXWX",
    "YWXWXYWXWXYWXWXW",
    "XWXWXYWXWXYWXWXY",
    "WXYWXWXYWXWXYWXW",
    "XYWXYWXYWXYWXYWX",
    "WXWXYWXWXYWXWXYW",
    "YWXWXYWXWXYWXWXW",
    "XWXWXYWXWXYWXWXY",
    "XXXXXXXXXXXXXXXX",
]

WINDOW = [
    "YYYYYXYWXYWXYWXY",
    "YWXWXYWXWXYWXWXW",
    "XWXWXYWXWXYWXWXY",
    "WXYWXWXYWXWXYWXW",
    "ZZZZZZZZZZZZZZZZ",
    "ZGGGGGGZZGGGGGGZ",
    "ZGggGGGZZGGggGGZ",
    "ZGGGGGGZZGGGGGGZ",
    "ZZZZZZZZZZZZZZZZ",
    "ZGGGGGGZZGGGGGGZ",
    "ZGGggGGZZGGggGGZ",
    "ZZZZZZZZZZZZZZZZ",
    "XYWXYWXYWXYWXYWX",
    "WXWXYWXWXYWXWXWX",
    "YWXWXYWXWXYWXWXW",
    "XXXXXXXXXXXXXXXX",
]

DOOR = [
    "YYYYYXYWXYWXYWXY",
    "YWXWXYWXWXYWXWXW",
    "XWXWXYWXWXYWXWXY",
    "WXYWZZZZZZZZWXYW",
    "XYWZDDDDDDDDZWXY",
    "WXWZDDDDDDDDZWXW",
    "YWXZDDDDDDDDZWXX",
    "XWXZDDDDDddDZWXX",
    "WXYZDDDDDDDDZWXW",
    "YWXZDDDDDD3DZWXX",
    "XWXZDDDDDDddZWXX",
    "WXYZDDDDDDDDZWXW",
    "YWXZDDDDDDDDZWXX",
    "XWXZDDDDDDDDZWXX",
    "WXYWZZZZZZZZWXYW",
    "XXXXXXXXXXXXXXXX",
]

def _tree():
    """Coherent 32x32 tree: cloud canopy, one centred trunk, seamless grass bg."""
    W = H = 32
    gr = normalize(GRASS, "grass")
    g = [[gr[y % 16][x % 16] for x in range(W)] for y in range(H)]

    # canopy = union of circular blobs -> organic cloud silhouette
    blobs = [(15.5, 12.0, 12.0), (10.0, 7.0, 6.0), (21.0, 7.0, 6.0),
             (6.0, 14.0, 7.0), (25.0, 14.0, 7.0)]
    can = [[False] * W for _ in range(H)]
    for y in range(H):
        for x in range(W):
            for cx, cy, r in blobs:
                if (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r:
                    can[y][x] = True
                    break
    # drop dangling / isolated pixels so the silhouette stays clean
    for _ in range(2):
        drop = []
        for y in range(H):
            for x in range(W):
                if not can[y][x]:
                    continue
                n = 0
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        if dx == 0 and dy == 0:
                            continue
                        if 0 <= x + dx < W and 0 <= y + dy < H and can[y + dy][x + dx]:
                            n += 1
                if n < 2:
                    drop.append((x, y))
        for x, y in drop:
            can[y][x] = False

    def edge(x, y):
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                nx, ny = x + dx, y + dy
                if not (0 <= nx < W and 0 <= ny < H and can[ny][nx]):
                    return True
        return False

    # canopy: dark rim, mid body, ONE light highlight up-left
    for y in range(H):
        for x in range(W):
            if not can[y][x]:
                continue
            if edge(x, y):
                g[y][x] = "t"
            elif ((x + 0.5 - 10.0) / 6.0) ** 2 + ((y + 0.5 - 7.0) / 4.0) ** 2 <= 1.0:
                g[y][x] = "u"
            else:
                g[y][x] = "T"

    # trunk: centred on x15.5 (straddles the tile seam), flaring at the roots
    for y in range(24, 32):
        if y <= 27:
            x0, x1 = 13, 18
        elif y <= 29:
            x0, x1 = 12, 19
        else:
            x0, x1 = 11, 20
        for x in range(x0, x1 + 1):
            g[y][x] = "b" if (x >= x1 - 1 or y == 31) else "B"

    tl = ["".join(r[:16]) for r in g[:16]]
    tr = ["".join(r[16:]) for r in g[:16]]
    bl = ["".join(r[:16]) for r in g[16:]]
    br = ["".join(r[16:]) for r in g[16:]]
    return tl, tr, bl, br

TREE_TL, TREE_TR, TREE_BL, TREE_BR = _tree()

FENCE = [
    "................",
    "....fFFFFf......",
    "...fFFFFFFf.....",
    "..fffffffffff...",
    "....fFFFFf......",
    "....fFFf........",
    "..ff.fFFf.ff....",
    "..f..fFFf..f....",
    "..f..fFFf..f....",
    "..f..fFFf..f....",
    "..f..fFFf..f....",
    "..f..fFFf..f....",
    "..f..fFFf..f....",
    "..f..fFFf..f....",
    "..ff.ff.ff.ff...",
    "................",
]

# A two-tile-wide wooden park bench.  Keeping each half separate gives the
# viewpoint a proper place to sit, rather than a chair-sized prop.
BENCH_L = [
    "................", "................", ".....ZZZZZZZZZZZ", "....ZFFFFFFFFFFF",
    "....ZFFFFFFFFFFF", ".....ZZZZZZZZZZZ", "................", "....ZZZZZZZZZZZZ",
    "...ZFFFFFFFFFFFF", "...ZFFFFFFFFFFFF", "...ZZZZZZZZZZZZZ", "....ZZZ.........",
    "....ZZZ.........", "...ZZZZ.........", "...ZZZZ.........", "................",
]
BENCH_R = [
    "................", "................", "ZZZZZZZZZZZ.....", "FFFFFFFFFFFZ....",
    "FFFFFFFFFFFZ....", "ZZZZZZZZZZZ.....", "................", "ZZZZZZZZZZZZ....",
    "FFFFFFFFFFFFZ...", "FFFFFFFFFFFFZ...", "ZZZZZZZZZZZZZ...", ".........ZZZ....",
    ".........ZZZ....", ".........ZZZZ...", ".........ZZZZ...", "................",
]

SIGN = [
    "................",
    "..ffffffffffff..",
    "..fZZZZZZZZZZf..",
    "..fZ55555555Zf..",
    "..fZ5KKKKKK5Zf..",
    "..fZ55555555Zf..",
    "..fZ5KKKKK55Zf..",
    "..fZ55555555Zf..",
    "..fZ5KKKKKK5Zf..",
    "..fZZZZZZZZZZf..",
    ".......fZf......",
    ".......fZf......",
    ".......fZf......",
    ".......fZf......",
    "......ffZff.....",
    "................",
]

ROCK = [
    "................",
    "................",
    "......ssss......",
    "....ssvvvvss....",
    "...svvvvvvvvs...",
    "..svvvvvvvvvvs..",
    "..svvSSSSSSvvs..",
    ".svvSSSSSSSSvvs.",
    ".svSSSSSSSSSSvs.",
    ".svSSSSSSSSSSvs.",
    ".svSSSSSSSSsSvs.",
    "..sSSSSSSSSSsSs.",
    "..sSSSSSSSSSSss.",
    "...sSSSSSSSSss..",
    "....ssssssss....",
    "................",
]

# ---- interior tiles
FLOOR = [
    "LLLLLLLLLLLLLLLL",
    "LLLLLLLLLLLLLLLL",
    "LLLLLLLLLLLLLLLL",
    "llllllllllllllll",
    "LLLLLLLLLLLLLLLL",
    "LLLLLLLLLLLLLLLL",
    "LLLLMLLLLLLMLLLL",
    "LLLLLLLLLLLLLLLL",
    "LLLLLLLLLLLLLLLL",
    "LLLLLLLLLLLLLLLL",
    "LLLLLLLLLLLLLLLL",
    "llllllllllllllll",
    "LLLLLLLLLLLLLLLL",
    "LLLLLLLLLLLLLLLL",
    "LLLLMLLLLLLMLLLL",
    "LLLLLLLLLLLLLLLL",
]

IWall = [
    "NNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNN",
    "nnnnnnnnnnnnnnnn",
    "NNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNN",
    "nnnnnnnnnnnnnnnn",
    "nnnnnnnnnnnnnnnn",
]

BED_T = [
    "ZZZZZZZZZZZZZZZZ",
    "Z55555555555555Z",
    "Z55oo555555oo55Z",
    "Z55555555555555Z",
    "ZZZZZZZZZZZZZZZZ",
    "2222222222222222",
    "2222222222222222",
    "22222JJJJJJ22222",
    "2222222222222222",
    "2222222222222222",
    "2222J222222J2222",
    "2222222222222222",
    "2222222222222222",
    "2222222222222222",
    "2222222222222222",
    "2222222222222222",
]

BED_B = [
    "2222222222222222",
    "2222222222222222",
    "2222222222222222",
    "2222222222222222",
    "2222J222222J2222",
    "2222222222222222",
    "2222222222222222",
    "2222222222222222",
    "2222222222222222",
    "2222222222222222",
    "2222222222222222",
    "2222222222222222",
    "2222222222222222",
    "2222222222222222",
    "ZZZZZZZZZZZZZZZZ",
    "ZZZZZZZZZZZZZZZZ",
]

TABLE = [
    "ffffffffffffffff",
    "FFFFFFFFFFFFFFFF",
    "FFFMFFFFFFFFMFFF",
    "FFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFF",
    "ffffffffffffffff",
    "fZZZZZZZZZZZZZZf",
    "LZZLLLLLLLLLLZZL",
    "LZZLLLLLLLLLLZZL",
    "LZZLLLLLLLLLLZZL",
    "LZZLLLLLLLLLLZZL",
    "LZZLLLLLLLLLLZZL",
    "LZZLLLLLLLLLLZZL",
    "LZZLLLLLLLLLLZZL",
    "LZZLLLLLLLLLLZZL",
    "LZZLLLLLLLLLLZZL",
]

SHELF = [
    "ffffffffffffffff",
    "fZZZZZZZZZZZZZZf",
    "fZ111233444455Zf",
    "fZZZZZZZZZZZZZZf",
    "fZ223444551111Zf",
    "fZZZZZZZZZZZZZZf",
    "fZ333445555111Zf",
    "fZZZZZZZZZZZZZZf",
    "fZ455511666622Zf",
    "fZZZZZZZZZZZZZZf",
    "fZ551116623333Zf",
    "fZZZZZZZZZZZZZZf",
    "fZZZZZZZZZZZZZZf",
    "fZZZZZ3ZZ3ZZZZZf",
    "fZZZZZZZZZZZZZZf",
    "ffffffffffffffff",
]

# A warm acoustic guitar on a stand.  It uses the indoor floor as its backdrop
# so it belongs naturally in Roshika's room rather than floating on grass.
GUITAR = [
    "LLLLLLLLLLLLLLLL",
    "LLLLLLLZZLLLLLLL",
    "LLLLLLZ33ZLLLLLL",
    "LLLLLLZ33ZLLLLLL",
    "LLLLLLLZZLLLLLLL",
    "LLLLLLLZZLLLLLLL",
    "LLLLLLZZZZLLLLLL",
    "LLLLLZ3333ZLLLLL",
    "LLLLZ333333ZLLLL",
    "LLLLZ33KK33ZLLLL",
    "LLLLZ333333ZLLLL",
    "LLLLLZ3333ZLLLLL",
    "LLLLLLZZZZLLLLLL",
    "LLLLLLLZZLLLLLLL",
    "LLLLLLZZZZLLLLLL",
    "LLLLLLLLLLLLLLLL",
]

# Two tiny framed memories on the wall: deliberately small, so the room stays cosy.
PHOTO_WALL = [
    "NNNNNNNNNNNNNNNN",
    "NNZZZZNNZZZZNNNN",
    "NNZ115NNZ234NNNN",
    "NNZ115NNZ234NNNN",
    "NNZZZZNNZZZZNNNN",
    "NNNNNNNNNNNNNNNN",
    "NNNZZZZZZZZNNNNN",
    "NNNZP5P66PZNNNNN",
    "NNNZP5P66PZNNNNN",
    "NNNZZZZZZZZNNNNN",
    "NNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNN",
]

COUNTER = [
    "FFFFFFFFFFFFFFFF",
    "ffffffffffffffff",
    "fZZZZZZZZZZZZZZf",
    "fZfffffZZfffffZf",
    "fZfffffZZfffffZf",
    "fZfffffZZfffffZf",
    "fZfffffZZfffffZf",
    "fZffff3ZZ3ffffZf",
    "fZfffffZZfffffZf",
    "fZfffffZZfffffZf",
    "fZfffffZZfffffZf",
    "fZfffffZZfffffZf",
    "fZfffffZZfffffZf",
    "fZZZZZZZZZZZZZZf",
    "fZZZZZZZZZZZZZZf",
    "ffffffffffffffff",
]

COUNTER_TOP = [
    "ffffffffffffffff",
    "FFFFFFFFFFFFFFFF",
    "FFFMFFFFFFFFMFFF",
    "FFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFF",
    "ffffffffffffffff",
    "fZZZZZZZZZZZZZZf",
    "fZfffffZZfffffZf",
    "fZfffffZZfffffZf",
    "fZffff3ZZ3ffffZf",
    "fZfffffZZfffffZf",
    "fZfffffZZfffffZf",
    "fZfffffZZfffffZf",
    "fZZZZZZZZZZZZZZf",
    "fZZZZZZZZZZZZZZf",
    "ffffffffffffffff",
]

# shop shelf with medicine boxes (for Sarika's shop)
MEDS = [
    "ffffffffffffffff",
    "fZZZZZZZZZZZZZZf",
    "fZ11oo22oo33ooZf",
    "fZ11oo22oo33ooZf",
    "fZZZZZZZZZZZZZZf",
    "fZ44oo55oo66ooZf",
    "fZ44oo55oo66ooZf",
    "fZZZZZZZZZZZZZZf",
    "fZ22oo33oo11ooZf",
    "fZ22oo33oo11ooZf",
    "fZZZZZZZZZZZZZZf",
    "fZ55oo66oo44ooZf",
    "fZ55oo66oo44ooZf",
    "fZZZZZZZZZZZZZZf",
    "fZZZZZZZZZZZZZZf",
    "ffffffffffffffff",
]

def _rug():
    """Seamless carpet: maroon base + cream diamond motif (tiles repeat cleanly)."""
    g = [["m"] * 16 for _ in range(16)]
    for y, xs in ((4, (7, 8)), (5, (6, 9)), (6, (5, 10)), (7, (4, 11)),
                  (8, (4, 11)), (9, (5, 10)), (10, (6, 9)), (11, (7, 8))):
        for x in xs:
            g[y][x] = "c"
    for y in (7, 8):
        for x in (7, 8):
            g[y][x] = "c"
    for y, x in ((3, 3), (3, 12), (12, 3), (12, 12)):
        g[y][x] = "c"
    return ["".join(row) for row in g]

RUG = _rug()

# yellow scooter (side view, facing right)
SCOOTER = [
    "................",
    ".........KKKKK..",
    "..........KK....",
    "..........KK....",
    ".......KKKKK....",
    "......K3333KK...",
    ".....K333333K...",
    ".....K333333K...",
    "....KKK33333K...",
    "...KKKK3333KK...",
    "...K3333333KK...",
    "...KKKKKKKKKK...",
    "..KKK....KKKK...",
    ".KKKK....KKKKK..",
    "..KK......KKK...",
    "................",
]


def _bike():
    """Readable motorbike: two tyres, body, seat, tank and handlebar."""
    g = [["."] * 16 for _ in range(16)]
    for cx in (3, 12):
        for y in range(8, 16):
            for x in range(max(0, cx - 3), min(16, cx + 4)):
                d = ((x - cx) ** 2 + (y - 12) ** 2) ** 0.5
                if 2.1 < d < 3.5:
                    g[y][x] = "K"
        g[12][cx] = "9"
    for y, x0, x1, ch in ((6, 5, 9, "K"), (7, 4, 11, "7"), (8, 5, 12, "8"),
                           (9, 5, 12, "8"), (10, 6, 11, "7"), (5, 10, 12, "K")):
        for x in range(x0, x1 + 1): g[y][x] = ch
    g[6][5] = g[6][6] = "K"      # seat
    g[5][11] = g[5][12] = "K"    # handlebar
    g[6][12] = g[7][12] = "K"    # front fork
    g[8][10] = "3"               # headlight
    return ["".join(r) for r in g]


BIKE = _bike()

# cake tile for the finale
CAKE = [
    ".......3........",
    ".......3........",
    ".......5........",
    "...oooooooooo...",
    "..oo55oooo55oo..",
    "..o55oooooo55o..",
    "..oooooooooooo..",
    "..o1111111111o..",
    "..o5555555555o..",
    "..o1111111111o..",
    "..o5555555555o..",
    "..o1111111111o..",
    "..oooooooooooo..",
    "..o4444444444o..",
    "..oooooooooooo..",
    "................",
]

# balloons
BALLOON_R = [
    "................",
    ".....KKKKK......",
    "...KK11111KK....",
    "..K111111111K...",
    "..K11o111111K...",
    "..K111111111K...",
    "..K1111111o1K...",
    "..K111111111K...",
    "..K111111111K...",
    "...KK11111KK....",
    "....KK111KK.....",
    "......K1K.......",
    ".......K........",
    ".......K........",
    ".......K........",
    "................",
]

BALLOON_B = [
    "................",
    ".....KKKKK......",
    "...KK22222KK....",
    "..K222222222K...",
    "..K22o222222K...",
    "..K222222222K...",
    "..K2222222o2K...",
    "..K222222222K...",
    "..K222222222K...",
    "...KK22222KK....",
    "....KK222KK.....",
    "......K2K.......",
    ".......K........",
    ".......K........",
    ".......K........",
    "................",
]

BALLOON_Y = [
    "................",
    ".....KKKKK......",
    "...KK33333KK....",
    "..K333333333K...",
    "..K33o333333K...",
    "..K333333333K...",
    "..K3333333o3K...",
    "..K333333333K...",
    "..K333333333K...",
    "...KK33333KK....",
    "....KK333KK.....",
    "......K3K.......",
    ".......K........",
    ".......K........",
    ".......K........",
    "................",
]

# bunting / party pennant garland (strung across the top of the viewpoint)
BANNER = [
    "KKKKKKKKKKKKKKKK",
    "1111222233334444",
    ".11..22..33..44.",
    ".1...2...3...4..",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
]

WATER = [
    "2222222222222222",
    "2226622222266222",
    "2266222222662222",
    "2222222222222222",
    "2222226622222222",
    "2262226622222622",
    "2262222222222622",
    "2222222222222222",
    "2222662222662222",
    "2226622222662222",
    "2222222222222222",
    "2262222262222622",
    "2262222262222622",
    "2222222222222222",
    "2222222222222222",
    "2222222222222222",
]

# hillside / mountain backdrop (for viewpoint map)
HILL = [
    ".......TTTT.....",
    ".....TTTTTTTT...",
    "...TTTTTTTTTTTT.",
    "..TTTTTTttTTTTTT",
    ".TTTTtttttTTTTTT",
    "TTTTtttttttTTTTT",
    "TTTtttttttttTTTT",
    "TTtttttttttttTTT",
    "TtttttttttttttTT",
    "tttttttttttttttT",
    "tttttttttttttttt",
    "tttttttttttttttt",
    "tttttttttttttttt",
    "tttttttttttttttt",
    "tttttttttttttttt",
    "tttttttttttttttt",
]

# lamp post (lit: warm yellow glow)
LAMP = [
    "....KKKKKK......",
    "...KK5555KK.....",
    "..KK533335KK....",
    "..KK53p335KK....",
    "..KK533335KK....",
    "...KK5555KK.....",
    "....KKKKKK......",
    "......KK........",
    "......KK........",
    "......KK........",
    "......KK........",
    "......KK........",
    "......KK........",
    "......KK........",
    "...KKKKKKKK.....",
    "...KKKKKKKK.....",
]

# road surface: asphalt with a dashed centre line
STRIPE = [
    "AAAAAAAAAAAAAAAA",
    "AAaAAAAAAAAAAaAA",
    "AAAAAAAAAAAAAAAA",
    "AaAAAAAAAAAAAAAA",
    "AAAAAAAAAAAAAAAA",
    "AAAAAAAAAAAAaAAA",
    "AAAAAAAAAAAAAAAA",
    "33333333AAAAAAAA",
    "33333333AAAAAAAA",
    "AAAAAAAAAAAAAAAA",
    "AAAAAAAAaAAAAAAA",
    "AAAAAAAAAAAAAAAA",
    "AAAAaAAAAAAAAAAA",
    "AAAAAAAAAAAAAAAA",
    "AaAAAAAAAAAAAAAA",
    "AAAAAAAAAAAAAAAA",
]

TILES = {
    "grass": GRASS,
    "tallgrass": TALLGRASS,
    "path": PATH,
    "dirt": DIRT,
    "flowers": FLOWERS,
    "wall": WALL,
    "roof": ROOF,
    "roofedge": ROOF_EDGE,
    "window": WINDOW,
    "door": DOOR,
    "tree_tl": TREE_TL,
    "tree_tr": TREE_TR,
    "tree_bl": TREE_BL,
    "tree_br": TREE_BR,
    "fence": FENCE,
    "bench_left": BENCH_L,
    "bench_right": BENCH_R,
    "sign": SIGN,
    "rock": ROCK,
    "floor": FLOOR,
    "iwall": IWall,
    "bed_t": BED_T,
    "bed_b": BED_B,
    "table": TABLE,
    "shelf": SHELF,
    "guitar": GUITAR,
    "photo_wall": PHOTO_WALL,
    "counter": COUNTER,
    "counter_top": COUNTER_TOP,
    "meds": MEDS,
    "rug": RUG,
    "scooter": SCOOTER,
    "bike": BIKE,
    "cake": CAKE,
    "balloon_r": BALLOON_R,
    "balloon_b": BALLOON_B,
    "balloon_y": BALLOON_Y,
    "banner": BANNER,
    "water": WATER,
    "hill": HILL,
    "lamp": LAMP,
    "stripe": STRIPE,
}

_GRASS_N = []


def grassify(grid, name):
    """Outdoor tiles: fill '.' background with the real grass-tile pattern.

    The grass tile repeats its noise every 16px aligned to tile boundaries, so
    using the tile's own local coords makes objects seamless with any grass
    neighbour (interior tiles no longer contain '.', so they pass through).
    """
    g = normalize(grid, name)
    if not any("." in row for row in g):
        return g
    if not _GRASS_N:
        _GRASS_N.extend(normalize(GRASS, "grass"))
    out = []
    for y, row in enumerate(g):
        grow = _GRASS_N[y % 16]
        out.append("".join(grow[x] if ch == "." else ch for x, ch in enumerate(row)))
    return out


def main():
    cols = 8
    rows = (len(TILES) + cols - 1) // cols
    sheet = Image.new("RGBA", (cols * T, rows * T), (255, 0, 255, 0))
    d = ImageDraw.Draw(sheet)
    for name in list(TILES):
        TILES[name] = grassify(TILES[name], name)
    for i, (name, grid) in enumerate(TILES.items()):
        x0 = (i % cols) * T
        y0 = (i // cols) * T
        px(d, x0, y0, grid, PAL)
    path = os.path.join(OUT, "tileset.png")
    sheet.save(path)
    # manifest as JS (works over file:// too): window.TILE_NAMES = [...]
    with open(os.path.join(OUT, "..", "..", "js", "tileset.js"), "w") as f:
        f.write("// generated by tools/gen_tiles.py -- do not edit\n")
        f.write("window.TILE_NAMES = " + repr(list(TILES.keys())).replace("'", '"') + ";\n")
    # also save a labeled, upscaled preview
    scale = 4
    prev = sheet.resize((sheet.width * scale, sheet.height * scale), Image.NEAREST)
    prev.save(os.path.join(OUT, "_preview.png"))
    print("wrote", path, "tiles:", len(TILES))

if __name__ == "__main__":
    main()
