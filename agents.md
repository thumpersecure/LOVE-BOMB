# LOVE BOMB — guide for AI agents

LOVE BOMB (https://thumpersecure.github.io/LOVE-BOMB/) is a static page for sending someone a short message of love.
Its New Year's Eve edition (`?v=nye`) has a countdown to the visitor's own midnight and, under it, a **wall of
small YouTube players**: ball drops and midnight celebrations from cities around the world, live on
New Year's Eve 2026 → 2027, plus a **"One year ago"** view with last year's broadcasts.

Everything below is static files. No API key, no account, no rate limit, nothing to install.
`Access-Control-Allow-Origin: *` is set, so browser-based agents can fetch the JSON too.

## 1. The stream list — `streams.json`

https://thumpersecure.github.io/LOVE-BOMB/streams.json

```jsonc
{
  "schema": "love-bomb/nye-wall/2",
  "generated_utc": "2026-12-31T21:30:00Z",
  "new_year_utc": "2027-01-01T00:00:00Z",
  "live": [                     // tonight
    { "key": "M-HzzLqE8O0",     // video id (or channel id) — names exactly one stream
      "city": "London", "flag": "🇬🇧",
      "utc_offset_hours": 0,
      "roundup": false,                        // true = all-night world roundup, midnight_utc null
      "replay_of_tonight": false,              // true = this city's broadcast already ended tonight
      "midnight_utc": "2027-01-01T00:00:00Z",   // when this city reaches 00:00 local time
      "video_id": "M-HzzLqE8O0",
      "watch_url": "https://www.youtube.com/watch?v=M-HzzLqE8O0",
      "embed_url": "https://www.youtube.com/embed/M-HzzLqE8O0",
      "wall_link": "https://thumpersecure.github.io/LOVE-BOMB/?v=nye&city=M-HzzLqE8O0&max=M-HzzLqE8O0" }
  ],
  "lookback": [                 // the same night one year ago (NYE 2025 → 2026)
    { "key": "FuzyX3q1crY", "city": "London", "midnight_utc": "2026-01-01T00:00:00Z",
      "synced_to_tonight": false,        // see "Honesty rules"
      "broadcast_start_utc": null, "midnight_at_seconds": null, "length_seconds": 836, "...": "..." }
  ]
}
```

How to use it:

- **Next midnight** = the smallest `midnight_utc` in `live` that is still in the future. The file is static:
  compute before/after from `midnight_utc` and the current time, never from a stored status word.
- A city can have several streams (New York has many). They share `city` and differ by `key`. The page shows
  **one tile per city**: the first stream listed is its main feed, the others are behind the tile's "⇄" button.
- `replay_of_tonight: true` streams already ended: they are replays (with `midnight_at_seconds` when known).
- Convert `midnight_utc` to the person's own time zone when you tell them a time.

## 2. Links that open the wall the way the person wants

Base: `https://thumpersecure.github.io/LOVE-BOMB/?v=nye` (or the short `/nye/`, which forwards its parameters).

| Parameter | Value | Effect |
|---|---|---|
| `v=nye` | required | the NYE edition, where the wall lives |
| `wall` | `live` (default) or `lookback` | tonight, or one year ago. The two are never on screen together. |
| `city` | comma list of names or keys | show only these cities (all of each city's streams) |
| `play` | comma list, or `all` | start these players muted. At most 12 run at once (6 on Android/touch, 4–8 on iPhone/iPad). |
| `sound` | comma list | sound on for these; they mix on desktop/Android. iPhone/iPad play one city's sound at a time (the first one). |
| `max` | one name or key | open that stream maximized (bigger picture) |
| `from`, `to` | names, optional | sign the love message ("Sam is sending you love into 2027") |

Names: the city as it appears in `streams.json` (`London`, `New York`, `Rio de Janeiro`), case- and
accent-insensitive; `NYC`, `Rio`, `HK`, `Vegas` also work. A **name picks that city's tile** (its main feed);
a **key** (video id) picks that tile and switches it to exactly that stream. Separate with commas; encode spaces as `%20`.

Examples:

```
Just London and New York, sound on London, London big:
https://thumpersecure.github.io/LOVE-BOMB/?v=nye&city=London,New%20York&sound=London&max=London

Every live player that fits, all muted:
https://thumpersecure.github.io/LOVE-BOMB/?v=nye&play=all

Last year's Sydney broadcast:
https://thumpersecure.github.io/LOVE-BOMB/?v=nye&wall=lookback&city=Sydney&play=Sydney

One exact stream, maximized, with sound:
https://thumpersecure.github.io/LOVE-BOMB/?v=nye&city=1pfJJ2zwwmg&sound=1pfJJ2zwwmg&max=1pfJJ2zwwmg
```

**Sound needs one tap.** Browsers (Safari on iPhone above all) only play sound after the person has tapped
the page. A link with `sound=` starts those players muted and shows one big **"🔊 Tap to hear …"** button;
one tap turns them all on. Tell the person that when you hand them the link.

The page shows a "Showing London, New York only · Show every city" bar, so a person can always get back to
the full wall.

## 3. Tools for AI built into the browser (WebMCP)

When the page is open in a browser that supports [WebMCP](https://webmachinelearning.github.io/webmcp/)
(Chrome/Edge origin trial or flag, or an MCP-B style extension), it registers these tools. In browsers
without WebMCP nothing is registered and nothing changes.

| Tool | Changes the page? | Input | Returns |
|---|---|---|---|
| `list_streams` | no | `{ view?: "live"\|"lookback" }` | every stream with `midnight_utc`, `seconds_to_midnight_tonight`, `on_wall`, `playing`, `sound`, `maximized`, and for look-back `synced_to_tonight` |
| `next_midnight` | no | `{}` | `next`, `upcoming[]` (UTC + the person's local time), `already_2027[]` |
| `get_wall_link` | no | `{ view?, cities?, play?, sound?, max? }` | `{ url }` — no arguments = the wall as it is on screen now |
| `switch_view` | yes | `{ view }` | `{ ok, view }` |
| `show_cities` | yes | `{ cities: [] }` (empty = all) | `{ showing, not_found }` |
| `play_streams` | yes | `{ cities }` | `{ started, skipped_to_spare_the_device, not_found }` |
| `set_sound` | yes | `{ cities, on, volume? }` | `{ sound_on \| muted, needs_tap, note, not_found }` |
| `jump_to_midnight` | yes | `{ city }` | `{ ok }` — refuses (`ok:false`, `reason`) when the midnight moment isn't verified |
| `maximize_stream` | yes | `{ city }` (`"thumbnails"` to go back) | `{ maximized }` |

`cities` takes the same names/keys as the links, or `"all"`. If the page is on another theme, any tool call
switches it to the NYE theme first and says so (`note_theme`). When `set_sound` returns `needs_tap: true`,
ask the person to tap the **"Tap to hear"** button — a tool call is not a tap, and browsers require one.
Volume is ignored on iPhone (the device buttons set it). On iPhone/iPad only one city can have sound at a time
(WebKit pauses a second video with sound), so `set_sound` turns on only the first city there.

## 3b. Browser automation (Playwright, Claude in Chrome, …)

`window.LBWall.status()` returns the wall as JSON (view, cities, state, loaded, sound, replay, synced). Each tile is an
`<article class="wt" data-city="new-york" data-state="wait|soon|now|past|live|replay">` with labelled buttons
(`Sound off — London`, `Maximize London`). `LBWall.startAll()`, `LBWall.allOff()`, `LBWall.setView('lookback')` mirror the buttons.

## 4. Honesty rules — please keep them

- `live` streams whose `midnight_utc` has passed are **replays of tonight**, not live.
- `lookback` streams with `synced_to_tonight: false` have **no verified start time**. The page plays them
  from the beginning as "last year's broadcast". Do not say they are synced or that they jump to midnight.
- Only `synced_to_tonight: true` streams play at exactly "now minus one year" and offer "jump to midnight";
  `midnight_at_seconds` is where midnight is in that video.
- The players are YouTube embeds: an ad may play first (it can be skipped inside the tile), and a stream can
  end or be taken down. If a tile says "Not playing here", the `watch_url` still works on YouTube.

## 5. Privacy

The page sends nothing to your agent and nothing about the visitor to anyone except: a one-pixel visit counter
(page path + referrer, no query string, no cookies) and YouTube itself once a player is started. The link
parameters above stay in the browser. The "Copy a prompt for your AI" button only writes to the clipboard;
the person decides where to paste it.

## Files

- `streams.json` — the stream list; `streams.js` (what the page reads) and `streams.json` are both generated from
  `tools/streams.src.json` by `node tools/build_streams.mjs` (`--verify` re-checks every id with YouTube oEmbed)
- `llms.txt` — short summary
- `agents.md` — this file
- Source: https://github.com/thumpersecure/LOVE-BOMB
