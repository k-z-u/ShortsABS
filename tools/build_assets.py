"""ShortsABS のアセット（演出用 SVG と拡張機能アイコン PNG）を生成する。

    python3 tools/build_assets.py
"""

import math
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "extension" / "assets"
ICONS = ROOT / "extension" / "icons"

INK = "#0A0A0C"
BONE = "#EDE8DF"
BONE_SHADE = "#CFC8BB"
CRIMSON = "#C8102E"
CRIMSON_DEEP = "#6E0820"


def pts(points):
    return " ".join(f"{x:.1f},{y:.1f}" for x, y in points)


def ruff(cx, cy, rxo, ryo, rxi, ryi, n, phase=0.0):
    out = []
    for i in range(2 * n):
        a = math.pi * i / n + phase
        rx, ry = (rxo, ryo) if i % 2 == 0 else (rxi, ryi)
        out.append((cx + rx * math.cos(a), cy + ry * math.sin(a)))
    return pts(out)


DEFS = f"""
  <defs>
    <pattern id="hq" width="26" height="38" patternUnits="userSpaceOnUse">
      <rect width="26" height="38" fill="{INK}"/>
      <path d="M13 0 L26 19 L13 38 L0 19 Z" fill="{BONE}"/>
    </pattern>
    <pattern id="hqd" width="26" height="38" patternUnits="userSpaceOnUse">
      <rect width="26" height="38" fill="#141418"/>
      <path d="M13 0 L26 19 L13 38 L0 19 Z" fill="#8F8A80"/>
    </pattern>
    <radialGradient id="nose" cx="38%" cy="32%" r="70%">
      <stop offset="0" stop-color="#FF6F8A"/>
      <stop offset=".45" stop-color="{CRIMSON}"/>
      <stop offset="1" stop-color="{CRIMSON_DEEP}"/>
    </radialGradient>
    <linearGradient id="face" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F6F2EA"/>
      <stop offset="1" stop-color="{BONE_SHADE}"/>
    </linearGradient>
  </defs>"""


