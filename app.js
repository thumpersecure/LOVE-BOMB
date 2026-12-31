/* LOVE BOMB — app. Reads LB_THEMES (themes.js) and runs the page. No trackers, no ads, no API calls.
 * (The optional NYE city wall, wall.js, is the one place YouTube players appear.) */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var qs = new URLSearchParams(location.search);
  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NYE = new Date(2027, 0, 1, 0, 0, 0); // local midnight, wherever the visitor is

  function clean(s) { return ('' + (s || '')).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 40); }
  function resolveTheme(raw) {
    var v = ('' + (raw || '')).toLowerCase().trim();
    if (LB_ALIASES.hasOwnProperty(v)) return LB_ALIASES[v];
    return LB_THEMES[v] ? v : 'classic';
  }
  function vibrate(p) { // Chrome refuses (and logs) vibration before the visitor's first tap
    var ua = navigator.userActivation; if (ua && !ua.hasBeenActive) return;
    try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {}
  }
  function toast(msg) { var t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('on'); }, 2200); }

  var state = {
    id: resolveTheme(qs.get('v')),
    from: clean(qs.get('from')), to: clean(qs.get('to')),
    lang: pickLang(), card: 0, resolution: '', opened: false
  };

  function pickLang() {
    var l = (qs.get('lang') || '').toLowerCase();
    if (LB_LANGS[l]) return l;
    var c = (qs.get('country') || '').toUpperCase();
    if (LB_COUNTRY_LANG[c]) return LB_COUNTRY_LANG[c];
    var nav = ((navigator.language || 'en') + '').slice(0, 2).toLowerCase();
    return LB_LANGS[nav] ? nav : 'en';
  }

  /* ───────── Theme ───────── */
  function T() { return LB_THEMES[state.id]; }
  function isNewYear() { return Date.now() >= NYE.getTime(); }

  function applyTheme(id, switching) {
    state.id = id; state.card = 0; state.resolution = '';
    var t = T();
    document.documentElement.style.setProperty('--accent', t.accent);
    document.body.className = 't-' + id + (state.opened ? ' opened' : '');
    $('theme-chip').textContent = t.emoji + ' ' + t.label;
    $('kicker').textContent = t.label === 'Classic' ? 'A love bomb' : 'A love bomb · ' + t.label;
    $('open-btn').style.animationDuration = (120 / t.bpm).toFixed(2) + 's';
    renderHook(); renderTelegram(); renderMoment(); renderDeck(); renderSong();
    FX.setMode(t.particles, t.accent);
    var nudge = $('nye-nudge'); if (nudge) nudge.hidden = id === 'nye';
    if (window.LBWall) LBWall.theme(id === 'nye');
    if (switching) { Music.switchTo(t.mood); updateUrl(); buildShare(); }
    document.querySelectorAll('.theme-btn').forEach(function (b) { b.setAttribute('aria-current', b.dataset.id === id ? 'true' : 'false'); });
  }

  function renderHook() {
    var t = T(), h = $('hook'), name = state.from, title;
    if (state.id === 'nye') title = isNewYear() ? (name ? name + ' started 2027 by sending you love.' : 'Happy 2027. Someone started the year by loving you.')
                                               : (name || 'Someone') + ' is sending you love into 2027.';
    else if (state.id === 'world') title = LB_LANGS[state.lang].title;
    else title = (name || 'Someone') + ' just sent you a love bomb.';
    h.textContent = title;
    h.dir = state.id === 'world' && LB_LANGS[state.lang].dir ? 'rtl' : 'auto';
    $('hook-sub').textContent = t.hook || 'Not the scary kind. The kind that says you matter.';
    var tag = $('from-tag');
    tag.hidden = !name; if (name) tag.textContent = 'From ' + name + ', with love';
  }

  function renderTelegram() {
    var t = T(), lang = LB_LANGS[state.lang];
    $('t-from').textContent = state.from ? state.from + ', who loves you' : t.from;
    $('t-to').textContent = state.to || t.to;
    $('t-re').textContent = t.re;
    var body = $('t-body');
    body.textContent = state.id === 'world' ? lang.body + (state.lang !== 'en' ? '  — ' + LB_LANGS.en.body : '') : t.body;
    body.dir = state.id === 'world' && lang.dir ? 'rtl' : 'auto';
    $('t-when').textContent = 'Delivered ' + new Date().toLocaleString([], { weekday: 'long', hour: 'numeric', minute: '2-digit' });
  }

  function renderSong() {
    var s = T().song;
    $('song-link').href = s.url;
    $('song-link').setAttribute('aria-label', 'Song pick: ' + s.title + ' by ' + s.artist + ' (opens YouTube)');
    $('song-title').textContent = s.title;
    Music.label();
  }

  /* ───────── Theme moments ───────── */
  var countdownTimer = null;
  function renderMoment() {
    var m = $('moment'), t = T();
    clearInterval(countdownTimer); m.innerHTML = ''; m.hidden = !t.extra;
    if (!t.extra) return;
    if (t.extra === 'sculpture') {
      m.innerHTML = '<div class="sculpture" aria-label="LOVE"><span>L</span><span>O</span><span>V</span><span>E</span></div>' +
        '<p class="muted">Robert Indiana’s LOVE, in the park that took its name. Same message, now pointed at you.</p>';
    } else if (t.extra === 'history') {
      m.innerHTML = '<div class="history"><p class="kicker">September 26, 1983</p>' +
        '<p>A Soviet early-warning system reported American missiles on the way. The officer on duty, Stanislav Petrov, judged it a false alarm and reported a system malfunction instead of an attack. He was right — sunlight on clouds had fooled the satellites.</p>' +
        '<p class="muted" style="margin-top:10px">The same year, NENA sang about 99 balloons mistaken for an attack. One pause, one question, one person choosing not to escalate — that is what love looks like at the scale of the world.</p></div>';
    } else if (t.extra === 'lovestar') {
      m.innerHTML = '<p class="kicker">Love Star protocol</p><div class="space" id="space"><button class="star-btn" id="star-btn" aria-label="Fire love at the planet">💗</button><div class="planet" id="planet"></div></div>' +
        '<p class="muted" id="star-msg" style="margin-top:12px">Tap the Love Star three times to save the planet with love.</p>';
      var hits = 0;
      $('star-btn').addEventListener('click', function () {
        var l = document.createElement('div'); l.className = 'laser'; l.style.top = (40 + Math.random() * 20) + '%';
        $('space').appendChild(l); setTimeout(function () { l.remove(); }, 600); vibrate(20);
        if (++hits === 3) { $('planet').classList.add('saved'); $('star-msg').textContent = 'Planet saved — with nothing but love. 💚'; vibrate([60, 40, 120]);
          var r = $('planet').getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2, 40); }
      });
    } else if (t.extra === 'world') {
      var lang = LB_LANGS[state.lang];
      m.innerHTML = '<p class="world-love" id="world-love"></p><p class="dim" id="world-name"></p><div class="lang-pick" id="lang-pick" role="group" aria-label="Language"></div>';
      $('world-love').textContent = lang.love; $('world-love').dir = lang.dir || 'auto';
      $('world-name').textContent = lang.name;
      Object.keys(LB_LANGS).forEach(function (code) {
        var b = document.createElement('button'); b.textContent = LB_LANGS[code].name; b.lang = code;
        b.setAttribute('aria-pressed', code === state.lang ? 'true' : 'false');
        b.addEventListener('click', function () { state.lang = code; renderHook(); renderTelegram(); renderMoment(); updateUrl(); buildShare(); });
        $('lang-pick').appendChild(b);
      });
    } else if (t.extra === 'countdown') {
      tickCountdown(); countdownTimer = setInterval(tickCountdown, 1000);
    }
  }

  var celebrated = false;
  function tickCountdown() {
    var m = $('moment'), left = NYE.getTime() - Date.now();
    if (left <= 0) {
      if (!m.querySelector('.big-year')) {
        m.innerHTML = '<p class="kicker">Happy New Year</p><div class="big-year">2027</div><p class="muted">Welcome to a new year. Start it the way you mean to go on — loving out loud.</p>' + (document.getElementById('wall') ? '<a class="btn wall-jumpchip" href="#wall">🌍 Watch midnight around the world ↓</a>' : '');
        renderHook();
      }
      if (!celebrated && left > -60000) { celebrated = true; celebrate(); }
      return;
    }
    var s = Math.floor(left / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), mi = Math.floor(s % 3600 / 60), se = s % 60;
    if (!m.querySelector('.countdown')) {
      m.innerHTML = '<p class="kicker">Countdown to 2027 · your time</p><div class="countdown" role="timer" aria-live="off">' +
        '<div><b id="cd-d"></b><span>days</span></div><div><b id="cd-h"></b><span>hours</span></div><div><b id="cd-m"></b><span>min</span></div><div><b id="cd-s"></b><span>sec</span></div></div>' +
        '<p class="muted">Keep this open at midnight — it celebrates with you.</p>' + (document.getElementById('wall') ? '<a class="btn wall-jumpchip" href="#wall">🌍 Watch midnight around the world ↓</a>' : '');
    }
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    $('cd-d').textContent = d; $('cd-h').textContent = p(h); $('cd-m').textContent = p(mi); $('cd-s').textContent = p(se);
    if (s <= 10 && s > 0) { vibrate(25); FX.burst(innerWidth / 2, innerHeight * 0.4, 8); }
  }
  function celebrate() {
    vibrate([200, 100, 200, 100, 400]);
    var n = 0, iv = setInterval(function () { FX.firework(innerWidth * (0.15 + Math.random() * 0.7), innerHeight * (0.15 + Math.random() * 0.35)); if (++n > 24) clearInterval(iv); }, 260);
    toast('Happy New Year! 🥂 Welcome to 2027');
  }

  /* ───────── Affirmation / resolution deck ───────── */
  function cards() { return T().cards || LB_DEFAULT_CARDS; }
  function renderDeck() {
    var t = T();
    $('deck-title').textContent = t.cardsTitle || 'In case you needed a reminder';
    $('aff-next').textContent = state.id === 'nye' ? 'Show another ↻' : 'Another one ↻';
    showCard(false);
  }
  function showCard(animate) {
    var a = $('aff'), list = cards(), i = state.card % list.length;
    var set = function () {
      a.textContent = list[i];
      a.classList.toggle('picked', state.id === 'nye' && state.resolution === list[i]);
      a.setAttribute('aria-label', state.id === 'nye' ? 'Resolution: ' + list[i] + '. Tap to choose it.' : list[i] + '. Tap for another.');
      $('dots').innerHTML = list.map(function (_, k) { return '<i' + (k === i ? ' class="on"' : '') + '></i>'; }).join('');
    };
    if (!animate || reduceMotion) return set();
    a.classList.add('flip'); setTimeout(function () { set(); a.classList.remove('flip'); }, 300);
  }
  function nextCard() { state.card++; showCard(true); vibrate(12); }
  function tapCard() {
    if (state.id !== 'nye') return nextCard();
    var list = cards(); state.resolution = list[state.card % list.length];
    $('aff').classList.add('picked'); vibrate([20, 30, 20]); buildShare();
    toast('Resolution picked — it goes in your message');
  }

  /* ───────── Sharing ───────── */
  function linkFor(includeNames) {
    // Each theme has its own small page (/nye/, /world/ …) so chat apps show that theme's preview card.
    var p = new URLSearchParams();
    if (state.id === 'world') p.set('lang', state.lang);
    if (includeNames) {
      var f = clean($('in-from').value), to = clean($('in-to').value);
      if (f) p.set('from', f); if (to) p.set('to', to);
    }
    var q = p.toString();
    var dir = location.pathname.replace(/[^\/]*$/, '') + (state.id === 'classic' ? '' : state.id + '/');
    return location.origin + dir + (q ? '?' + q : '');
  }
  function shareText() {
    var to = clean($('in-to').value), lead = to ? to + ', ' : '';
    if (state.id === 'nye') return lead + 'here’s a New Year’s love bomb for you 🥂' + (state.resolution ? '\nMy 2027 love resolution: ' + state.resolution : '');
    return lead + 'you’ve been love bombed 💌';
  }
  function buildShare() {
    var url = linkFor(true), text = shareText(), full = text + '\n' + url;
    $('link-preview').textContent = url;
    $('sms-btn').href = 'sms:?&body=' + encodeURIComponent(full);
    $('wa-btn').href = 'https://wa.me/?text=' + encodeURIComponent(full);
    $('mail-btn').href = 'mailto:?subject=' + encodeURIComponent(state.id === 'nye' ? 'A New Year’s love bomb 🥂' : 'You’ve been love bombed 💌') + '&body=' + encodeURIComponent(full);
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (res, rej) {
      var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); try { document.execCommand('copy') ? res() : rej(); } catch (e) { rej(e); } ta.remove();
    });
  }
  function updateUrl() {
    var p = new URLSearchParams(location.search);
    if (state.id === 'classic') p.delete('v'); else p.set('v', state.id);
    p.delete('country'); if (state.id === 'world') p.set('lang', state.lang); else p.delete('lang');
    if (state.id !== 'nye') p.delete('wall'); // the city wall lives on the NYE theme only
    var q = p.toString(); history.replaceState(history.state, '', location.pathname + (q ? '?' + q : '') + location.hash);
  }

  /* ───────── Particles: hearts, rainbow, balloons, stars, fireworks ───────── */
  var FX = (function () {
    var c = $('fx'), g = c.getContext('2d'), W = 0, H = 0, dpr = 1, parts = [], stars = [], mode = 'hearts', accent = '#ff5fa8', running = true, last = 0, spawnAcc = 0;
    var MAX = innerWidth < 700 ? 140 : 240;
    function resize() { dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); makeStars(); }
    function makeStars() { stars = []; if (mode !== 'stars' && mode !== 'fireworks') return; for (var i = 0; i < (W * H) / 5000; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.3 + .2, p: Math.random() * 6 }); }
    function hsl(h, l) { return 'hsl(' + h + ',95%,' + (l || 66) + '%)'; }
    function color() {
      if (mode === 'rainbow') return hsl(Math.random() * 360);
      if (mode === 'balloons') return Math.random() < .8 ? '#ff2e4d' : '#ff6b81';
      if (mode === 'fireworks') return ['#ffd56b', '#fff1c4', '#ff9ec7', accent][Math.random() * 4 | 0];
      return Math.random() < .7 ? accent : ['#ffb3d4', '#ffffff', '#ff8fc0'][Math.random() * 3 | 0];
    }
    function heartPath(x, y, s) {
      g.beginPath(); g.moveTo(x, y + s * .3);
      g.bezierCurveTo(x, y, x - s * .5, y - s * .1, x - s * .5, y + s * .25);
      g.bezierCurveTo(x - s * .5, y + s * .55, x, y + s * .75, x, y + s);
      g.bezierCurveTo(x, y + s * .75, x + s * .5, y + s * .55, x + s * .5, y + s * .25);
      g.bezierCurveTo(x + s * .5, y - s * .1, x, y, x, y + s * .3); g.fill();
    }
    function add(p) { if (parts.length < MAX) parts.push(p); }
    function ambient() {
      if (mode === 'balloons') add({ k: 'b', x: Math.random() * W, y: H + 40, vx: (Math.random() - .5) * .3, vy: -(.6 + Math.random() * .7), s: 14 + Math.random() * 12, a: .85, col: color(), life: 1e9, sw: Math.random() * 6 });
      else if (mode === 'fireworks') { if (Math.random() < .35) rocket(); }
      else if (mode === 'stars') { if (Math.random() < .25) add({ k: 's', x: Math.random() * W, y: -10, vx: -3 - Math.random() * 3, vy: 2.5 + Math.random() * 2, a: 1, life: 80, col: '#bfe9ff' }); }
      else add({ k: 'h', x: Math.random() * W, y: -30, vx: (Math.random() - .5) * .4, vy: .5 + Math.random() * .8, s: 8 + Math.random() * 14, a: .55 + Math.random() * .35, col: color(), life: 1e9, rot: Math.random() * 6, vr: (Math.random() - .5) * .02 });
    }
    function rocket(x, y) { add({ k: 'r', x: x || W * (.15 + Math.random() * .7), y: H + 10, vx: (Math.random() - .5) * .8, vy: -(7 + Math.random() * 3), ty: y || H * (.15 + Math.random() * .35), a: 1, life: 1e9, col: '#fff3cf' }); }
    function explode(x, y) {
      var col = color(), n = innerWidth < 700 ? 34 : 48, sc = 0.22 + Math.random() * .12;
      for (var i = 0; i < n; i++) { // heart-shaped shell: x=16sin³t, y=13cos t−5cos2t−2cos3t−cos4t
        var t = i / n * Math.PI * 2, hx = 16 * Math.pow(Math.sin(t), 3), hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        add({ k: 'f', x: x, y: y, vx: hx * sc, vy: hy * sc, a: 1, life: 70 + Math.random() * 20, col: col, g: .045 });
      }
    }
    function burst(x, y, n) {
      if (mode === 'fireworks') return explode(x, y);
      for (var i = 0; i < (n || 18); i++) { var ang = Math.random() * Math.PI * 2, sp = 2 + Math.random() * 5;
        add({ k: mode === 'balloons' ? 'b' : 'h', x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 1, s: 8 + Math.random() * 12, a: 1, col: color(), life: 70 + Math.random() * 40, rot: 0, vr: 0, drag: .96, sw: 0 }); }
    }
    function frame(ts) {
      if (!running) return;
      var dt = Math.min(3, (ts - last) / 16.7 || 1); last = ts;
      g.clearRect(0, 0, W, H);
      for (var i = 0; i < stars.length; i++) { var st = stars[i]; st.p += .03 * dt; g.globalAlpha = .35 + Math.sin(st.p) * .3; g.fillStyle = '#fff'; g.fillRect(st.x, st.y, st.r, st.r); }
      if (!reduceMotion) { spawnAcc += dt * (mode === 'fireworks' ? .04 : mode === 'stars' ? .08 : .12); while (spawnAcc > 1) { ambient(); spawnAcc--; } }
      for (var j = parts.length - 1; j >= 0; j--) {
        var p = parts[j];
        if (p.drag) { p.vx *= p.drag; p.vy = p.vy * p.drag + .05; }
        if (p.g) { p.vy += p.g * dt; p.vx *= .985; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
        if (p.k === 'r' && p.y <= p.ty) { explode(p.x, p.y); parts.splice(j, 1); continue; }
        if (p.life < 30) p.a = Math.max(0, p.life / 30);
        if (p.life <= 0 || p.y > H + 60 || p.y < -80 || p.x < -80 || p.x > W + 80) { parts.splice(j, 1); continue; }
        g.globalAlpha = p.a; g.fillStyle = p.col; g.strokeStyle = p.col;
        if (p.k === 'h') { p.rot += p.vr * dt; g.save(); g.translate(p.x, p.y); g.rotate(Math.sin(p.rot) * .4); heartPath(0, -p.s / 2, p.s); g.restore(); }
        else if (p.k === 'b') { p.sw += .03 * dt; var bx = p.x + Math.sin(p.sw) * 6; g.beginPath(); g.ellipse(bx, p.y, p.s * .8, p.s, 0, 0, 7); g.fill();
          g.globalAlpha = p.a * .5; g.beginPath(); g.moveTo(bx, p.y + p.s); g.quadraticCurveTo(bx - 5, p.y + p.s * 1.8, bx + 2, p.y + p.s * 2.6); g.lineWidth = 1; g.stroke(); }
        else if (p.k === 's') { g.lineWidth = 1.5; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 8, p.y - p.vy * 8); g.stroke(); }
        else { g.beginPath(); g.arc(p.x, p.y, p.k === 'r' ? 2.4 : 2, 0, 7); g.fill(); }
      }
      g.globalAlpha = 1;
      requestAnimationFrame(frame);
    }
    addEventListener('resize', resize);
    document.addEventListener('visibilitychange', function () { running = !document.hidden; if (running) { last = performance.now(); requestAnimationFrame(frame); } });
    resize(); requestAnimationFrame(frame);
    return {
      setMode: function (m, a) { mode = m; accent = a; parts = []; makeStars(); },
      burst: burst, firework: function (x, y) { mode === 'fireworks' ? rocket(x, y) : burst(x, y, 24); }
    };
  })();

  /* ───────── Music: original track if present, else an in-browser music box. Never YouTube. ───────── */
  var MOODS = {
    warm:      { name: 'Warm pop',        root: 60, bpm: 108, prog: [[0,4,7],[7,11,14],[9,12,16],[5,9,12]], kick: true },
    gentle:    { name: 'Gentle acoustic', root: 62, bpm: 80,  prog: [[0,4,7],[5,9,12],[9,12,16],[7,11,14]] },
    city:      { name: 'City lights',     root: 57, bpm: 92,  prog: [[2,5,9,12],[7,11,14,17],[0,4,7,11],[9,12,16,19]] },
    disco:     { name: 'Proud disco',     root: 60, bpm: 120, prog: [[9,12,16],[5,9,12],[0,4,7],[7,11,14]], kick: true },
    piano:     { name: 'Hopeful piano',   root: 60, bpm: 72,  prog: [[0,4,7],[4,7,11],[5,9,12],[7,11,14]] },
    cinematic: { name: 'Across the galaxy', root: 55, bpm: 80, prog: [[0,4,7],[8,12,15],[5,9,12],[7,11,14]] },
    synth80s:  { name: 'Synth 1983',      root: 57, bpm: 116, prog: [[0,3,7],[8,12,15],[3,7,10],[10,14,17]], kick: true },
    nye:       { name: 'Auld Lang Syne',  root: 60, bpm: 84,  prog: [[0,4,7],[7,11,14],[0,4,7],[5,9,12],[0,4,7],[7,11,14],[5,9,12],[0,4,7]], melody: true }
  };
  // Auld Lang Syne (traditional, public domain) — [semitones above C4, start beat, length]; 32-beat loop, last note is the pickup.
  var AULD = [[12,0,1.5],[12,1.5,.5],[12,2,1],[16,3,1],[14,4,1.5],[12,5.5,.5],[14,6,1],[16,7,1],[12,8,1.5],[12,9.5,.5],[16,10,1],[19,11,1],[21,12,3],[21,15,1],
              [19,16,1.5],[16,17.5,.5],[16,18,1],[12,19,1],[14,20,1.5],[12,21.5,.5],[14,22,1],[16,23,.5],[14,23.5,.5],[12,24,1.5],[9,25.5,.5],[9,26,1],[7,27,1],[12,28,3],[7,31,1]];

  var Music = (function () {
    var ctx = null, out = null, delay = null, audio = null, mood = null, playing = false, usingSynth = false, timer = null, nextT = 0, step = 0, missing = {};
    function unlock() {
      if (!ctx) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        ctx = new AC(); out = ctx.createGain(); out.gain.value = 0; var comp = ctx.createDynamicsCompressor(); out.connect(comp); comp.connect(ctx.destination);
        delay = ctx.createDelay(1); var fb = ctx.createGain(); fb.gain.value = .28; var wet = ctx.createGain(); wet.gain.value = .3;
        delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(out); }
      if (ctx.state === 'suspended') ctx.resume();
    }
    function midi(n) { return 440 * Math.pow(2, (n - 69) / 12); }
    function tone(freq, t, dur, type, vol, send) {
      var o = ctx.createOscillator(), e = ctx.createGain(); o.type = type; o.frequency.value = freq;
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vol, t + .012); e.gain.exponentialRampToValueAtTime(.0008, t + dur);
      o.connect(e); e.connect(out); if (send) e.connect(delay); o.start(t); o.stop(t + dur + .05);
    }
    function pad(notes, t, dur) {
      var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; f.connect(out);
      notes.forEach(function (n) { [-6, 6].forEach(function (det) {
        var o = ctx.createOscillator(), e = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = midi(n); o.detune.value = det;
        e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.018, t + .5); e.gain.setValueAtTime(.018, t + dur - .4); e.gain.linearRampToValueAtTime(0, t + dur);
        o.connect(e); e.connect(f); o.start(t); o.stop(t + dur + .05); }); });
    }
    function kick(t) { var o = ctx.createOscillator(), e = ctx.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(42, t + .18);
      e.gain.setValueAtTime(.5, t); e.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(e); e.connect(out); o.start(t); o.stop(t + .32); }
    function schedule() {
      var M = MOODS[mood], beat = 60 / M.bpm, eighth = beat / 2;
      while (nextT < ctx.currentTime + .15) {
        var bar = Math.floor(step / 8), inBar = step % 8, ch = M.prog[bar % M.prog.length].map(function (x) { return x + M.root; });
        if (inBar === 0) { pad(ch, nextT, beat * 4); tone(midi(ch[0] - 24), nextT, beat * 1.8, 'sine', .22); }
        if (inBar === 4) tone(midi(ch[0] - 24), nextT, beat * 1.8, 'sine', .18);
        if (M.kick && inBar % 2 === 0) kick(nextT);
        if (M.melody) {
          var b = (step % 64) / 2; // beats into the 32-beat tune
          AULD.forEach(function (n) { if (n[1] >= b && n[1] < b + .5) { var at = nextT + (n[1] - b) * beat; tone(midi(60 + n[0]), at, n[2] * beat + .6, 'triangle', .2, true); tone(midi(72 + n[0]), at, .5, 'sine', .05); } });
        } else {
          var pat = [0, 1, 2, 1, 3, 2, 1, 2], idx = pat[inBar] % ch.length, oct = pat[inBar] >= ch.length ? 12 : 0;
          tone(midi(ch[idx] + 12 + oct), nextT, .7, 'triangle', .1, true); tone(midi(ch[idx] + 24 + oct), nextT, .3, 'sine', .025);
        }
        nextT += eighth; step++;
      }
    }
    function startSynth() {
      usingSynth = true; unlock(); if (!ctx) return;
      delay.delayTime.value = (60 / MOODS[mood].bpm) * .75;
      out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setValueAtTime(out.gain.value, ctx.currentTime); out.gain.linearRampToValueAtTime(.8, ctx.currentTime + 1.5);
      nextT = ctx.currentTime + .1; step = 0; clearInterval(timer); timer = setInterval(schedule, 40); schedule(); label();
    }
    function stopSynth() { clearInterval(timer); timer = null; if (ctx && out) { out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setValueAtTime(out.gain.value, ctx.currentTime); out.gain.linearRampToValueAtTime(0, ctx.currentTime + .4); } }
    function start() {
      unlock(); if (playing) return; mood = T().mood; playing = true; document.body.classList.add('playing'); $('play-btn').textContent = '❚❚'; $('play-btn').setAttribute('aria-label', 'Pause music');
      if (missing[mood]) return startSynth();
      usingSynth = false; label();
      audio = new Audio('assets/music/' + mood + '.mp3'); audio.loop = true; audio.volume = .85;
      var mine = audio;
      audio.addEventListener('error', function () { if (audio !== mine) return; missing[mood] = true; audio = null; if (playing) startSynth(); });
      audio.play().catch(function (e) { if (audio !== mine) return; if (e && e.name === 'NotAllowedError') { pause(); } });
    }
    function pause() {
      playing = false; document.body.classList.remove('playing'); $('play-btn').textContent = '▶'; $('play-btn').setAttribute('aria-label', 'Play music');
      if (audio) { audio.pause(); audio = null; } stopSynth();
    }
    function label() {
      var m = MOODS[T().mood];
      $('track-name').firstChild.nodeValue = (usingSynth ? 'Music box · ' : 'Original soundtrack · ') + m.name;
      $('track-sub').textContent = usingSynth ? 'ad-free · plays in your browser' : 'ad-free · made for this page';
    }
    return {
      unlock: unlock, start: start, pause: pause, label: label,
      toggle: function () { playing ? pause() : start(); },
      switchTo: function () { if (playing) { pause(); start(); } else label(); },
      get playing() { return playing; }
    };
  })();

  /* ───────── Star Wars opening crawl (original text) ───────── */
  function crawl(done) {
    var el = document.createElement('div'); el.className = 'crawl'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Opening crawl — tap to skip');
    el.innerHTML = '<div class="text"><h3>LOVE WARS</h3><p class="ep">Episode MMXXVII<br>A NEW HEART</p><br><p>It is a period of noise. Across the galaxy, fear travels faster than light, and kindness has gone quiet.</p><br>' +
      '<p>But one rebel has found a weakness in the darkness: it cannot survive a message of love sent on purpose.</p><br><p>Racing through hyperspace, that message is now arriving at its target — YOU…</p></div><div class="skip">TAP TO SKIP</div>';
    document.body.appendChild(el); document.body.style.overflow = 'hidden';
    var end = function () { if (!el.parentNode) return; el.style.transition = 'opacity .8s'; el.style.opacity = '0'; setTimeout(function () { el.remove(); document.body.style.overflow = ''; done(); }, 800); };
    el.addEventListener('click', end); setTimeout(end, reduceMotion ? 4000 : 26000);
  }

  /* ───────── Wiring ───────── */
  function openBomb() {
    var b = $('open-btn').getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    if (window.LBWall && LBWall.loud) Music.unlock(); else Music.start(); // never play the soundtrack over city streams you turned on
    vibrate([40, 30, 40, 30, 90]);
    var toWall = state.id === 'nye' && $('wall') && !$('wall').hidden && (location.hash === '#wall' || qs.has('wall'));
    var go = function () { $(toWall ? 'wall' : 'message').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); };
    if (state.id === 'nye' && isNewYear() && !celebrated) { celebrated = true; setTimeout(celebrate, 500); }
    if (state.opened) return go();
    state.opened = true; document.body.classList.add('opened');
    FX.firework(cx, cy); FX.burst(cx, cy, 36);
    $('open-label').textContent = 'Opened — scroll ↓';
    if (state.id === 'starwars') crawl(go); else setTimeout(go, reduceMotion ? 0 : 650);
  }

  function buildThemeGrid() {
    var grid = $('theme-grid'), order = ['classic', 'nye', 'friend', 'kids', 'world', 'lgbtq', 'philly', 'nyc', 'usa', 'redballoons', 'starwars'];
    order.forEach(function (id) {
      var t = LB_THEMES[id], b = document.createElement('button'); b.className = 'theme-btn'; b.dataset.id = id;
      b.innerHTML = '<span style="font-size:1.3rem"></span><span><span class="n"></span>' + (t.isNew ? '<small>NEW</small>' : '') + '</span>';
      b.firstChild.textContent = t.emoji; b.querySelector('.n').textContent = t.label;
      b.addEventListener('click', function () { closeSheet(); applyTheme(id, true); scrollTo({ top: 0, behavior: 'smooth' }); });
      grid.appendChild(b);
    });
  }
  function openSheet() { $('sheet').hidden = false; $('sheet-close').focus(); }
  function closeSheet() { $('sheet').hidden = true; $('theme-open').focus(); }

  buildThemeGrid();
  applyTheme(state.id, false);
  buildShare();
  (function seasonalNudge() { // Dec 20 – Jan 7: point other themes at the NYE edition
    var d = new Date(), m = d.getMonth(), day = d.getDate();
    if (!((m === 11 && day >= 20) || (m === 0 && day <= 7))) return;
    var b = document.createElement('button'); b.className = 'chip new'; b.id = 'nye-nudge'; b.style.marginBottom = '22px';
    b.textContent = '🥂 NYE 2027 · live midnights around the world';
    b.addEventListener('click', function () { applyTheme('nye', true); });
    $('gate').insertBefore(b, $('gate').firstChild);
  })();

  $('open-btn').addEventListener('click', openBomb);
  $('play-btn').addEventListener('click', function () { Music.toggle(); });
  $('aff').addEventListener('click', tapCard);
  $('aff').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapCard(); } });
  $('aff-next').addEventListener('click', nextCard);
  $('theme-open').addEventListener('click', openSheet);
  $('sheet-close').addEventListener('click', closeSheet);
  $('sheet').addEventListener('click', function (e) { if (e.target === this) closeSheet(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('sheet').hidden) closeSheet(); });
  ['in-from', 'in-to'].forEach(function (id) { $(id).addEventListener('input', buildShare); });
  $('share-btn').addEventListener('click', function () {
    var url = linkFor(true), text = shareText();
    if (navigator.share) navigator.share({ title: 'You’ve been love bombed 💌', text: text, url: url }).catch(function () {});
    else copy(text + '\n' + url).then(function () { toast('Copied — paste it to someone you love'); }, function () { toast(url); });
  });
  $('copy-btn').addEventListener('click', function () { copy(linkFor(true)).then(function () { toast('Link copied 💌'); }, function () { toast(linkFor(true)); }); });
  document.addEventListener('pointerdown', function (e) {
    if (e.target.closest('button,a,input,.sheet,.player,.wall')) return;
    FX.burst(e.clientX, e.clientY, 12);
  }, { passive: true });

  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { threshold: .15 }) : null;
  document.querySelectorAll('.reveal').forEach(function (el) { io ? io.observe(el) : el.classList.add('in'); });

  window.LB = { state: state, applyTheme: applyTheme, Music: Music, FX: FX, toast: toast }; // handy for testing in the console
})();
