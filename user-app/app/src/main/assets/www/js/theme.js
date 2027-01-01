/* X4 SKINS 18 MAX — theme.js : the whole look follows the wallpaper.

   1. The wallpaper (bundled picture, or the one the admin app chose: data/theme.json) is looked at ONCE:
        - its dominant colour (hue + how colourful it is) becomes the app's accent: every blue "neon" colour in the CSS is a
          variable (--kR-G-B, see tools/themeify.py) and is moved to that hue here. A grey / black-and-white picture gives a
          silver look, a red picture a red look, and so on.
        - the picture itself is "baked" once into a dark version (auto levels into a dark range, so white text is always readable
          whatever picture is chosen, light or dark) and kept in localStorage. Next launches paint it at once, no processing.
   2. Nothing here runs per frame. Canvas effects ask X4.th(r,g,b) for the themed colour of an original blue (memoised).

   Public: X4.theme.mount() (called inline right after the wallpaper <div>s), X4.theme.load() (remote theme.json),
           X4.theme.state(), X4.th(r,g,b) -> "r,g,b" */
(function () {
  'use strict';
  var X4 = (window.X4 = window.X4 || {});

  var ALGO = 4;                                   // bump when the maths below changes: every phone re-bakes once
  var KEY = window.X4_THEME_KEY || 'x4_theme_v1';
  var PREVIEW = !!window.__X4_PREVIEW;            // the admin app's preview frame: never cached, and every answer counts as "from GitHub"
  var BASE_H = 212;                               // the original neon blue; colours keep their distance from it
  var BW = 480, BH = 1040;                        // baked wallpaper size (phone portrait), CSS "cover" crops it
  var LO = 0.025, HI = 0.30;                      // the luminance range the wallpaper is fitted into (dark UI on top)
  var DEFAULT_T = { h: BASE_H, s: 0.12, lift: 0, mono: true };   // the bundled wallpaper is black & white → silver
  var T = DEFAULT_T, memo = {}, curKey = 'default', mounted = false;

  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { if (PREVIEW) return false; try { window.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function lsDel(k) { try { window.localStorage.removeItem(k); } catch (e) {} }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ---------------------------------------------------------------- colour maths */
  function toHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
    if (d > 0) {
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0)); else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
      h *= 60;
    }
    return { h: h, s: s, l: l };
  }
  function fromHsl(h, s, l) {
    h = ((h % 360) + 360) % 360; s = clamp(s, 0, 1); l = clamp(l, 0, 1);
    var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
    return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
  }
  function hex2(n) { n = clamp(Math.round(n), 0, 255); return (n < 16 ? '0' : '') + n.toString(16); }
  function hexOf(rgb) { return '#' + hex2(rgb[0]) + hex2(rgb[1]) + hex2(rgb[2]); }
  function parseHex(s) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(s || '').trim());
    return m ? [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16)] : null;
  }

  /* one original blue colour → the same colour in the current theme (spread around the accent kept: cyan stays cyan-ish) */
  function map(r, g, b) {
    if (T.h === BASE_H && T.s === 1 && !T.lift) return [r, g, b];
    var c = toHsl(r, g, b);
    return fromHsl(T.h + (c.h - BASE_H), c.s * T.s, c.l + (T.lift || 0) * (1 - Math.abs(2 * c.l - 1)));
  }
  X4.th = function (r, g, b) { var k = r + ',' + g + ',' + b; return memo[k] || (memo[k] = map(r, g, b).join(',')); };
  X4.thHex = function (r, g, b) { return hexOf(map(r, g, b)); };
  /* "r,g,b" string → themed "r,g,b" — ONLY for the blue family (red / gold / green keep their meaning) */
  var memoS = {};
  X4.thS = function (str) {
    var v = memoS[str]; if (v) return v;
    var p = str.split(','), r = +p[0], g = +p[1], b = +p[2], c = toHsl(r, g, b);
    v = (c.h >= 170 && c.h <= 265 && c.s >= 0.22 && c.l > 0.015 && c.l < 0.985) ? map(r, g, b).join(',') : str;
    return (memoS[str] = v);
  };

  /* ---------------------------------------------------------------- applying a theme to the page */
  function applyT(t) {
    T = t || DEFAULT_T; memo = {}; memoS = {};
    var st = document.documentElement.style, cols = window.X4_COLORS || [], i, m;
    for (i = 0; i < cols.length; i++) { m = map(cols[i][0], cols[i][1], cols[i][2]); st.setProperty('--k' + cols[i][0] + '-' + cols[i][1] + '-' + cols[i][2], m[0] + ',' + m[1] + ',' + m[2]); }
    st.setProperty('--neon', map(80, 190, 255).join(', '));
    try { var meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', hexOf(map(2, 4, 11))); } catch (e) {}
    document.documentElement.classList.toggle('mono', !!T.mono);
    if (X4.theme && X4.theme._emit) X4.theme._emit('theme', T);
  }

  /* ---------------------------------------------------------------- looking at the picture */
  function paletteOf(img) {
    var S = 72, c = document.createElement('canvas'), w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = S / Math.max(w, h);
    c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    var g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height);
    var d = g.getImageData(0, 0, c.width, c.height).data, bins = [], hx = [], hy = [], sw = [], i, tot = 0, W = 0;
    for (i = 0; i < 36; i++) { bins[i] = 0; hx[i] = 0; hy[i] = 0; sw[i] = 0; }
    for (i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 128) continue;
      tot++;
      var r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), v = mx, dd = mx - mn, s = mx > 0 ? dd / mx : 0;
      if (s < 0.2 || v < 0.15) continue;
      var hh;
      if (mx === r) hh = ((gg - b) / dd + (gg < b ? 6 : 0)); else if (mx === gg) hh = (b - r) / dd + 2; else hh = (r - gg) / dd + 4;
      hh *= 60;
      var wgt = s * s * (0.4 + v), bi = Math.min(35, Math.floor(hh / 10)), rad = hh * Math.PI / 180;
      bins[bi] += wgt; hx[bi] += wgt * Math.cos(rad); hy[bi] += wgt * Math.sin(rad); sw[bi] += wgt * s; W += wgt;
    }
    var cover = tot ? W / tot : 0;
    if (cover < 0.02) return { h: BASE_H, s: DEFAULT_T.s, lift: 0, mono: true };
    var best = 0, bs = -1;
    for (i = 0; i < 36; i++) { var sc = bins[(i + 35) % 36] * 0.5 + bins[i] + bins[(i + 1) % 36] * 0.5; if (sc > bs) { bs = sc; best = i; } }
    var X = 0, Y = 0, SW = 0, BW_ = 0;
    [-1, 0, 1].forEach(function (o) { var j = (best + o + 36) % 36; X += hx[j]; Y += hy[j]; SW += sw[j]; BW_ += bins[j]; });
    var hue = (Math.atan2(Y, X) * 180 / Math.PI + 360) % 360, sat = BW_ ? SW / BW_ : 0.8;
    var s2 = clamp(0.30 + sat * 0.8, 0.5, 1), k2 = clamp((cover - 0.02) / 0.08, 0, 1);       // a picture with only a hint of colour gets only a hint
    s2 = DEFAULT_T.s + (s2 - DEFAULT_T.s) * k2;
    return { h: Math.round(hue * 10) / 10, s: Math.round(s2 * 1000) / 1000, lift: Math.round(0.07 * Math.max(0, 1 - Math.abs(hue - 255) / 45) * 1000) / 1000, mono: k2 < 0.35 };
  }

  function accentOf(hex) {                                  // the admin picked the accent colour by hand
    var rgb = parseHex(hex); if (!rgb) return null;
    var c = toHsl(rgb[0], rgb[1], rgb[2]);
    if (c.s < 0.12) return { h: BASE_H, s: DEFAULT_T.s, lift: 0, mono: true };
    return { h: Math.round(c.h * 10) / 10, s: Math.round(clamp(0.3 + c.s * 0.8, 0.5, 1) * 1000) / 1000, lift: 0, mono: false };
  }

  /* picture → dark wallpaper: cover-crop to the phone shape, then "auto levels" into [LO, HI] (colour kept, brightness fitted) */
  function bake(img, o) {
    o = o || {};
    var c = document.createElement('canvas'); c.width = BW; c.height = BH;
    var g = c.getContext('2d'), iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    var sc = Math.max(BW / iw, BH / ih), dw = iw * sc, dh = ih * sc, fx = clamp((o.px == null ? 50 : o.px) / 100, 0, 1), fy = clamp((o.py == null ? 40 : o.py) / 100, 0, 1);
    g.fillStyle = '#000'; g.fillRect(0, 0, BW, BH);
    g.drawImage(img, -(dw - BW) * fx, -(dh - BH) * fy, dw, dh);
    var id = g.getImageData(0, 0, BW, BH), d = id.data, n = BW * BH, i, hist = new Uint32Array(256);
    for (i = 0; i < d.length; i += 4) hist[Math.round((0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]))]++;
    function pct(p) { var t = n * p, a = 0, j; for (j = 0; j < 256; j++) { a += hist[j]; if (a >= t) return j / 255; } return 1; }
    var lo = pct(0.12), hi = pct(0.99), rng = Math.max(hi - lo, 0.06);
    var top = clamp(HI * (o.dim == null ? 1 : o.dim), 0.12, 0.5), gain = clamp((top - LO) / rng, 0.4, 2.2);
    for (i = 0; i < d.length; i += 4) {
      var L = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
      var L2 = clamp(LO + (L - lo) * gain, 0, 1), k = L > 0.0005 ? L2 / L : 0;
      if (L <= 0.0005) { d[i] = d[i + 1] = d[i + 2] = Math.round(LO * 255); continue; }
      d[i] = Math.min(255, d[i] * k); d[i + 1] = Math.min(255, d[i + 1] * k); d[i + 2] = Math.min(255, d[i + 2] * k);
    }
    g.putImageData(id, 0, 0);
    return { url: c.toDataURL('image/jpeg', 0.82), mean: (function () { var s = 0, j; for (j = 0; j < d.length; j += 4) s += 0.2126 * d[j] + 0.7152 * d[j + 1] + 0.0722 * d[j + 2]; return s / n / 255; })(), gain: gain };
  }

  /* ---------------------------------------------------------------- wallpaper layers (two, so a new picture cross-fades) */
  var wallA, wallB;
  function show(url, instant) {
    if (!wallA) return;
    var css = url ? 'url("' + url + '")' : '';                 // '' = the bundled picture (the CSS default of #wall)
    if (instant || !wallB || (X4.perf && X4.perf.lite)) { wallA.style.backgroundImage = css; if (wallB) { wallB.style.opacity = '0'; wallB.style.backgroundImage = ''; } return; }
    wallB.style.backgroundImage = url ? css : 'url("assets/wall.jpg")'; wallB.style.opacity = '1';
    setTimeout(function () { wallA.style.backgroundImage = css; wallB.style.opacity = '0'; }, 700);
  }

  function readCache() { if (PREVIEW) return null; try { var c = JSON.parse(lsGet(KEY) || 'null'); return c && c.a === ALGO && c.T && typeof c.w === 'string' ? c : null; } catch (e) { return null; } }

  /* called inline right after the wallpaper <div>s so the first painted frame is already the right one */
  function mount() {
    if (mounted) return; mounted = true;
    wallA = document.getElementById('wall'); wallB = document.getElementById('wall2');
    var c = readCache();
    if (c) { curKey = c.k; applyT(c.T); if (c.w) show(c.w, true); }
    else { curKey = 'default'; applyT(DEFAULT_T); }
  }

  /* ---------------------------------------------------------------- the admin's choice (data/theme.json) */
  var busy = null;
  function load() {
    if (busy) return busy;
    if (!X4.config) return Promise.resolve(null);
    busy = X4.config.load('theme').then(function (r) {
      var cfg = r && r.data, src = r ? r.source : null;
      if (!cfg || typeof cfg !== 'object') return null;
      return use(cfg, src);
    }).catch(function (e) { console.error('theme', e); return null; }).then(function (x) { busy = null; return x; });
    return busy;
  }

  function use(cfg, src) {
    var wp = typeof cfg.wallpaper === 'string' ? cfg.wallpaper.trim() : '';
    var pos = Array.isArray(cfg.pos) ? cfg.pos : null, px = pos ? +pos[0] : null, py = pos ? +pos[1] : null;
    var mode = cfg.mode === 'custom' ? 'custom' : 'auto', accent = mode === 'custom' ? String(cfg.accent || '') : '';
    var dim = typeof cfg.dim === 'number' && cfg.dim > 0 ? clamp(cfg.dim, 0.5, 1.8) : null;
    var key = [ALGO, wp, cfg.rev || 0, px, py, mode, accent, dim].join('|');
    if (!wp) {                                               // "use the bundled picture": only trusted when the answer really came from GitHub
      if (src !== 'remote' && !PREVIEW) return Promise.resolve(curKey);
      var t0 = (mode === 'custom' && accentOf(accent)) || null, k0 = t0 ? ['accent', ALGO, accent].join('|') : 'default';
      if (k0 === curKey) return Promise.resolve(curKey);
      curKey = k0; applyT(t0 || DEFAULT_T); show('', false);
      if (t0) lsSet(KEY, JSON.stringify({ a: ALGO, k: k0, T: t0, w: '' })); else lsDel(KEY);
      return Promise.resolve(curKey);
    }
    if (key === curKey) return Promise.resolve(curKey);
    var url = X4.config.asset(wp);
    if (!url) return Promise.resolve(null);
    if (!/^(data|blob):/i.test(url)) url += (url.indexOf('?') < 0 ? '?' : '&') + 'v=' + encodeURIComponent(String(cfg.rev || 0));
    return new Promise(function (ok, no) {
      var im = new Image(); im.crossOrigin = 'anonymous'; im.decoding = 'async';
      im.onload = function () { ok(im); }; im.onerror = function () { no(new Error('wallpaper download')); }; im.src = url;
    }).then(function (im) {
      var t = (mode === 'custom' && accentOf(accent)) || paletteOf(im), b = bake(im, { px: px, py: py, dim: dim });
      curKey = key; applyT(t); show(b.url, false);
      lsSet(KEY, JSON.stringify({ a: ALGO, k: key, T: t, w: b.url }));
      return key;
    }).catch(function (e) { console.error('theme', e && e.message); return null; });
  }

  /* tiny emitter for tests / future screens */
  var L = {};
  X4.theme = {
    mount: mount, load: load, use: use, bake: bake, paletteOf: paletteOf, accentOf: accentOf, map: map,
    state: function () { return { T: T, key: curKey, algo: ALGO }; },
    on: function (n, f) { (L[n] = L[n] || []).push(f); },
    _emit: function (n, v) { (L[n] || []).forEach(function (f) { try { f(v); } catch (e) { console.error(e); } }); },
    DEFAULT: DEFAULT_T, BW: BW, BH: BH
  };
})();
