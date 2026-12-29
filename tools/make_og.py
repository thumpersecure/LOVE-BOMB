#!/usr/bin/env python3
"""Build link-preview cards + one small page per theme.

    python3 tools/make_og.py            (run from the repo root; needs node + chromium)

Writes assets/og/og-<theme>.png (1200x630) and <theme>/index.html for every theme in
themes.js except classic, whose tags live in the root index.html. Each theme page carries
its own og: tags (chat apps read those without running JavaScript), then forwards the
visitor to ../?v=<theme>, keeping ?from= / ?to= / ?lang=.
"""
import html, json, math, os, random, subprocess, tempfile

BASE = "https://thumpersecure.github.io/LOVE-BOMB/"
CACHE = "20261229"  # bump to make chat apps re-fetch the cards
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def load_themes():
    js = ("var fs=require('fs');eval(fs.readFileSync(process.argv[1],'utf8'));"
          "process.stdout.write(JSON.stringify({t:LB_THEMES,og:LB_OG}))")
    out = subprocess.run(["node", "-e", js, os.path.join(ROOT, "themes.js")], capture_output=True, text=True, check=True)
    return json.loads(out.stdout)

HEART = "M0,-3 C0,-6 -5,-7 -5,-3 C-5,0 0,3 0,6 C0,3 5,0 5,-3 C5,-7 0,-6 0,-3Z"

def motif(kind, accent, seed):
    """Decorations kept to the edges so the headline stays clear."""
    rnd, out = random.Random(seed), []
    def spot():
        while True:
            x, y = rnd.uniform(20, 1180), rnd.uniform(20, 610)
            if not (230 < x < 970 and 20 < y < 600): return x, y
    if kind in ("stars", "fireworks"):
        for _ in range(140):
            x, y = rnd.uniform(0, 1200), rnd.uniform(0, 630)
            out.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rnd.uniform(.5,1.8):.1f}" fill="#fff" opacity="{rnd.uniform(.2,.8):.2f}"/>')
    if kind == "fireworks":
        for cx, cy, s, col in [(130, 140, 5.2, "#ffd56b"), (1080, 120, 4.4, "#ff9ec7"), (1090, 500, 4.8, "#fff1c4"), (120, 500, 4, accent)]:
            for i in range(40):
                t = i / 40 * 2 * math.pi
                hx, hy = 16 * math.sin(t) ** 3, -(13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))
                out.append(f'<circle cx="{cx+hx*s:.0f}" cy="{cy+hy*s:.0f}" r="3" fill="{col}" opacity=".9"/>')
    elif kind == "stars":
        for _ in range(4):
            x, y = spot(); out.append(f'<line x1="{x:.0f}" y1="{y:.0f}" x2="{x-70:.0f}" y2="{y+45:.0f}" stroke="#bfe9ff" stroke-width="2" opacity=".55"/>')
    elif kind == "balloons":
        for _ in range(14):
            x, y = spot(); s = rnd.uniform(18, 34); col = "#ff2e4d" if rnd.random() < .8 else "#ff6b81"
            out.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{s*.8:.0f}" ry="{s:.0f}" fill="{col}" opacity=".85"/>'
                       f'<path d="M{x:.0f},{y+s:.0f} q-6,{s*.8:.0f} 2,{s*1.6:.0f}" stroke="{col}" fill="none" opacity=".5"/>')
    else:
        for i in range(26):
            x, y = spot(); s = rnd.uniform(2.2, 5.5)
            col = f"hsl({i*37%360},95%,66%)" if kind == "rainbow" else (accent if rnd.random() < .7 else rnd.choice(["#ffb3d4", "#ffffff", "#ff8fc0"]))
            out.append(f'<path d="{HEART}" fill="{col}" opacity="{rnd.uniform(.45,.9):.2f}" transform="translate({x:.0f},{y:.0f}) scale({s:.1f}) rotate({rnd.uniform(-25,25):.0f})"/>')
    return '<svg class="fx" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">' + "".join(out) + "</svg>"

