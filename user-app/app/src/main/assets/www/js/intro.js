/* X4 SKINS 18 MAX — intro.js : page 1, the opening.

   Light on purpose (the old cinematic drew two full-screen canvases + thousands of particles and made weak phones stutter):
   the wallpaper is already there, the name "X4 SKINS" fades in at the middle with one soft light sweep and a thin line,
   and when the internet check has passed it FLIES UP and settles in the top bar of the home page (it is the very same element:
   #brand). Only transform / opacity move, so it all runs on the GPU compositor.

     0.12s  name fades + scales in            0.62s  light sweep over the letters     0.52s  thin line grows
     0.90s  "18 MAX" appears                  1.70s  ready (first launch; repeat launches ≈ 1.0s)  → rise() when online
     rise:  the whole block moves + scales down to the top bar (0.9s, ease-out), the line fades away

   LITE edition: no animation at all: the name stands in the middle for a moment, then sits at the top. */
(function () {
  'use strict';
  var X4 = (window.X4 = window.X4 || {});

  var brand, top, rule, pill, done = false, risen = false, onDone = null, timer = 0, readyAt = 0, anims = [], seen = false;

  function px(n) { return (Math.round(n * 10) / 10) + 'px'; }

  /* where the block has to be: in the middle (hero) and in the top bar (final). Both computed from the real layout. */
  function layout() {
    var cs = getComputedStyle(top), fs = parseFloat(cs.fontSize) || 40;
    var bs = Math.max(0.36, Math.min(0.56, 19 / fs));                         // the name ends up ≈19px high-ish in the top bar
    var H = window.innerHeight || document.documentElement.clientHeight, bt = parseFloat(getComputedStyle(brand).top) || 0, bh = brand.offsetHeight;
    brand.style.setProperty('--bs', bs.toFixed(3));
    brand.style.setProperty('--dy', px(Math.max(0, H * 0.43 - bt - bh / 2)));
    return bs;
  }
  function heroT() { return 'translate3d(0,' + getComputedStyle(brand).getPropertyValue('--dy').trim() + ',0) scale(1)'; }
  function finalT() { return 'translate3d(0,0,0) scale(' + getComputedStyle(brand).getPropertyValue('--bs').trim() + ')'; }

  function an(el, kf, opt) {
    var a = el.animate(kf, opt); anims.push(a); return a;
  }

  function start(o) {
    o = o || {};
    brand = X4.$('#brand'); top = X4.$('.brand-top', brand); rule = X4.$('.brand-rule', brand); pill = X4.$('.brand-pill', brand);
    onDone = o.onDone || null; done = false; risen = false; seen = !!o.seen;
    brand.classList.add('hero');
    var fonts = (document.fonts && document.fonts.load) ? Promise.race([document.fonts.load('400 40px "Archivo Black"'), X4.sleep(1200)]) : Promise.resolve();
    return fonts.then(function () {
      layout();
      var rs = 0;
      window.addEventListener('resize', function () {
        clearTimeout(rs);
        rs = setTimeout(function () { if (!risen) layout(); }, 120);
      });
      if (X4.perf.lite) {                                                       // LITE: a still name, then straight on
        brand.classList.add('shown'); top.style.opacity = '1';
        timer = setTimeout(finish, 600);
        return;
      }
      top.classList.add('silver');
      var k = seen ? 0.6 : 1, E = 'cubic-bezier(.2,.8,.2,1)';
      X4.perf.pulse(2200);
      an(top, [{ opacity: 0, transform: 'translate3d(0,14px,0) scale(.94)' }, { opacity: 1, transform: 'translate3d(0,0,0) scale(1)' }], { duration: 760 * k, delay: 120 * k, easing: E, fill: 'both' });
      an(top, [{ backgroundPosition: '130% 0, 0 0' }, { backgroundPosition: '-30% 0, 0 0' }], { duration: 1100 * k, delay: 620 * k, easing: 'ease-in-out' });
      an(rule, [{ transform: 'scaleX(0)', opacity: 0 }, { transform: 'scaleX(1)', opacity: 0.9 }], { duration: 700 * k, delay: 520 * k, easing: E, fill: 'both' });
      an(pill, [{ opacity: 0, transform: 'translate3d(0,8px,0)' }, { opacity: 1, transform: 'translate3d(0,0,0)' }], { duration: 520 * k, delay: 900 * k, easing: E, fill: 'both' });
      timer = setTimeout(finish, (seen ? 1000 : 1700));
    });
  }

  function finish() { if (done) return; done = true; if (onDone) onDone(); }

  /* the back button / a tap during the opening: do not wait longer than needed */
  function skip() { clearTimeout(timer); finish(); }

  /* the name flies up. Returns a promise that resolves when it sits in the top bar. */
  function rise() {
    if (risen) return Promise.resolve();
    risen = true; clearTimeout(timer);
    function settle() {
      brand.classList.remove('hero'); brand.classList.add('shown');            // CSS now holds the final state by itself
      anims.forEach(function (a) { try { a.cancel(); } catch (e) {} }); anims = [];
      top.style.opacity = '1'; rule.style.opacity = '0';
      brand.style.willChange = '';
    }
    if (X4.perf.lite) { settle(); return Promise.resolve(); }
    layout();                                                                  // the screen may have turned since the start
    var dur = seen ? 720 : 920;
    anims.forEach(function (a) { try { a.finish(); } catch (e) {} });          // let every entrance animation land first
    brand.style.willChange = 'transform';
    pill.style.opacity = '1';
    an(rule, [{ opacity: 0.9 }, { opacity: 0 }], { duration: 260, fill: 'forwards' });
    X4.perf.pulse(dur + 300);
    var a = brand.animate([{ transform: heroT() }, { transform: finalT() }], { duration: dur, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
    return a.finished.catch(function () {}).then(settle);
  }

  function stop() { clearTimeout(timer); }

  X4.intro = { start: start, skip: skip, rise: rise, stop: stop, isDone: function () { return done; } };
})();