def head(cx, cy, s=1.0, look=-1):
    """顔の白塗り・ひし形のアイメイク・細い笑み。look=-1 で左を見る。"""

    def p(x, y):
        return (cx + x * s, cy + y * s)

    def d(*cmds):
        # ("M", x, y) / ("C", x1, y1, x2, y2, x, y) / ("L", x, y) / ("Z",) を顔ローカル座標で受け取る
        out = []
        for c in cmds:
            op, nums = c[0], c[1:]
            xy = [f"{p(nums[i], nums[i + 1])[0]:.1f} {p(nums[i], nums[i + 1])[1]:.1f}" for i in range(0, len(nums), 2)]
            out.append(op + " ".join(xy))
        return " ".join(out)

    hair_l = pts([p(-36, -14), p(-80, -40), p(-52, -10), p(-90, -4), p(-52, 6), p(-80, 34), p(-38, 16)])
    hair_r = pts([p(36, -14), p(80, -40), p(52, -10), p(90, -4), p(52, 6), p(80, 34), p(38, 16)])
    eye_l = pts([p(-18, -50), p(-8, -12), p(-18, 30), p(-28, -12)])
    eye_r = pts([p(18, -50), p(28, -12), p(18, 30), p(8, -12)])
    ex, ey = p(-18 + look * 2, -14)
    fx, fy = p(18 + look * 2, -14)
    nx, ny = p(-3 + look * 2, 8)
    hx, hy = p(-38, -62)
    teeth = d(("M", -26, 26), ("L", -22, 31), ("L", -17, 27), ("L", -12, 32), ("L", -6, 28), ("L", 0, 33), ("L", 6, 28), ("L", 12, 32), ("L", 17, 27), ("L", 22, 31), ("L", 26, 26))
    return f"""
    <polygon points="{hair_l}" fill="#A80D2D" stroke="{CRIMSON_DEEP}" stroke-width="{2*s:.1f}" stroke-linejoin="miter"/>
    <polygon points="{hair_r}" fill="#A80D2D" stroke="{CRIMSON_DEEP}" stroke-width="{2*s:.1f}" stroke-linejoin="miter"/>
    <path d="{d(("M", 0, -56), ("C", 26, -56, 40, -32, 39, -2), ("C", 38, 30, 20, 54, 0, 56), ("C", -20, 54, -38, 30, -39, -2), ("C", -40, -32, -26, -56, 0, -56), ("Z",))}" fill="url(#face)" stroke="{INK}" stroke-width="{3*s:.1f}"/>
    <path d="{d(("M", -32, -44), ("L", -7, -33))}" stroke="{INK}" stroke-width="{3*s:.1f}" stroke-linecap="round"/>
    <path d="{d(("M", 32, -44), ("L", 7, -33))}" stroke="{INK}" stroke-width="{3*s:.1f}" stroke-linecap="round"/>
    <polygon points="{eye_l}" fill="{INK}"/>
    <polygon points="{eye_r}" fill="{INK}"/>
    <circle cx="{ex:.1f}" cy="{ey:.1f}" r="{2.1*s:.1f}" fill="#FFFFFF"/>
    <circle cx="{fx:.1f}" cy="{fy:.1f}" r="{2.1*s:.1f}" fill="#FFFFFF"/>
    <path d="{d(("M", -42, 8), ("C", -28, 54, 28, 54, 42, 8), ("C", 26, 40, -26, 40, -42, 8), ("Z",))}" fill="{CRIMSON}"/>
    <path d="{d(("M", -30, 22), ("C", -16, 42, 16, 42, 30, 22), ("C", 16, 32, -16, 32, -30, 22), ("Z",))}" fill="{INK}"/>
    <path d="{teeth}" fill="none" stroke="{BONE}" stroke-width="{1.4*s:.1f}" stroke-linejoin="miter"/>
    <circle cx="{nx:.1f}" cy="{ny:.1f}" r="{10*s:.1f}" fill="url(#nose)" stroke="{CRIMSON_DEEP}" stroke-width="{1.5*s:.1f}"/>
    <circle cx="{nx - 3.5*s:.1f}" cy="{ny - 4*s:.1f}" r="{3*s:.1f}" fill="#FFFFFF" opacity=".55"/>
    <g transform="rotate(-12 {hx:.1f} {hy:.1f})">
      <rect x="{hx - 4*s:.1f}" y="{hy - 56*s:.1f}" width="{40*s:.1f}" height="{56*s:.1f}" rx="{3*s:.1f}" fill="{INK}"/>
      <rect x="{hx - 4*s:.1f}" y="{hy - 14*s:.1f}" width="{40*s:.1f}" height="{8*s:.1f}" fill="{CRIMSON}"/>
      <ellipse cx="{hx + 16*s:.1f}" cy="{hy:.1f}" rx="{34*s:.1f}" ry="{6*s:.1f}" fill="{INK}"/>
    </g>"""


def glove(cx, cy, s=1.0, rot=0, grip=False):
    fingers = (
        f'<path d="M{cx-14*s:.1f} {cy+6*s:.1f} q0 {14*s:.1f} {7*s:.1f} {14*s:.1f} q7 0 {7*s:.1f} {-14*s:.1f} M{cx:.1f} {cy+8*s:.1f} q0 {14*s:.1f} {7*s:.1f} {14*s:.1f} q7 0 {7*s:.1f} {-14*s:.1f}" fill="{BONE}" stroke="{INK}" stroke-width="{2.4*s:.1f}"/>'
        if grip
        else ""
    )
    return f"""
    <g transform="rotate({rot} {cx:.1f} {cy:.1f})">
      {fingers}
      <ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{17*s:.1f}" ry="{14*s:.1f}" fill="{BONE}" stroke="{INK}" stroke-width="{2.6*s:.1f}"/>
      <path d="M{cx-6*s:.1f} {cy-4*s:.1f} l0 {9*s:.1f} M{cx+2*s:.1f} {cy-5*s:.1f} l0 {10*s:.1f}" stroke="{INK}" stroke-width="{1.6*s:.1f}" stroke-linecap="round"/>
      <rect x="{cx+12*s:.1f}" y="{cy-11*s:.1f}" width="{9*s:.1f}" height="{22*s:.1f}" rx="{2*s:.1f}" fill="{CRIMSON}" stroke="{INK}" stroke-width="{2*s:.1f}"/>
    </g>"""


