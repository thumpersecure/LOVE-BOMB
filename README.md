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

Each theme plays its own soundtrack — original instrumental tracks in `assets/music/`, or, if a track isn't there, a music box generated live in the browser. Nothing is embedded from YouTube, so **no ads ever play on the page**. Each theme's classic song pick (Lovefool, Lean on Me, Imagine…) is one tap away as a link.

## Under the hood

No build step, no dependencies, no API calls — the page runs on three files:

- `index.html` — layout and styles
- `themes.js` — every theme's words, colours, particles, music and song pick (add a theme here)
- `app.js` — the page: opening, deck, countdown, sharing, particles, music
- `tools/make_og.py` — builds the preview cards and the per-theme pages

<div align="center">

<br>

<a href="https://thumpersecure.github.io/LOVE-BOMB/"><img src="assets/send-love-bomb-btn.gif" alt="Send a Love Bomb" width="260" /></a>

**more love = more peace**

*Made with nothing but love* · [justinhorn.pro](https://justinhorn.pro)

</div>
