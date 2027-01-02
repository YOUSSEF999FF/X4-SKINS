/* X4 SKINS 18 MAX — update.js : updates. Controlled by data/update.json
   {
     latestVersion, force,
     title{lang}, description{lang}, button:{ label{lang}, url, urlLite },
     mode:   "link" (default: the button opens `button.url` outside the app = a full update)  |  "internal" (downloaded + installed INSIDE the app)
     dialog: false = no pop-up at launch (only the glowing "Check for updates" button tells the person); default true
     apk:    { url, urlLite }  direct links of the two apk files for the internal update (default: button.url / its LITE twin)
   }
   Two faces share ONE state machine:
     - the pop-up dialog (shows over ANY page once the screen is calm: not during the intro, a transition or another effect)
     - the "Check for updates" button beside SITE: idle → checking → available (glows, shows the version) → downloading (%) → ready (glows) → installer
   The shell (Updater.java) downloads into its private cache, checks the file is OUR app (same package, same signature, higher version)
   and only then hands it to the system installer, which asks the person for the final "Install" tap. */
(function () {
  'use strict';
  var X4 = (window.X4 = window.X4 || {});
  var I = X4.i18n;

  var data = null, loadP = null, pending = false, force = false, dismissed = false, shown = false;
  var modal, panel, bGo, bLater, wired = false, lb = null, resolveRun = null, timer = 0;
  var mode = 'ann';                         // what the dialog says right now: 'ann' (a new version exists) | 'ready' (downloaded, waiting for "Install")
  var wantReady = false;                    // the download finished: the "ready" dialog still has to appear
  var permNote = false, awaitingPerm = false, haveFile = '';
  var st = { s: 'idle', ver: '', pct: 0, err: '' };
  var btn = null, backT = 0;

  function parts(v) { return String(v).trim().split('.').map(function (n) { return parseInt(n, 10) || 0; }); }
  function cmp(a, b) {
    a = parts(a); b = parts(b);
    for (var i = 0; i < 4; i++) { var x = a[i] || 0, y = b[i] || 0; if (x !== y) return x > y ? 1 : -1; }
    return 0;
  }
  function ver() { return data ? String(data.latestVersion).trim() : ''; }
  function compute() {
    pending = !!data && cmp(data.latestVersion, X4.native.version()) > 0;
    force = pending && data.force === true;
  }
  function isInternal() { return !!data && data.mode === 'internal'; }
  function silent() { return !!data && data.dialog === false && !force; }

  function load() {
    if (loadP) return loadP;
    loadP = X4.config.load('update').then(function (r) {
      data = r ? r.data : null;
      compute();
      if (pending && (st.s === 'idle' || st.s === 'uptodate' || st.s === 'error')) set(haveFile === ver() ? 'ready' : 'available', { ver: ver() });
      return pending;
    });
    return loadP;
  }

  /* LITE edition downloads the LITE apk: data.button.urlLite if the admin set one, otherwise the same link with
     the standard file name swapped for the LITE one. */
  function liteUrl(u, d) {
    if (!X4.perf.lite) return u;
    var own = d && d.button && typeof d.button.urlLite === 'string' ? d.button.urlLite.trim() : '';
    if (own) return own;
    return u.replace(/X4-SKINS-18-MAX(-v[\w.]+)?\.apk/i, function (m, v) { return 'X4-SKINS-18-MAX-LITE' + (v || '') + '.apk'; });
  }

  /* the direct apk link for THIS edition (internal update): apk.url / apk.urlLite, else the button link; https only */
  function apkUrl() {
    var a = (data && data.apk) || {};
    var own = window.X4_BETA && window.APP_CONFIG && window.APP_CONFIG.apk;      // the BETA app: its own fixed link (written by the beta workflow) beats the users' links, a BETA package can never install the users' apk
    var u = String(a.url || own || (data && data.button && data.button.url) || (data && data.url) || '').trim();
    if (X4.perf.lite) {
      var own = typeof a.urlLite === 'string' ? a.urlLite.trim() : '';
      u = own || (u ? liteUrl(u, data) : '');
    }
    return /^https:\/\//i.test(u) ? u : '';
  }

  /* ---------------------------------------------------------------- state shared by the button and the dialog */
  function set(s, o) {
    st.s = s;
    if (o) for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) st[k] = o[k];
    clearTimeout(backT);
    paint();
    if (shown) render();
  }
  function armBack(ms, to) {
    clearTimeout(backT);
    backT = setTimeout(function () {
      if (st.s !== 'uptodate' && st.s !== 'error') return;
      if (to) set(to, { ver: ver() }); else if (pending) set(haveFile === ver() ? 'ready' : 'available', { ver: ver() }); else set('idle');
    }, ms);
  }

  function paint() {
    if (!btn) return;
    var t1, t2 = '';
    switch (st.s) {
      case 'checking': t1 = I.t('upd.checking'); break;
      case 'uptodate': t1 = I.t('upd.latest'); t2 = 'v' + X4.native.version(); break;
      case 'available': t1 = I.t('upd.avail'); t2 = 'v' + (st.ver || ver()); break;
      case 'downloading': t1 = I.t('upd.down') + ' ' + st.pct + '%'; t2 = I.t('upd.tapcancel'); break;
      case 'ready': t1 = I.t('upd.ready'); t2 = 'v' + (st.ver || ver()); break;
      case 'error': t1 = I.t(st.err === 'check' ? 'upd.nocheck' : 'upd.fail'); t2 = I.t('upd.retry'); break;
      default: t1 = I.t('upd.check');
    }
    btn.setAttribute('data-state', st.s);
    X4.$('#upd-t1').textContent = t1;
    X4.$('#upd-t2').textContent = t2;
    X4.$('#upd-fill').style.width = (st.s === 'downloading' ? Math.max(2, st.pct) : 0) + '%';
    btn.setAttribute('aria-busy', st.s === 'checking' || st.s === 'downloading' ? 'true' : 'false');
  }

  /* ---------------------------------------------------------------- the check */
  function check() {
    if (st.s === 'checking' || st.s === 'downloading') return;
    set('checking');
    var t0 = Date.now(), needRemote = !!X4.config.base();
    X4.config.load('update', { fresh: true }).then(function (r) {
      return X4.sleep(Math.max(0, 750 - (Date.now() - t0))).then(function () { return r; });       // "Checking…" stays readable
    }).then(function (r) {
      if (!r || (needRemote && r.source !== 'remote')) { set('error', { err: 'check' }); armBack(4000); return; }
      data = r.data; loadP = Promise.resolve(); compute();
      if (!pending) { set('uptodate'); armBack(3200, 'idle'); return; }
      set(haveFile === ver() ? 'ready' : 'available', { ver: ver() });
    }).catch(function () { set('error', { err: 'check' }); armBack(4000); });
  }

  /* ---------------------------------------------------------------- the update itself */
  function go() {
    if (!data) return;
    if (isInternal()) { startDownload(); return; }
    var u = (data.button && data.button.url) || data.url;
    if (u) X4.native.openExternal(liteUrl(String(u).trim(), data)); else X4.toast(I.t('gate.noLink'));
  }

  function startDownload() {
    var u = apkUrl();
    if (!u) { X4.toast(I.t('upd.e.noapk')); return; }
    if (!X4.native.upd.has) { X4.toast(I.t('upd.e.app')); return; }
    haveFile = ''; permNote = false; awaitingPerm = false;
    set('downloading', { pct: 0, ver: ver() });
    if (!X4.native.upd.start(u, ver())) onErr('fail');
  }

  var ERR = { net: 'upd.e.net', http: 'upd.e.net', space: 'upd.e.space', bad: 'upd.e.bad', pkg: 'upd.e.bad', sig: 'upd.e.bad', corrupt: 'upd.e.bad', old: 'upd.e.old' };
  function onErr(code) {
    set('error', { err: 'dl' });
    X4.toast(I.t(ERR[code] || 'upd.fail'));
    armBack(4200);
  }

  function doInstall() {
    if (!X4.native.upd.has) { X4.toast(I.t('upd.e.app')); return; }
    var r = X4.native.upd.install();
    if (r === 0) { permNote = false; awaitingPerm = false; if (shown) render(); return; }          // the system installer is open: its own "Install" button is the last tap
    if (r === 1) {                                                                                 // "install unknown apps" is off: its settings page just opened
      permNote = true; awaitingPerm = true;
      if (shown) render(); else { wantReady = true; if (canShow()) show(); }
      return;
    }
    if (r === 2) { haveFile = ''; startDownload(); return; }                                      // the cached file is gone: fetch it again
    onErr('fail');
  }

  X4.native.ev.on('upd', function (o) {
    if (!o) return;
    if (o.t === 'prog') { if (st.s === 'downloading') { st.pct = Math.max(0, Math.min(100, o.pct | 0)); paint(); if (shown) render(); } }
    else if (o.t === 'done') {
      haveFile = st.ver || ver(); permNote = false;
      if (shown) { mode = 'ready'; wantReady = false; }              // the pop-up is already open (it started the download): it simply turns into the "ready" one
      else wantReady = true;
      set('ready', { ver: haveFile });
      if (canShow()) show();
    }
    else if (o.t === 'err') onErr(String(o.code || 'fail'));
    else if (o.t === 'cancel') set(pending ? 'available' : 'idle', { ver: ver() });
    else if (o.t === 'perm') { if (awaitingPerm && o.ok) { awaitingPerm = false; doInstall(); } }
  });

  /* ---------------------------------------------------------------- the dialog */
  function wire() {
    if (wired) return;
    wired = true;
    modal = X4.$('#update'); panel = X4.$('.panel', modal); bGo = X4.$('#up-go'); bLater = X4.$('#up-later');
    X4.$('#up-emblem').innerHTML = X4.emblem.mini('update', 58);
    X4.fx.pressable(bGo, { radius: 17 }); X4.fx.pressable(bLater, { radius: 17 });
    bGo.addEventListener('click', function () {
      if (st.s === 'downloading') return;
      if (st.s === 'ready') { doInstall(); return; }
      go();
    });
    bLater.addEventListener('click', function () { dismiss(); });
    I.on('change', function () { if (shown) render(); });
  }

  function render() {
    if (!data) return;
    var title, msg, lbl;
    if (mode === 'ready') { title = I.t('upd.rtitle'); msg = I.t(permNote ? 'upd.perm' : 'upd.rmsg'); }
    else { title = I.pick(data.title, 'update.title'); msg = I.pick(data.description, 'update.msg'); }
    if (st.s === 'downloading') lbl = I.t('upd.down') + ' ' + st.pct + '%';
    else if (st.s === 'ready' || mode === 'ready') lbl = I.t('upd.install');
    else lbl = I.pick(data.button && data.button.label, 'update.btn');
    X4.$('#up-title').textContent = title;
    X4.$('#up-msg').textContent = msg;
    X4.$('#up-ver').textContent = X4.native.version() + '  →  ' + ver();
    X4.$('#up-go-lbl').textContent = lbl;
    bLater.style.display = force ? 'none' : '';
  }

  function idle() { return !!(X4.ui && X4.ui.idle()); }
  function canShow() {
    if (shown || !idle() || !data) return false;
    if (wantReady) return true;
    return pending && !dismissed && !silent();
  }

  function open() {
    wire(); render();
    modal.setAttribute('aria-hidden', 'false');
    var p = X4.fx.dialogIn(modal, panel);
    if (lb) lb.stop();
    lb = X4.fx.lightningBorder(panel, { pad: 16, radius: 26 });
    return p;
  }

  function show() {
    mode = wantReady ? 'ready' : 'ann';
    wantReady = false;
    shown = true;
    return X4.emblem.play('update', { onPeak: open });
  }

  function dismiss() {
    if (force || !shown) return;
    shown = false;
    if (mode === 'ann') dismissed = true;            // optional update: closable, comes back on the next launch
    modal.setAttribute('aria-hidden', 'true');
    if (lb) { lb.stop(); lb = null; }
    X4.fx.dialogOut(modal, panel).then(function () { if (resolveRun) { var r = resolveRun; resolveRun = null; r(); } });
  }

  /* called once when page 2 is reached: resolves when there is nothing (left) to show */
  function run() {
    return Promise.race([load(), X4.sleep(3500)]).then(function () {
      if (!pending || dismissed || silent()) return;                 // a silent (button-only) update never holds the password dialog back
      return new Promise(function (res) {
        resolveRun = res;                              // dismiss() resolves it (never, for a forced update)
        (function poll() {
          if (shown) return;                           // already on screen (shown by the watcher)
          if (dismissed) { resolveRun = null; res(); return; }
          if (canShow()) { show(); return; }
          setTimeout(poll, 250);
        })();
      });
    });
  }

  /* safety net: if the file arrives late, it still shows on whatever page the user is on */
  function watch() {
    clearInterval(timer);
    timer = setInterval(function () { if (canShow()) show(); }, 1000);
  }

  function handleBack() {
    if (!shown) return false;
    if (force) return false;
    dismiss();
    return true;
  }

  /* ---------------------------------------------------------------- the button beside SITE */
  function onBtn() {
    switch (st.s) {
      case 'checking': return;
      case 'downloading': X4.native.upd.cancel(); return;
      case 'available': go(); return;
      case 'ready': wantReady = true; if (!shown) show(); return;
      default: check();                                // idle / up to date / error → check (again)
    }
  }
  function wireBtn() {
    btn = X4.$('#btn-upd');
    if (!btn) return;
    btn.addEventListener('click', onBtn);
    I.on('change', paint);
    paint();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireBtn); else wireBtn();

  X4.update = {
    load: load, run: run, watch: watch, handleBack: handleBack, isShown: function () { return shown; }, cmp: cmp, liteUrl: liteUrl,
    check: check, state: function () { return { s: st.s, ver: st.ver, pct: st.pct, mode: mode, pending: pending, internal: isInternal(), silent: silent() }; }
  };
})();