def open_hand(cx, cy, s=1.0):
    """指を開いた手袋（手を振る用）。手首は下側。"""
    parts = []
    for ang, length in ((-34, 24), (-12, 28), (10, 27), (32, 22)):
        parts.append(
            f'<rect x="{cx - 4.6*s:.1f}" y="{cy - (12 + length)*s:.1f}" width="{9.2*s:.1f}" height="{(length + 8)*s:.1f}" rx="{4.6*s:.1f}" '
            f'fill="{BONE}" stroke="{INK}" stroke-width="{2.4*s:.1f}" transform="rotate({ang} {cx:.1f} {cy:.1f})"/>'
        )
    parts.append(
        f'<rect x="{cx - 4.6*s:.1f}" y="{cy - 26*s:.1f}" width="{9.2*s:.1f}" height="{22*s:.1f}" rx="{4.6*s:.1f}" '
        f'fill="{BONE}" stroke="{INK}" stroke-width="{2.4*s:.1f}" transform="rotate(-72 {cx:.1f} {cy:.1f})"/>'
    )
    parts.append(f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{16*s:.1f}" ry="{15*s:.1f}" fill="{BONE}" stroke="{INK}" stroke-width="{2.6*s:.1f}"/>')
    parts.append(f'<rect x="{cx - 12*s:.1f}" y="{cy + 11*s:.1f}" width="{24*s:.1f}" height="{9*s:.1f}" rx="{2*s:.1f}" fill="{CRIMSON}" stroke="{INK}" stroke-width="{2*s:.1f}"/>')
    return "\n    ".join(parts)


def torso():
    return f"""
    <path d="M108 200 C102 252 110 300 118 336 L182 336 C190 300 198 252 192 200 Z" fill="url(#hq)" stroke="{INK}" stroke-width="3"/>
    <path d="M116 328 L184 328" stroke="{CRIMSON}" stroke-width="7"/>
    <circle cx="150" cy="236" r="5" fill="{INK}" stroke="{BONE}" stroke-width="2"/>
    <circle cx="150" cy="266" r="5" fill="{INK}" stroke="{BONE}" stroke-width="2"/>
    <circle cx="150" cy="296" r="5" fill="{INK}" stroke="{BONE}" stroke-width="2"/>"""


def collar():
    return f"""
    <polygon points="{ruff(150, 196, 74, 24, 50, 13, 13)}" fill="{BONE_SHADE}" stroke="{INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <polygon points="{ruff(150, 192, 60, 18, 38, 9, 11, math.pi/11)}" fill="{BONE}" stroke="{INK}" stroke-width="2" stroke-linejoin="round"/>"""


def leg(cls, fill, toe_left=True):
    return f"""
    <g class="{cls}">
      <path d="M134 322 L166 322 L161 498 L139 498 Z" fill="{fill}" stroke="{INK}" stroke-width="3"/>
      <path d="M160 490 C128 486 86 490 74 506 C68 518 82 526 104 526 L164 526 C174 526 176 508 166 494 Z" fill="{INK}"/>
      <path d="M84 512 C96 506 120 506 132 508" stroke="{CRIMSON}" stroke-width="3" fill="none" stroke-linecap="round"/>
    </g>"""


def arm(cls, fill, angle_hint=0):
    return f"""
    <g class="{cls}">
      <path d="M140 204 L162 204 L162 326 L140 326 Z" fill="{fill}" stroke="{INK}" stroke-width="3" transform="rotate({angle_hint} 150 205)"/>
      <g transform="rotate({angle_hint} 150 205)">{glove(150, 340, 1.0, -90)}</g>
    </g>"""


def svg(body, view="0 0 260 560", style=""):
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}">{DEFS}
  <style>{style}</style>{body}
</svg>
"""


RUN_STYLE = """
  .leg-a, .leg-b, .arm-a, .arm-b { transform-box: view-box; }
  .leg-a { transform-origin: 150px 330px; animation: fw .3s ease-in-out infinite alternate; }
  .leg-b { transform-origin: 150px 330px; animation: bw .3s ease-in-out infinite alternate; }
  .arm-a { transform-origin: 150px 205px; animation: bw .3s ease-in-out infinite alternate; }
  .arm-b { transform-origin: 150px 205px; animation: fw .3s ease-in-out infinite alternate; }
  .body { transform-box: view-box; transform-origin: 150px 330px; transform: rotate(-9deg); }
  @keyframes fw { from { transform: rotate(-30deg); } to { transform: rotate(28deg); } }
  @keyframes bw { from { transform: rotate(28deg); } to { transform: rotate(-30deg); } }
