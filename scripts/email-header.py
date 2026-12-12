"""Render Anqariondevs confirmation email headers (phone peeking over card).
Outputs into public/images/email/:
  confirm-bg.png      repeat-y line-grid tile for the dark panel
  confirm-<mode>.png  still final frame (Outlook desktop fallback)
  confirm-<mode>.gif  play-once intro (about 2.3s, 25fps)
1200px wide, displayed at 600.

Choreography:
  phone springs up from behind the card while a lime light sweeps the line grid,
  logo and wordmark settle in, the dynamic island expands into a "sent" live
  activity, the lime badge pops with a ripple, the check draws itself, the label
  types in letter by letter, the island tucks back and everything rests on the
  exact still frame."""
import math
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT, FONT = sys.argv[1], sys.argv[2]
S = 3  # supersample
W, H = 1200, 500
PAGE, DARK, INK, WHITE = "#f3f3f1", "#090909", "#0a0a0a", "#ffffff"
VIOLET, VIOLET_D, LIME = "#a8a2df", "#8d86cc", "#cfff64"
FPS_MS = 40
DURATION = 2.32


def font(size, weight="Bold"):
    f = ImageFont.truetype(FONT, size * S)
    try:
        f.set_variation_by_name(weight)
    except Exception:
        pass
    return f


def hexrgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def mix(a, b, t):
    a = hexrgb(a) if isinstance(a, str) else a
    b = hexrgb(b) if isinstance(b, str) else b
    t = max(0.0, min(1.0, t))
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))


def prog(t, start, dur):
    return max(0.0, min(1.0, (t - start) / dur))


def ease_out(p):
    return 1 - (1 - p) ** 3


def ease_in_out(p):
    return 4 * p ** 3 if p < .5 else 1 - (-2 * p + 2) ** 3 / 2


def ease_back(p, k=1.7):
    p -= 1
    return 1 + (k + 1) * p ** 3 + k * p ** 2


def spring(t, start, amp=170.0):
    """Damped spring offset: amp at start, overshoots once, settles to exactly 0."""
    x = t - start
    if x <= 0:
        return amp
    if x >= 1.25:
        return 0.0
    return amp * math.exp(-5.2 * x) * math.cos(8.5 * x)


# ---------- line grid (tiles every TILE_H px) ----------
TILE_H, STEP = 1400, 70


def line_mask(height):
    y, x = np.mgrid[0:height, 0:W].astype(np.float64)
    ph = 2 * np.pi * y / TILE_H
    arc = np.pi * x / W
    u = 0.85 * x + 0.5 * y + 150 * np.sin(arc) + 45 * np.sin(ph)                 # 0.5*1400 = 10 steps
    v = -0.6 * x + 0.8 * y + 170 * np.sin(arc * 0.9 + 0.5) + 55 * np.sin(ph + 1.2)  # 0.8*1400 = 16 steps
    out = np.zeros_like(x)
    for f in (u, v):
        gy, gx = np.gradient(f)
        dist = np.abs(((f / STEP) + 0.5) % 1 - 0.5) * STEP / (np.hypot(gx, gy) + 1e-6)
        out = np.maximum(out, np.clip(1.0 - dist, 0, 1))
    return out


DARK_A, WHITE_A, LIME_A = (np.array(hexrgb(c), dtype=np.float64) for c in (DARK, WHITE, LIME))
BASE_ALPHA = 0.15


def grid_rgb(mask, glow=None):
    a = mask * BASE_ALPHA
    col = np.broadcast_to(WHITE_A, mask.shape + (3,))
    if glow is not None:
        a = a + mask * 0.55 * glow
        col = WHITE_A + (LIME_A - WHITE_A) * np.clip(glow * 1.3, 0, 1)[..., None]
    rgb = DARK_A + (col - DARK_A) * np.clip(a, 0, 1)[..., None]
    return Image.fromarray(rgb.round().astype("uint8"), "RGB")


TILE_MASK = line_mask(TILE_H)
TILE = grid_rgb(TILE_MASK)
HDR_MASK = TILE_MASK[:H]
_y, _x = np.mgrid[0:H, 0:W].astype(np.float64)