def card_html(tid, t, og):
    e, a = html.escape, t["accent"]
    if og.get("big") == "2027":
        hero = '<div class="year">2027</div>'
    elif og.get("big") == "LOVE":
        hero = '<div class="love"><span>L</span><span class="o">O</span><span>V</span><span>E</span></div>'
    else:
        hero = f'<div class="orb">{e(t["emoji"])}</div>'
    kicker = og.get("kicker") or ("You’ve been love bombed" if tid == "classic" else f'A love bomb · {t["label"]}')
    tag = f'<div class="tag">{e(og["tagline"])}</div>' if og.get("tagline") else ""
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@800&family=Inter:wght@600&display=swap" rel="stylesheet">
<style>
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1200px;height:630px;overflow:hidden;background:#12040f;color:#fff3f8;font-family:Inter,sans-serif;position:relative;
  background-image:radial-gradient(60% 55% at 50% 0%,{a}55,transparent 70%),radial-gradient(45% 40% at 50% 105%,{a}30,transparent 70%)}}
.fx{{position:absolute;inset:0}}
.wrap{{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 110px}}
.orb{{width:150px;height:150px;border-radius:50%;display:grid;place-items:center;font-size:72px;margin-bottom:26px;
  background:radial-gradient(circle at 35% 30%,#ffffffaa,{a} 55%,{a}99);box-shadow:0 0 0 12px {a}2a,0 0 70px {a}aa}}
.year{{font:800 170px/1 'Playfair Display',serif;background:linear-gradient(180deg,#fff6d6,{a});-webkit-background-clip:text;color:transparent;margin-bottom:14px;filter:drop-shadow(0 0 30px {a}66)}}
.love{{display:grid;grid-template-columns:1fr 1fr;font:800 92px/.9 'Playfair Display',serif;color:#e8304f;text-shadow:0 0 30px #e8304f88;margin-bottom:22px}}
.love .o{{display:inline-block;transform:rotate(-24deg)}}
.kicker{{font-size:22px;letter-spacing:.26em;text-transform:uppercase;color:{a};margin-bottom:16px}}
h1{{font:800 64px/1.08 'Playfair Display',serif;max-width:980px;text-wrap:balance}}
.tag{{margin-top:16px;font-size:24px;color:#d9b3c6}}
.foot{{margin-top:30px;display:flex;gap:16px;align-items:center}}
.pill{{padding:14px 28px;border-radius:99px;background:{a};color:#1a0612;font-size:24px}}
.eq{{padding:13px 22px;border-radius:99px;border:2px solid {a};color:{a};font-size:20px;letter-spacing:.06em}}
</style></head><body>{motif(t["particles"], a, tid)}
<div class="wrap">{hero}<div class="kicker">{e(kicker)}</div><h1>{e(og["line"])}</h1>{tag}
<div class="foot"><span class="pill">Tap to open 💗</span><span class="eq">more love = more peace</span></div></div></body></html>"""

def page_html(tid, og):
    e = lambda s: html.escape(s, quote=True)
    url, img = f"{BASE}{tid}/", f"{BASE}assets/og/og-{tid}.png?v={CACHE}"
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(og["title"])}</title>
<meta name="description" content="{e(og["desc"])}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{e(og["title"])}">
<meta property="og:description" content="{e(og["desc"])}">
<meta property="og:image" content="{img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{e(og["line"])}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(og["title"])}">
<meta name="twitter:description" content="{e(og["desc"])}">
<meta name="twitter:image" content="{img}">
<meta name="theme-color" content="#12040f">
<script>location.replace('../?v={tid}' + (location.search ? '&' + location.search.slice(1) : '') + location.hash);</script>
<style>body{{background:#12040f;color:#fff3f8;font:18px system-ui,sans-serif;text-align:center;padding:80px 20px}}a{{color:#ff5fa8}}</style>
</head>
<body><p><a href="../?v={tid}">Open your love bomb 💌</a></p></body>
</html>
"""

def main():
    data = load_themes()
    os.makedirs(os.path.join(ROOT, "assets/og"), exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for tid, t in data["t"].items():
            og = data["og"][tid]
            src = os.path.join(tmp, f"{tid}.html")
            with open(src, "w") as f: f.write(card_html(tid, t, og))
            png = os.path.join(ROOT, "assets/og", f"og-{tid}.png")
            subprocess.run(["chromium", "--headless=new", "--no-sandbox", "--hide-scrollbars", "--window-size=1200,630",
                            "--virtual-time-budget=5000", f"--screenshot={png}", src], capture_output=True, check=True)
            if tid != "classic":
                os.makedirs(os.path.join(ROOT, tid), exist_ok=True)
                with open(os.path.join(ROOT, tid, "index.html"), "w") as f: f.write(page_html(tid, og))
            print(f"{tid:12s} → assets/og/og-{tid}.png" + ("" if tid == "classic" else f", {tid}/index.html"))

if __name__ == "__main__":
    main()
