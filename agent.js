/* LOVE BOMB — use the NYE wall with your own AI. Loads after wall.js; needs its LBWall hooks.
 *  1. Link API   ?v=nye&wall=live|lookback&city=London,New%20York&play=all&sound=London&max=London
 *  2. WebMCP     tools for AI built into the browser (document.modelContext / window.toolManager /
 *                navigator.modelContext). Feature-detected: does nothing where the browser has none.
 *  3. A panel    "Use this wall with your own AI": copy a ready prompt, copy a link, open the feed.
 * Nothing here sends anything anywhere or stores anything: no requests, no cookies, no storage.
 * Agent docs: agents.md · feed: streams.json · summary: llms.txt */
(function () {
  'use strict';
  var W = window.LBWall, S = window.LB_STREAMS, sec = document.getElementById('wall');
  if (!W || !S || !sec || typeof W.setFilter !== 'function') return;

  var HOME = 'https://thumpersecure.github.io/LOVE-BOMB/';
  var BASE = /\.github\.io$/.test(location.hostname) ? location.origin + location.pathname.replace(/[^\/]*$/, '') : HOME;
  var NEW_YEAR = Date.UTC(2027, 0, 1), YEAR = 365 * 86400e3;
  var IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var AUTO_MAX = W.cap || 6; // players an agent or link may start at once (same cap as the wall)
  var ALIAS = { nyc: 'new york', 'new york city': 'new york', 'times square': 'new york', ny: 'new york', rio: 'rio de janeiro',
    hk: 'hong kong', vegas: 'las vegas', uk: 'london' };
  var only = [], pending = [], tapBtn = null, panel = null, chip = null, booted = false;

  /* ───────── names → tiles ───────── */
  function norm(s) {
    s = String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/gi, ' ').trim().toLowerCase();
    return ALIAS[s] || s;
  }
  function names(x) {
    var a = Array.isArray(x) ? x : x == null ? [] : String(x).split(',');
    return a.map(function (s) { return String(s).trim().slice(0, 80); }).filter(Boolean).slice(0, 40);
  }
  function key(d) { return d.v || d.ch; }
  function hit(d, name) { return name === key(d) || norm(d.city) === norm(name); }               // one stream entry
  function hitT(t, name) { return norm(t.g.city) === norm(name) || t.g.feeds.some(function (d) { return key(d) === name; }); } // one city tile
  function synced(d) { return d.off != null && (!!d.start || (d.mid != null && d.mid !== '')); }
  function midUTC(d, view) { return d.off == null ? null : new Date(NEW_YEAR - d.off * 3600e3 - (view === 'lookback' ? YEAR : 0)).toISOString().replace('.000Z', 'Z'); }
  /* The wall has one tile per city. A city name picks that tile (its current feed); a video id picks that tile AND
   * switches it to exactly that feed. */
  function pick(list) {
    var out = [], missing = [];
    list.forEach(function (name) {
      var m = /^all$/i.test(name) ? W.tiles : W.tiles.filter(function (t) { return hitT(t, name); });
      if (!m.length) return missing.push(name);
      m.forEach(function (t) {
        var i = -1; t.g.feeds.forEach(function (d, k) { if (key(d) === name) i = k; });
        if (i >= 0 && i !== t.fi) W.feed(t, i, true);
        if (out.indexOf(t) < 0) out.push(t);
      });
    });
    return { tiles: out, missing: missing };
  }
  function label(t) { return t.fi ? key(t.d) : t.g.city; } // a city name always finds its main feed
  function otherView() { return W.view === 'live' ? 'lookback' : 'live'; }
  function whereElse(list) { return list.filter(function (n) { return S[otherView()].some(function (d) { return hit(d, n); }); }); }
  function ensureWall() { if (!W.shown && window.LB && LB.applyTheme) LB.applyTheme('nye', true); return W.shown; }
  function activated() { var u = navigator.userActivation; return !!(u && u.hasBeenActive); }
  function toast(msg) { var t = document.getElementById('toast'); if (!t) return; t.textContent = msg; t.classList.add('on'); clearTimeout(toast.k); toast.k = setTimeout(function () { t.classList.remove('on'); }, 2600); }

  /* ───────── actions (shared by links, tools and the panel) ───────── */
  function setOnly(list) {
    only = names(list);
    if (!only.length) { W.setFilter(null); return { showing: 'every city' }; }
    var known = only.filter(function (n) { return S.live.concat(S.lookback).some(function (d) { return hit(d, n); }); });
    only = known;
    // If none of the names are in the view on screen, show the whole view rather than an empty wall.
    W.setFilter(known.length ? function (d) { return !S[W.view].some(function (x) { return known.some(function (n) { return hit(x, n); }); }) || known.some(function (n) { return hit(d, n); }); } : null);
    return { showing: known.length ? known : 'every city', not_found: names(list).filter(function (n) { return known.indexOf(n) < 0; }) };
  }
  function play(list) {
    var r = pick(names(list)), started = [], skipped = [];
    var live = W.tiles.filter(function (t) { return t.p; }).length;
    r.tiles.forEach(function (t) {
      if (t.p) return started.push(label(t));
      if (live >= AUTO_MAX) return skipped.push(label(t));
      W.load(t); live++; started.push(label(t));
    });
    return { started: started, skipped_to_spare_the_device: skipped, not_found: r.missing };
  }
  /* Browsers allow sound only after the person has tapped the page. Without that tap the tiles start muted
   * and one big "Tap to hear" button appears; one tap turns all of them on. Afterwards we check the players
   * really are unmuted and bring the button back if any is still quiet. */
  function sound(list, on, vol) {
    var r = pick(names(list));
    if (on && W.oneSoundAtATime) r.tiles = r.tiles.slice(0, 1); // iPhone/iPad: one city's sound at a time
    var done = r.tiles.map(label);
    if (vol != null && !IOS) r.tiles.forEach(function (t) { W.setVolume(t, vol); });
    if (!on) { r.tiles.forEach(function (t) { W.setSound(t, false); }); pending = pending.filter(function (k) { return r.tiles.indexOf(k) < 0; }); showTap(); return { muted: done, not_found: r.missing }; }
    var direct = activated() && !IOS;
    r.tiles.forEach(function (t) {
      if (direct) W.setSound(t, true);
      else { if (!t.p) W.load(t); if (pending.indexOf(t) < 0) pending.push(t); }
    });
    if (!direct) showTap(); else verify(r.tiles, 0);
    return { sound_on: done, needs_tap: !direct && done.length > 0, not_found: r.missing,
      note: !direct && done.length ? 'Browsers only allow sound after a tap. A "Tap to hear" button is showing on the page; ask the person to tap it once.' +
        (IOS ? ' On iPhone/iPad volume is set with the device buttons.' : '') : undefined };
  }
  function verify(tiles, n) {
    setTimeout(function () {
      var quiet = tiles.filter(function (t) { return W.tiles.indexOf(t) >= 0 && t.sound && t.ready && t.p.isMuted && t.p.isMuted(); });
      var loading = tiles.some(function (t) { return W.tiles.indexOf(t) >= 0 && t.sound && !t.ready; });
      if (quiet.length) { quiet.forEach(function (t) { if (pending.indexOf(t) < 0) pending.push(t); }); showTap(); }
      else if (loading && n < 10) verify(tiles, n + 1);
    }, 1500);
  }
  function showTap() {
    pending = pending.filter(function (t) { return W.tiles.indexOf(t) >= 0 && (!t.sound || (t.ready && t.p.isMuted && t.p.isMuted())); });
    if (!pending.length) { if (tapBtn) { tapBtn.remove(); tapBtn = null; } return; }
    if (!tapBtn) {
      tapBtn = document.createElement('button'); tapBtn.className = 'btn primary wall-tap'; tapBtn.type = 'button';
      tapBtn.addEventListener('click', function () {
        var ts = pending.filter(function (t) { return W.tiles.indexOf(t) >= 0; });
        pending = []; tapBtn.remove(); tapBtn = null;
        ts.forEach(function (t) { W.setSound(t, true); }); verify(ts, 0);
      });
      sec.appendChild(tapBtn);
    }
    var cities = pending.map(function (t) { return t.g.city; });
    cities = cities.filter(function (c, i) { return cities.indexOf(c) === i; });
    tapBtn.textContent = '🔊 Tap to hear ' + (cities.length > 3 ? cities.slice(0, 3).join(', ') + ' +' + (cities.length - 3) : cities.join(' + '));
  }
  function maximize(name) {
    if (name == null || name === '' || /^(none|off|thumbnails?)$/i.test(name)) { W.maximize(null); return { maximized: null }; }
    var r = pick([String(name)]);
    if (!r.tiles.length) return { maximized: W.maxed ? label(W.maxed) : null, not_found: r.missing };
    W.maximize(r.tiles[0]); return { maximized: label(r.tiles[0]) };
  }
  function link(o) {
    o = o || {}; var now = !Object.keys(o).length; // no arguments = the wall as it is on screen; otherwise only what is asked
    var p = new URLSearchParams(); p.set('v', 'nye');
    var view = o.view || W.view; if (view === 'lookback') p.set('wall', 'lookback');
    var c = o.cities ? names(o.cities) : now ? only : [], s = o.sound ? names(o.sound) : now ? W.tiles.filter(function (t) { return t.sound; }).map(label) : [];
    var m = o.max ? o.max : now && W.maxed ? label(W.maxed) : null;
    if (c.length) p.set('city', c.join(','));
    if (o.play) p.set('play', names(o.play).join(','));
    if (s.length) p.set('sound', s.join(','));
    if (m) p.set('max', String(m));
    return BASE + '?' + p.toString().replace(/\+/g, '%20').replace(/%2C/g, ',').replace(/%28/g, '(').replace(/%29/g, ')');
  }
  function streams(view) {
    var now = Date.now();
    return S[view].map(function (d) {
      var t = W.view === view ? W.tiles.filter(function (x) { return x.g.feeds.indexOf(d) >= 0; })[0] : null, mu = midUTC(d, view);
      var e = { key: key(d), city: d.city, flag: d.flag || '', roundup: d.off == null, midnight_utc: mu,
        seconds_to_midnight_tonight: mu ? Math.round((Date.parse(mu) + (view === 'lookback' ? YEAR : 0) - now) / 1000) : null };
      if (view === 'live') e.replay_of_tonight = !!d.replay;
      if (view === 'lookback') e.synced_to_tonight = synced(d); // false = plays last year's broadcast from the start, no "jump to midnight"
      if (d.note) e.note = String(d.note);
      e.on_wall = !!t; if (t) { e.current_feed = t.d === d; e.playing = !!t.p && t.d === d; e.sound = !!t.sound && t.d === d; e.maximized = W.maxed === t && t.d === d; }
      return e;
    });
  }
  function nextMidnights() {
    var now = Date.now(), seen = {}, up = [], past = [];
    S.live.forEach(function (d) {
      var k = norm(d.city); if (seen[k] || d.off == null) return; seen[k] = 1;
      var m = NEW_YEAR - d.off * 3600e3, e = { city: d.city, flag: d.flag || '', midnight_utc: midUTC(d, 'live'),
        your_local_time: new Date(m).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), seconds: Math.round((m - now) / 1000) };
      (m > now ? up : past).push(e);
    });
    up.sort(function (a, b) { return a.seconds - b.seconds; }); past.sort(function (a, b) { return b.seconds - a.seconds; });
    return { now_utc: new Date(now).toISOString(), next: up[0] || null, upcoming: up.slice(0, 6), already_2027: past.map(function (e) { return e.city; }) };
  }

  /* ───────── 1. link API ───────── */
  function boot() {
    if (booted || !W.shown) return; booted = true;
    var q = new URLSearchParams(location.search), c = names(q.get('city')), pl = names(q.get('play')), so = names(q.get('sound')), mx = q.get('max');
    if (c.length) setOnly(c);
    if (pl.length) play(pl);
    if (so.length) sound(so, true);
    if (mx) maximize(mx);
    if ((c.length || pl.length || so.length) && !mx) setTimeout(function () { sec.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 400);
  }

  /* ───────── after every rebuild (tab switch, filter): filter chip + panel ───────── */
  function decorate() {
    var grid = sec.querySelector('.wall-grid'); if (!grid) return;
    if (chip) chip.remove(); chip = null;
    var hits = only.length && S[W.view].some(function (d) { return only.some(function (n) { return hit(d, n); }); });
    if (hits) {
      chip = document.createElement('div'); chip.className = 'wall-only';
      chip.appendChild(document.createTextNode('Showing ' + only.join(', ') + ' only'));
      var all = document.createElement('button'); all.type = 'button'; all.textContent = 'Show every city';
      all.addEventListener('click', function () { setOnly([]); var p = new URLSearchParams(location.search); p.delete('city'); var s = p.toString(); history.replaceState(history.state, '', location.pathname + (s ? '?' + s : '') + location.hash); });
      chip.appendChild(all); grid.parentNode.insertBefore(chip, grid);
    }
    if (tapBtn && !tapBtn.parentNode) tapBtn = null;
    showTap();
    if (!panel || !panel.parentNode) makePanel();
  }

  /* ───────── 3. "Use this wall with your own AI" ───────── */
  function prompt() {
    var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    var n = nextMidnights(), nx = n.next ? n.next.city : 'London';
    var ex = link({ view: 'live', cities: n.upcoming.slice(0, 3).map(function (e) { return e.city; }), sound: [nx], max: null });
    return 'I\'m on the LOVE BOMB New Year\'s Eve page. It has a wall of live ball-drop and midnight streams from cities around the world.\n' +
      'The list of streams, with each city\'s midnight in UTC, is here: ' + BASE + 'streams.json\n' +
      'How to build a link to the page is explained here: ' + BASE + 'agents.md\n' +
      'My time zone is ' + (tz || 'unknown') + '.\n\n' +
      'Please:\n1. Tell me which cities reach midnight next and what time that is for me.\n' +
      '2. Give me one link that opens the wall with just those cities, sound on for the next one. A link looks like this:\n' + ex + '\n' +
      '3. If I ask for last year, use the "One year ago" view (wall=lookback) and only promise "synced to the second" for streams marked synced_to_tonight.\n\n' +
      'If you can\'t open web pages, tell me and I\'ll paste the streams.json file.';
  }
  function copy(text, done) {
    var ok = function () { done.textContent = 'Copied ✓ — paste it into your AI'; toast('Copied 💌'); };
    var manual = function () { done.textContent = 'Select and copy:'; var ta = panel.querySelector('textarea'); ta.hidden = false; ta.value = text; ta.focus(); ta.select(); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, manual); else manual();
  }
  function makePanel() {
    panel = document.createElement('details'); panel.className = 'wall-agent';
    var sum = document.createElement('summary'); sum.textContent = '🤖 Use this wall with your own AI'; panel.appendChild(sum);
    var p = document.createElement('p'); p.className = 'dim';
    p.textContent = 'Give your AI assistant the list of streams and it can tell you which city is next and hand you a ready-made link to this wall. Nothing on this page is sent to it — you paste the prompt yourself.';
    var row = document.createElement('div'); row.className = 'row';
    var b1 = document.createElement('button'); b1.type = 'button'; b1.className = 'btn'; b1.textContent = '📋 Copy a prompt for your AI';
    var b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'btn'; b2.textContent = '🔗 Copy a link to this wall';
    var st = document.createElement('p'); st.className = 'dim wall-agent-st'; st.setAttribute('role', 'status');
    var ta = document.createElement('textarea'); ta.readOnly = true; ta.hidden = true; ta.setAttribute('aria-label', 'Text to copy');
    b1.addEventListener('click', function () { copy(prompt(), st); });
    b2.addEventListener('click', function () { copy(link(), st); });
    row.appendChild(b1); row.appendChild(b2);
    var links = document.createElement('p'); links.className = 'dim';
    [['streams.json', 'Stream list (JSON)'], ['agents.md', 'Guide for agents'], ['llms.txt', 'llms.txt']].forEach(function (l, i) {
      if (i) links.appendChild(document.createTextNode(' · '));
      var a = document.createElement('a'); a.href = BASE + l[0]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = l[1] + ' ↗'; links.appendChild(a);
    });
    var w = document.createElement('p'); w.className = 'dim';
    w.textContent = HAS_WEBMCP ? 'Your browser\'s built-in AI can also drive this wall directly: it sees tools to list the streams, find the next midnight, play, set sound and maximize.'
      : 'Browsers with built-in AI (WebMCP) get tools to drive this wall directly — list streams, next midnight, play, sound, maximize.';
    [p, row, st, ta, links, w].forEach(function (x) { panel.appendChild(x); });
    sec.appendChild(panel);
  }

  /* ───────── 2. WebMCP tools ───────── */
  var CITIES = { type: 'array', items: { type: 'string' }, maxItems: 40,
    description: 'City names as shown on the wall (e.g. "London", "New York"), a YouTube video id for one exact stream, or "all". A city name picks that city\'s first stream.' };
  var TOOLS = [
    { name: 'list_streams', ro: true, title: 'List the midnight streams',
      description: 'List every stream on the LOVE BOMB New Year\'s Eve wall for one view ("live" = tonight, "lookback" = the same night one year ago), with each city\'s midnight in UTC and whether it is playing, has sound on or is maximized.',
      schema: { type: 'object', properties: { view: { type: 'string', enum: ['live', 'lookback'], description: 'Defaults to the view on screen.' } }, additionalProperties: false },
      run: function (a) { var v = a.view === 'lookback' || a.view === 'live' ? a.view : W.view; return { view_on_screen: W.view, view: v, streams: streams(v), feed: BASE + 'streams.json' }; } },
    { name: 'next_midnight', ro: true, title: 'Next midnight',
      description: 'Which cities on the wall reach midnight (New Year 2027) next, with times in UTC and in the person\'s own time zone.',
      schema: { type: 'object', properties: {}, additionalProperties: false }, run: function () { return nextMidnights(); } },
    { name: 'get_wall_link', ro: true, title: 'Make a link to the wall',
      description: 'Build a shareable link that opens the wall in a given state. With no arguments, describes what is on screen now. Opening the link starts the players muted; sound needs one tap from the person.',
      schema: { type: 'object', properties: { view: { type: 'string', enum: ['live', 'lookback'] }, cities: CITIES, play: CITIES, sound: CITIES,
        max: { type: 'string', description: 'One city or video id to open maximized.' } }, additionalProperties: false },
      run: function (a) { return { url: link(a) }; } },
    { name: 'switch_view', title: 'Live tonight or one year ago',
      description: 'Switch the wall between "live" (tonight\'s streams) and "lookback" (last year\'s NYE broadcasts). Switching stops every player on screen.',
      schema: { type: 'object', properties: { view: { type: 'string', enum: ['live', 'lookback'] } }, required: ['view'], additionalProperties: false },
      run: function (a) { var ok = W.setView(a.view); return { ok: ok, view: W.view }; } },
    { name: 'show_cities', title: 'Show only some cities',
      description: 'Show only these cities on the wall (all of each city\'s streams). Pass an empty list to show every city again.',
      schema: { type: 'object', properties: { cities: CITIES }, required: ['cities'], additionalProperties: false },
      run: function (a) { return setOnly(a.cities); } },
    { name: 'play_streams', title: 'Start players',
      description: 'Start these streams playing, muted, in their thumbnail tiles. At most ' + AUTO_MAX + ' players run at once on this device.',
      schema: { type: 'object', properties: { cities: CITIES }, required: ['cities'], additionalProperties: false },
      run: function (a) { return play(a.cities); } },
    { name: 'set_sound', title: 'Sound on or off',
      description: 'Turn sound on or off for these streams; several can be on at once and mix. If the person has not tapped the page yet, a "Tap to hear" button appears and they must tap it once. Volume is ignored on iPhone/iPad.',
      schema: { type: 'object', properties: { cities: CITIES, on: { type: 'boolean' }, volume: { type: 'integer', minimum: 0, maximum: 100 } }, required: ['cities', 'on'], additionalProperties: false },
      run: function (a) { return sound(a.cities, a.on !== false, a.volume); } },
    { name: 'jump_to_midnight', title: 'Jump to midnight',
      description: 'Jump one tile to just before its midnight. Only works where the midnight moment is verified: synced look-back streams and tonight\'s replays with a known midnight. Others return an error instead of guessing.',
      schema: { type: 'object', properties: { city: { type: 'string', description: 'City name or video id.' } }, required: ['city'], additionalProperties: false },
      run: function (a) {
        var r = pick([String(a.city || '')]), t = r.tiles[0];
        if (!t) return { ok: false, not_found: r.missing };
        var ok = W.view === 'lookback' ? W.synced(t.d) : !!(t.d.replay && t.d.mid != null);
        if (!ok) return { ok: false, city: t.g.city, reason: 'No verified midnight time for this stream, so the wall does not pretend to know where midnight is.' };
        if (!t.jumped) W.jump(t); return { ok: true, city: t.g.city };
      } },
    { name: 'maximize_stream', title: 'Maximize one stream',
      description: 'Show one stream large (better picture), or pass "thumbnails" to go back to the wall of small tiles.',
      schema: { type: 'object', properties: { city: { type: 'string', description: 'City name, video id, or "thumbnails".' } }, required: ['city'], additionalProperties: false },
      run: function (a) { return maximize(a.city); } }
  ];
  var HAS_WEBMCP = !!((document.modelContext && document.modelContext.registerTool) || (window.toolManager && window.toolManager.registerTool) || (navigator.modelContext && navigator.modelContext.registerTool));
  function register() {
    if (!HAS_WEBMCP) return;
    var mc = document.modelContext, tm = window.toolManager, old = navigator.modelContext;
    TOOLS.forEach(function (t) {
      var exec = function (input) {
        return new Promise(function (res) {
          var a = input && typeof input === 'object' ? input : {};
          var switched = !W.shown; ensureWall();
          var r = t.run(a); if (switched) r.note_theme = 'Switched the page to the NYE theme, where the wall lives.';
          res(r);
        });
      };
      var p;
      try {
        if (mc && mc.registerTool) // Chrome / Edge (origin trial 149–162, chrome://flags "WebMCP")
          p = mc.registerTool({ name: t.name, title: t.title, description: t.description, inputSchema: t.schema, annotations: { readOnlyHint: !!t.ro }, execute: exec });
        else if (tm && tm.registerTool) // Community Group draft, Dec 2026
          p = tm.registerTool({ name: t.name, execute: exec, naturalLanguageProperties: { title: t.title, description: t.description, inputSchema: t.schema,
            outputSchema: { type: 'object' }, annotations: { effectHint: t.ro ? 'none' : 'modifies' } } });
        else // older Chrome builds and the MCP-B extension polyfill: MCP-style content result
          p = old.registerTool({ name: t.name, description: t.description, inputSchema: t.schema, annotations: { readOnlyHint: !!t.ro },
            execute: function (i) { return exec(i).then(function (r) { return { content: [{ type: 'text', text: JSON.stringify(r) }], structuredContent: r }; }); } });
      } catch (e) { p = null; }
      if (p && typeof p.catch === 'function') p.catch(function () {});
    });
  }

  window.LBWallAgent = { tools: TOOLS, link: link, prompt: prompt, nextMidnights: nextMidnights }; // console + tests
  document.addEventListener('lb:wall', function () { decorate(); boot(); });
  sec.addEventListener('click', function () { if (tapBtn) setTimeout(showTap, 60); }); // a tile's own 🔇 tap can make the button unnecessary
  if (W.shown) { decorate(); boot(); }
  register();
})();