def header_grid(t):
    # lime light band sweeping diagonally (top left to bottom right) between 0.15s and 1.55s
    p = prog(t, 0.15, 1.4)
    if p <= 0 or p >= 1:
        img = grid_rgb(HDR_MASK)
    else:
        pos = -500 + ease_in_out(p) * 2400
        d = (_x * 0.75 + _y * 0.66) - pos
        glow = np.exp(-(d / 170) ** 2) * math.sin(math.pi * p)  # fades in and out over the sweep
        img = grid_rgb(HDR_MASK, glow)
    return img.resize((W * S, H * S), Image.BICUBIC)


# ---------- assets ----------
LOGO = Image.open(f"{ROOT}/public/images/brand/anqarion-logo.png").convert("RGBA")
LOGO = LOGO.crop(LOGO.getchannel("A").getbbox())
F_WM, F_LABEL, F_ISLAND = font(19), font(30), font(17)


def paste_tinted(im, alpha_src, size, xy, color, opacity):
    m = alpha_src.resize(size, Image.LANCZOS)
    if opacity < 1:
        m = m.point(lambda v: round(v * opacity))
    im.paste(Image.new("RGB", size, color), xy, m)


def frame(label, t):
    im = Image.new("RGB", (W * S, H * S), PAGE)
    d = ImageDraw.Draw(im)
    s = lambda *v: [round(x * S) for x in v]

    panel = Image.new("L", im.size, 0)
    ImageDraw.Draw(panel).rounded_rectangle(s(0, 0, W, H + 80), radius=56 * S, fill=255)
    im.paste(header_grid(t), (0, 0), panel)

    dy = spring(t, 0.08)
    px0, px1, py0 = 380, 820, 64 + dy
    for y0, y1 in ((170, 214), (240, 310), (326, 396)):
        d.rounded_rectangle(s(px0 - 9, y0 + dy, px0 + 6, y1 + dy), radius=4 * S, fill=VIOLET_D)
    d.rounded_rectangle(s(px1 - 6, 262 + dy, px1 + 9, 372 + dy), radius=4 * S, fill=VIOLET_D)
    d.rounded_rectangle(s(px0, py0, px1, H + 300), radius=92 * S, fill=VIOLET)
    d.rounded_rectangle(s(px0 + 12, py0 + 12, px1 - 12, H + 300), radius=80 * S, fill=INK)
    d.rounded_rectangle(s(px0 + 26, py0 + 26, px1 - 26, H + 300), radius=66 * S, fill=WHITE)
    cx = (px0 + px1) / 2

    # dynamic island -> "sent" live activity -> back
    grow = ease_back(prog(t, 0.85, 0.28), 1.2) * (1 - ease_in_out(prog(t, 1.62, 0.26)))
    iw, ih = 60 + 92 * grow, 18 + 6 * grow
    iy = py0 + 62
    d.rounded_rectangle(s(cx - iw, iy - ih, cx + iw, iy + ih), radius=ih * S, fill=INK)
    content = prog(t, 1.0, 0.14) * (1 - prog(t, 1.52, 0.1))
    if content > 0:
        dot = 6
        d.ellipse(s(cx - 132, iy - dot, cx - 132 + 2 * dot, iy + dot), fill=mix(INK, LIME, content))
        d.text((cx * S - 110 * S, iy * S), "Brief sent" if "Brief" in label else "Request sent",
               font=F_ISLAND, fill=mix(INK, WHITE, content), anchor="lm")
        tk = 8
        tx = cx + 118
        d.line(s(tx - tk, iy, tx - tk / 3, iy + tk * .7, tx + tk, iy - tk * .7),
               fill=mix(INK, LIME, content), width=4 * S, joint="curve")

    # logo + wordmark settle in
    lp = ease_out(prog(t, 0.42, 0.36))
    if lp > 0:
        lh = 56 * (0.86 + 0.14 * lp)
        lw = LOGO.width * lh / LOGO.height
        paste_tinted(im, LOGO.getchannel("A"), (round(lw * S), round(lh * S)),
                     (round((cx - lw / 2) * S), round((176 + dy + (56 - lh) / 2) * S)), INK, lp)
    wp = ease_out(prog(t, 0.58, 0.32))
    if wp > 0:
        d.text((cx * S, (252 + dy + (1 - wp) * 8) * S), "ANQARIONDEVS", font=F_WM, fill=mix(WHITE, INK, wp), anchor="mt")

    # ripple ring behind the badge
    cy = 342 + dy
    rp = prog(t, 1.28, 0.62)
    if 0 < rp < 1:
        rr = 46 + 62 * ease_out(rp)
        wdt = 5 * (1 - rp) + 1
        d.ellipse(s(cx - rr, cy - rr, cx + rr, cy + rr), outline=mix(WHITE, LIME, 1 - rp), width=round(wdt * S))

    bp = prog(t, 1.12, 0.32)
    if bp > 0:
        r = 46 * ease_back(bp, 2.2)
        d.ellipse(s(cx - r, cy - r, cx + r, cy + r), fill=LIME)

    cp = ease_in_out(prog(t, 1.34, 0.3))
    if cp > 0:
        pts = [(cx - 20, cy + 1), (cx - 6, cy + 16), (cx + 22, cy - 15)]
        segs = [math.dist(pts[0], pts[1]), math.dist(pts[1], pts[2])]
        left = cp * sum(segs)
        path = [pts[0]]
        for (a, b), L in zip(zip(pts, pts[1:]), segs):
            if left <= 0:
                break
            k = min(1, left / L)
            path.append((a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k))
            left -= L
        d.line([round(v * S) for p in path for v in p], fill=INK, width=10 * S, joint="curve")
        cap = 5 * S
        for p in (path[0], path[-1]):
            d.ellipse((p[0] * S - cap, p[1] * S - cap, p[0] * S + cap, p[1] * S + cap), fill=INK)

    # label: soft left-to-right wipe while rising (whole string keeps true kerning)
    p = prog(t, 1.56, 0.5)
    if p > 0:
        ty = (410 + dy + (1 - ease_out(p)) * 12) * S
        if p >= 1:
            d.text((cx * S, ty), label, font=F_LABEL, fill=INK, anchor="mt")
        else:
            layer = Image.new("L", im.size, 0)
            ImageDraw.Draw(layer).text((cx * S, ty), label, font=F_LABEL, fill=255, anchor="mt")
            total = d.textlength(label, font=F_LABEL)
            x0, soft = cx * S - total / 2, 60 * S
            edge = x0 - soft + ease_in_out(p) * (total + 2 * soft)
            xs = np.arange(im.size[0], dtype=np.float64)
            ramp = np.clip((edge - xs) / soft, 0, 1)
            ramp_img = Image.fromarray((np.broadcast_to(ramp, (im.size[1], im.size[0])) * 255).astype("uint8"), "L")
            from PIL import ImageChops
            im.paste(Image.new("RGB", im.size, INK), (0, 0), ImageChops.multiply(layer, ramp_img))

    # card top edge covers the phone
    d.rounded_rectangle(s(48, 460, W - 48, H + 80), radius=40 * S, fill=WHITE)
    return im.resize((W, H), Image.LANCZOS)