"""


def clown_run():
    body = f"""
  <g class="body">
    {leg("leg-b", "url(#hqd)")}
    {arm("arm-b", "url(#hqd)")}
    {torso()}
    {leg("leg-a", "url(#hq)")}
    {collar()}
    {head(150, 122)}
    {arm("arm-a", "url(#hq)")}
  </g>"""
    return svg(body, style=RUN_STYLE)


GRAB_STYLE = """
  .breath { transform-box: view-box; transform-origin: 150px 520px; animation: br 1.2s ease-in-out infinite; }
  @keyframes br { 50% { transform: scale(1.012, .992); } }
"""


def clown_grab():
    # 手の位置（グローブ中心）は viewBox 上の (26, 232)。effects.js 側で動画の右端に合わせる。
    near_arm = f"""
    <path d="M122 214 L36 222 L36 244 L126 238 Z" fill="url(#hq)" stroke="{INK}" stroke-width="3"/>
    {glove(26, 232, 1.05, 0, grip=True)}"""
    far_arm = f"""
    <path d="M170 210 L184 206 L198 322 L176 326 Z" fill="url(#hqd)" stroke="{INK}" stroke-width="3"/>
    {glove(188, 338, 0.95, -90)}"""
    legs = f"""
    <g transform="rotate(-6 150 330)">{leg("", "url(#hqd)")}</g>
    <g transform="rotate(7 150 330) translate(6 0)">{leg("", "url(#hq)")}</g>"""
    body = f"""
  <g class="breath">
    {far_arm}
    {legs}
    {torso()}
    {collar()}
    {head(150, 122, 1.0, -1)}
    {near_arm}
  </g>"""
    return svg(body, style=GRAB_STYLE)


PEEK_STYLE = """
  .wave { transform-box: view-box; transform-origin: 66px 214px; animation: wv .42s ease-in-out infinite alternate; }
  @keyframes wv { from { transform: rotate(-16deg); } to { transform: rotate(18deg); } }
  .tilt { transform-box: view-box; transform-origin: 170px 200px; animation: tl 2.4s ease-in-out infinite; }
  @keyframes tl { 50% { transform: rotate(-4deg); } }
"""


def clown_peek():
    body = f"""
  <g class="tilt">
    <polygon points="{ruff(176, 268, 96, 30, 66, 16, 13)}" fill="{BONE}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>
    {head(176, 168, 1.55, -1)}
  </g>
  <g class="wave">
    <path d="M57 310 L75 310 L74 224 L58 224 Z" fill="url(#hq)" stroke="{INK}" stroke-width="3"/>
    {open_hand(66, 196, 1.25)}
  </g>"""
    return svg(body, view="0 0 260 320", style=PEEK_STYLE)


def write_svgs():
    ASSETS.mkdir(parents=True, exist_ok=True)
    (ASSETS / "clown-run.svg").write_text(clown_run(), encoding="utf-8")
    (ASSETS / "clown-grab.svg").write_text(clown_grab(), encoding="utf-8")
    (ASSETS / "clown-peek.svg").write_text(clown_peek(), encoding="utf-8")


def write_icons():
    ICONS.mkdir(parents=True, exist_ok=True)
    big = 1024
    img = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((24, 24, big - 24, big - 24), radius=230, fill=(9, 12, 16, 255), outline=(60, 70, 80, 255), width=14)
    # 荒波の稜線
    wave = []
    for i in range(0, 241):
        t = i / 240
        x = 170 + t * 684
        y = 560 - math.sin(t * math.pi * 1.6 + 0.2) * 150 * (1 - t * 0.35) - math.sin(t * math.pi * 5.2) * 26
        wave.append((x, y))
    d.line(wave, fill=(236, 241, 245, 255), width=78, joint="curve")
    for x, y in (wave[0], wave[-1]):
        d.ellipse((x - 39, y - 39, x + 39, y + 39), fill=(236, 241, 245, 255))
    # ブレーキバー
    d.rounded_rectangle((250, 720, 774, 806), radius=43, fill=(255, 45, 85, 255))
    for size in (16, 32, 48, 128):
        img.resize((size, size), Image.LANCZOS).save(ICONS / f"icon{size}.png")


if __name__ == "__main__":
    write_svgs()
    write_icons()
    print("assets written:", ASSETS, ICONS)
