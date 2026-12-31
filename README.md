<div align="center">

<img src="assets/hearts-banner.gif" alt="floating hearts" width="640" />

# 💌 You just got love bombed.

**Not the scary kind. The kind that says *you matter.***

### 👉 [Open the love bomb](https://thumpersecure.github.io/LOVE-BOMB/) 👈

<img src="assets/equation-glow.gif" alt="more love = more world peace" width="560" />

</div>

## The idea

Think of any fight — between people, or between countries — and ask one question:

> **Would more love have made it better… or worse?**

The answer has never once been *worse*. A love bomb is that idea, sent on purpose to one person. They feel it, then they send it to someone else. That's the whole thing.

## 🥂 New: NYE 2027 edition

A live countdown to midnight in the visitor's own time zone, heart-shaped fireworks, an Auld Lang Syne soundtrack, and a deck of **love resolutions** — pick one and it goes into the message you send. At midnight the page celebrates with you.

Under the countdown, **Midnight around the world**: a wall of small live players of ball drops and fireworks — New York, London, Edinburgh, Rio, a world roundup, and tonight's replays from Sydney to Dubai. Start them muted, mix the sound of as many cities as you like (iPhone and iPad play one city's sound at a time — that's a Safari rule), maximize one, then go back to the thumbnails. **One year ago** (`/nye/?wall=lookback`) plays last year's broadcasts; where the full broadcast survives, it plays exactly where it was 365 days ago, with a "jump to midnight" button. The rest are labelled as plain replays.

**[Send a New Year's love bomb →](https://thumpersecure.github.io/LOVE-BOMB/nye/)**

## Themes

| | | |
|---|---|---|
| 💌 [Classic](https://thumpersecure.github.io/LOVE-BOMB/) | 🥂 [NYE 2027](https://thumpersecure.github.io/LOVE-BOMB/nye/) | 🤝 [Friend](https://thumpersecure.github.io/LOVE-BOMB/friend/) |
| 🧸 [Kid-Friendly](https://thumpersecure.github.io/LOVE-BOMB/kids/) | 🌍 [Around the World](https://thumpersecure.github.io/LOVE-BOMB/world/) | 🏳️‍🌈 [LGBTQ+](https://thumpersecure.github.io/LOVE-BOMB/lgbtq/) |
| 💗 [Philly](https://thumpersecure.github.io/LOVE-BOMB/philly/) | 🏙️ [NYC](https://thumpersecure.github.io/LOVE-BOMB/nyc/) | 🇺🇸 [USA](https://thumpersecure.github.io/LOVE-BOMB/usa/) |
| 🎈 [Red Balloons](https://thumpersecure.github.io/LOVE-BOMB/redballoons/) | ✨ [Star Wars](https://thumpersecure.github.io/LOVE-BOMB/starwars/) | |

**Around the World** speaks 23 languages (`/world/?lang=it`, `lang=ja`, `lang=ar`…) and picks the visitor's language by default. Old `?v=multilang` and `?v=countrylove&country=XX` links still work.

## Make it personal

Fill in the two optional names under **“Now it's your turn”** and the link signs itself:

```
https://thumpersecure.github.io/LOVE-BOMB/nye/?from=Sam&to=Alex
```

“Sam is sending you love into 2027.” — addressed to Alex. Share it by text, WhatsApp, email, or the share sheet on your phone.

## Link previews

Every theme has its own preview card (`assets/og/`) and short address — `/nye/`, `/world/`, `/starwars/` … — so a shared link shows the right card in iMessage, WhatsApp, Slack and the rest. After changing a theme, run `python3 tools/make_og.py` (needs node + chromium) to rebuild the cards and theme pages.

## Ad-free music

Each theme plays its own soundtrack — original instrumental tracks in `assets/music/`, or, if a track isn't there, a music box generated live in the browser. The soundtrack is never YouTube, so it never plays ads. The only YouTube on the site is the NYE city wall, where each tile is a YouTube player that may show an ad. Each theme's classic song pick (Lovefool, Lean on Me, Imagine…) is one tap away as a link.

## Under the hood

No build step, no dependencies, no API calls — the page runs on a few static files:

- `index.html` — layout and styles
- `themes.js` — every theme's words, colours, particles, music and song pick (add a theme here)
- `app.js` — the page: opening, deck, countdown, sharing, particles, music
- `wall.js` + `streams.js` — the NYE city wall and its stream list. Edit `tools/streams.src.json`, then run `node tools/build_streams.mjs --verify` (re-checks every video with YouTube oEmbed and writes `streams.js` and `streams.json`)
- `agent.js` — lets visitors use the wall with their own AI (below)
- `tools/make_og.py` — builds the preview cards and the per-theme pages

## Use the wall with your own AI

- **Feed:** [`streams.json`](https://thumpersecure.github.io/LOVE-BOMB/streams.json) — every stream, each city's midnight in UTC, replay/synced flags, ready links. Short summary in [`llms.txt`](https://thumpersecure.github.io/LOVE-BOMB/llms.txt), full guide in [`agents.md`](https://thumpersecure.github.io/LOVE-BOMB/agents.md).
- **Links an agent can build:** `?v=nye&city=London,New%20York&play=all&sound=London&max=London` (`&wall=lookback` for last year). Sound still needs one tap from the person.
- **WebMCP tools** for browsers with built-in AI (feature-detected, nothing happens elsewhere): list streams, next midnight, make a link, switch view, show cities, play, sound, jump to midnight, maximize.
- **Browser automation:** `window.LBWall.status()`, labelled buttons, `data-city` / `data-state` on every tile.
- **On the page:** "🤖 Use this wall with your own AI" — copy a ready prompt or a link. Nothing is sent anywhere; you paste it yourself.

<div align="center">

<br>

<a href="https://thumpersecure.github.io/LOVE-BOMB/"><img src="assets/send-love-bomb-btn.gif" alt="Send a Love Bomb" width="260" /></a>

**more love = more peace**

*Made with nothing but love* · [justinhorn.pro](https://justinhorn.pro)

</div>