def build_palette(samples):
    keys = [hexrgb(h) for h in (WHITE, DARK, INK, PAGE, VIOLET, VIOLET_D, LIME)]
    sheet = Image.new("RGB", (W, H * len(samples)))
    for i, f in enumerate(samples):
        sheet.paste(f, (0, i * H))
    base = sheet.quantize(colors=200, method=Image.Quantize.MEDIANCUT).getpalette()[: 200 * 3]
    trip = [tuple(base[i:i + 3]) for i in range(0, len(base), 3)]
    # drop near duplicates of brand colours (Pillow's palette lookup is low precision)
    trip = [t for t in trip if min(sum((a - b) ** 2 for a, b in zip(t, k)) for k in keys) > 300]
    flat = [c for k in keys + trip for c in k][:768]
    pal = Image.new("P", (1, 1))
    pal.putpalette(flat + [0] * (768 - len(flat)))
    return pal


def render(label, name):
    n = round(DURATION * 1000 / FPS_MS) + 1
    frames = [frame(label, i * FPS_MS / 1000) for i in range(n)]
    still = frame(label, 99)
    frames[-1] = still
    still.save(f"{ROOT}/public/images/email/{name}.png", optimize=True)
    pal = build_palette([frames[i] for i in (round(n * .25), round(n * .45), round(n * .6), round(n * .75))] + [still])
    q = [f.quantize(palette=pal, dither=Image.Dither.NONE) for f in frames]
    durs = [FPS_MS] * n
    durs[0] = 200
    q[0].save(f"{ROOT}/public/images/email/{name}.gif", save_all=True, append_images=q[1:],
              duration=durs, optimize=True, disposal=1)  # no loop key = play once
    print(name, n, "frames")


if __name__ == "__main__":
    TILE.quantize(colors=24, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(
        f"{ROOT}/public/images/email/confirm-bg.png", optimize=True)
    render("Brief received", "confirm-project")
    render("Call requested", "confirm-meeting")
