import math, random, subprocess, html
A = "#ffcf5a"
rnd = random.Random("nye-wall")
stars = "".join(f'<circle cx="{rnd.uniform(0,1200):.0f}" cy="{rnd.uniform(0,630):.0f}" r="{rnd.uniform(.5,1.7):.1f}" fill="#fff" opacity="{rnd.uniform(.15,.7):.2f}"/>' for _ in range(150))
def heart(cx, cy, s, col, n=34, r=2.6):
    o = []
    for i in range(n):
        t = i / n * 2 * math.pi
        hx, hy = 16 * math.sin(t) ** 3, -(13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))
        o.append(f'<circle cx="{cx+hx*s:.1f}" cy="{cy+hy*s:.1f}" r="{r}" fill="{col}" opacity=".92"/>')
    return "".join(o)
sky = heart(96, 96, 3.6, "#ffd56b") + heart(1104, 92, 3.2, "#ff9ec7")
CITIES = [("🇦🇺", "Sydney", "#ff9ec7", "2027"), ("🇰🇷", "Seoul", "#fff1c4", "2027"), ("🇦🇪", "Dubai", "#ffd56b", "2027"),
          ("🇧🇷", "Rio", "#ff9ec7", "LIVE"), ("🇬🇧", "London", "#ffd56b", "LIVE"), ("🇺🇸", "New York", "#fff1c4", "LIVE")]
def tile(i, c):
    flag, city, col, badge = c
    r2 = random.Random(city)
    burst = heart(82, 44, 1.5, col, 22, 1.8) + "".join(
        f'<circle cx="{r2.uniform(8,156):.0f}" cy="{r2.uniform(6,78):.0f}" r="{r2.uniform(.5,1.3):.1f}" fill="#fff" opacity="{r2.uniform(.2,.7):.2f}"/>' for _ in range(16))
    skyline = "".join(f'<rect x="{x}" y="{92-h}" width="{w}" height="{h}" fill="#0b0309"/>' for x, w, h in
                      [(0, 14, r2.randint(8, 20)), (16, 10, r2.randint(12, 30)), (28, 16, r2.randint(8, 18)), (46, 9, r2.randint(16, 34)), (57, 18, r2.randint(8, 16)),
                       (77, 11, r2.randint(14, 30)), (90, 15, r2.randint(8, 20)), (107, 10, r2.randint(12, 28)), (119, 18, r2.randint(8, 16)), (139, 12, r2.randint(12, 26)), (153, 12, r2.randint(8, 18))])
    live = badge == "LIVE"
    b = f'<span class="b {"live" if live else "done"}">{"● LIVE" if live else "🎆 2027"}</span>'
    return (f'<div class="t{" on" if city in ("London","New York") else ""}"><div class="v"><svg viewBox="0 0 164 92">'
            f'<defs><radialGradient id="g{i}" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="{col}" stop-opacity=".42"/><stop offset="1" stop-color="#1a0a14" stop-opacity="0"/></radialGradient></defs>'
            f'<rect width="164" height="92" fill="#1a0a14"/><rect width="164" height="92" fill="url(#g{i})"/>{burst}{skyline}</svg>{b}</div>'
            f'<div class="n"><span>{flag} {html.escape(city)}</span><i>{"🔊" if city in ("London","New York") else "🔇"}</i></div></div>')
page = f"""<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@800&family=Inter:wght@500;600&display=swap" rel="stylesheet">
<style>
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1200px;height:630px;overflow:hidden;background:#12040f;color:#fff3f8;font-family:Inter,sans-serif;position:relative;
  background-image:radial-gradient(60% 55% at 50% 0%,{A}55,transparent 70%),radial-gradient(45% 40% at 50% 105%,{A}30,transparent 70%)}}
.fx{{position:absolute;inset:0}}
.wrap{{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;text-align:center;padding:52px 40px 0}}
.kicker{{font-size:21px;font-weight:600;letter-spacing:.26em;text-transform:uppercase;color:{A}}}
.year{{font:800 150px/1 'Playfair Display',serif;background:linear-gradient(180deg,#fff6d6,{A});-webkit-background-clip:text;color:transparent;margin:6px 0 2px;filter:drop-shadow(0 0 30px {A}66)}}
h1{{font:800 54px/1.1 'Playfair Display',serif;white-space:nowrap;margin-top:10px}}
.tag{{margin-top:18px;font-size:24px;font-weight:500;color:#d9b3c6}}
.row{{position:absolute;left:44px;right:44px;bottom:38px;display:grid;grid-template-columns:repeat(6,1fr);gap:14px}}
.t{{border:1.5px solid rgba(255,255,255,.16);border-radius:16px;background:rgba(255,255,255,.06);overflow:hidden;text-align:left}}
.t.on{{border-color:{A};box-shadow:0 0 0 1.5px {A} inset,0 0 26px {A}55}}
.v{{position:relative;line-height:0}} .v svg{{width:100%;display:block}}
.b{{position:absolute;left:8px;top:8px;line-height:1;font-size:13px;font-weight:600;letter-spacing:.06em;padding:5px 8px;border-radius:99px}}
.b.live{{background:#e8304f;color:#fff}} .b.done{{background:rgba(18,4,15,.78);color:{A}}}
.n{{display:flex;justify-content:space-between;align-items:center;padding:8px 10px 9px;font-size:18px;font-weight:600;white-space:nowrap}}
.n i{{font-style:normal;font-size:16px}}
</style></head><body><svg class="fx" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">{stars}{sky}</svg>
<div class="wrap"><div class="kicker">A New Year’s love bomb · live tonight</div><div class="year">2027</div>
<h1>Watch midnight arrive around the world.</h1><div class="tag">Someone is sending you love into 2027 — open it and turn the cities up.</div></div>
<div class="row">{"".join(tile(i, c) for i, c in enumerate(CITIES))}</div></body></html>"""
open("card.html", "w").write(page)
subprocess.run(["chromium", "--headless=new", "--no-sandbox", "--hide-scrollbars", "--window-size=1200,630", "--virtual-time-budget=5000", "--screenshot=assets/og/og-nye.png", "card.html"], capture_output=True, check=True)
