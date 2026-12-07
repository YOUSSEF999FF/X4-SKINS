/* X4 SKINS 18 MAX — hub.js : the SITE page (content published from the admin app, all of it fetched through the native shell)
   - Nothing here talks to the internet by itself: every request goes to the Android shell (AndroidBridge.hubApi), which signs it with the
     key that lives inside the app and decrypts the answer. Outside the app there is no key, so there is no site.
   - Pictures are plain <img> tags pointing at a private address that only the shell answers (it decrypts them on the way in).
   - Link buttons carry an id only. The real address is fetched by the shell at the moment of the tap and opened by the shell.
   - Everything coming from the server is written with textContent, never as HTML. */
(function () {
  'use strict';
  var X4 = (window.X4 = window.X4 || {});
  var I = X4.i18n;
  var B = window.AndroidBridge || null;
  var IMG = 'https://x4img.invalid/';

  /* ------------------------------------------------------------------ texts (6 languages) */
  function row(k, ar, en, es, vi, hi, pt) { var o = {}; o[k] = { ar: ar, en: en, es: es, vi: vi, hi: hi, pt: pt }; I.add(o); }
  row('hub.empty', 'لا يوجد محتوى منشور بعد', 'Nothing published yet', 'Aún no hay nada publicado', 'Chưa có nội dung nào', 'अभी कुछ प्रकाशित नहीं हुआ', 'Nada publicado ainda');
  row('hub.err', 'تعذّر التحميل. تأكد من الإنترنت ومن تاريخ ووقت الهاتف.', "Could not load. Check your internet and the phone's date & time.", 'No se pudo cargar. Revisa tu Internet y la fecha y hora del teléfono.', 'Không tải được. Hãy kiểm tra Internet và ngày giờ của điện thoại.', 'लोड नहीं हो सका। इंटरनेट और फ़ोन की तारीख़ व समय जाँचें।', 'Não foi possível carregar. Verifique a Internet e a data e hora do celular.');
  row('hub.only', 'الموقع متاح داخل التطبيق فقط', 'The site works only inside the app', 'El sitio solo funciona dentro de la app', 'Trang chỉ hoạt động trong ứng dụng', 'यह साइट केवल ऐप के अंदर चलती है', 'O site funciona apenas dentro do app');
  row('hub.gone', 'هذه الصفحة لم تعد متاحة', 'This page is no longer available', 'Esta página ya no está disponible', 'Trang này không còn khả dụng', 'यह पेज अब उपलब्ध नहीं है', 'Esta página não está mais disponível');
  row('hub.sections', 'الأقسام', 'Sections', 'Secciones', 'Mục', 'अनुभाग', 'Seções');
  row('hub.comments', 'التعليقات', 'Comments', 'Comentarios', 'Bình luận', 'टिप्पणियाँ', 'Comentários');
  row('hub.write', 'اكتب تعليقًا…', 'Write a comment…', 'Escribe un comentario…', 'Viết bình luận…', 'टिप्पणी लिखें…', 'Escreva um comentário…');
  row('hub.send', 'إرسال', 'Send', 'Enviar', 'Gửi', 'भेजें', 'Enviar');
  row('hub.more', 'عرض المزيد', 'Load more', 'Ver más', 'Xem thêm', 'और देखें', 'Ver mais');
  row('hub.nocom', 'لا توجد تعليقات بعد. كن الأول!', 'No comments yet. Be the first!', 'Aún no hay comentarios. ¡Sé el primero!', 'Chưa có bình luận. Hãy là người đầu tiên!', 'अभी कोई टिप्पणी नहीं। पहले बनें!', 'Ainda sem comentários. Seja o primeiro!');
  row('hub.pending', 'تم الإرسال — سيظهر بعد موافقة الإدارة', 'Sent — it will show once approved', 'Enviado: se mostrará cuando se apruebe', 'Đã gửi — sẽ hiển thị sau khi được duyệt', 'भेज दिया — मंज़ूरी के बाद दिखेगा', 'Enviado — aparecerá após aprovação');
  row('hub.posted', 'تم نشر تعليقك', 'Comment posted', 'Comentario publicado', 'Đã đăng bình luận', 'टिप्पणी प्रकाशित हुई', 'Comentário publicado');
  row('hub.slow', 'انتظر قليلًا قبل التعليق التالي', 'Wait a moment before the next comment', 'Espera un momento antes del siguiente comentario', 'Chờ một chút trước bình luận tiếp theo', 'अगली टिप्पणी से पहले थोड़ा रुकें', 'Aguarde um pouco antes do próximo comentário');
  row('hub.limit', 'وصلت للحد اليومي للتعليقات', 'Daily comment limit reached', 'Límite diario de comentarios alcanzado', 'Đã đạt giới hạn bình luận mỗi ngày', 'रोज़ की टिप्पणी सीमा पूरी हुई', 'Limite diário de comentários atingido');
  row('hub.short', 'التعليق قصير جدًا', 'The comment is too short', 'El comentario es demasiado corto', 'Bình luận quá ngắn', 'टिप्पणी बहुत छोटी है', 'O comentário é curto demais');
  row('hub.off', 'هذه الميزة متوقفة حاليًا', 'This feature is off right now', 'Esta función está desactivada', 'Tính năng này đang tắt', 'यह सुविधा अभी बंद है', 'Este recurso está desativado');
  row('hub.fx.on', 'التأثيرات: تعمل', 'Effects: on', 'Efectos: activados', 'Hiệu ứng: bật', 'इफ़ेक्ट: चालू', 'Efeitos: ligados');
  row('hub.fx.off', 'التأثيرات: متوقفة', 'Effects: off', 'Efectos: desactivados', 'Hiệu ứng: tắt', 'इफ़ेक्ट: बंद', 'Efeitos: desligados');
  row('hub.fx.auto', 'تم إيقاف التأثيرات تلقائيًا لتناسب جهازك', 'Effects were turned off automatically to suit your phone', 'Los efectos se desactivaron automáticamente para tu teléfono', 'Hiệu ứng đã tự tắt để phù hợp với điện thoại của bạn', 'आपके फ़ोन के लिए इफ़ेक्ट अपने आप बंद कर दिए गए', 'Os efeitos foram desligados automaticamente para o seu celular');
  row('hub.me.title', 'نقاطي', 'My points', 'Mis puntos', 'Điểm của tôi', 'मेरे अंक', 'Meus pontos');
  row('hub.goal', 'الهدف', 'Goal', 'Meta', 'Mục tiêu', 'लक्ष्य', 'Meta');
  row('hub.daily', 'مكافأة اليوم', 'Daily bonus', 'Bono diario', 'Quà hằng ngày', 'रोज़ाना बोनस', 'Bônus diário');
  row('hub.dailyOk', 'تمت إضافة {n} نقطة', '+{n} points', '+{n} puntos', '+{n} điểm', '+{n} अंक', '+{n} pontos');
  row('hub.claimed', 'أخذت مكافأة اليوم بالفعل', "You already took today's bonus", 'Ya tomaste el bono de hoy', 'Bạn đã nhận quà hôm nay rồi', 'आज का बोनस आप ले चुके हैं', 'Você já pegou o bônus de hoje');
  row('hub.name', 'اسمك في التعليقات', 'Your name in comments', 'Tu nombre en los comentarios', 'Tên của bạn trong bình luận', 'टिप्पणियों में आपका नाम', 'Seu nome nos comentários');
  row('hub.save', 'حفظ', 'Save', 'Guardar', 'Lưu', 'सहेजें', 'Salvar');
  row('hub.saved', 'تم الحفظ', 'Saved', 'Guardado', 'Đã lưu', 'सहेजा गया', 'Salvo');
  row('hub.reached', 'وصلت إلى الهدف! تواصل مع المطوّر لاستلام جائزتك', 'You reached the goal! Contact the developer to claim your reward', '¡Llegaste a la meta! Contacta al desarrollador para tu premio', 'Bạn đã đạt mục tiêu! Hãy liên hệ nhà phát triển để nhận thưởng', 'आप लक्ष्य तक पहुँच गए! इनाम के लिए डेवलपर से संपर्क करें', 'Você atingiu a meta! Fale com o desenvolvedor para receber seu prêmio');
  row('hub.contact', 'تواصل مع المطوّر', 'Contact the developer', 'Contactar al desarrollador', 'Liên hệ nhà phát triển', 'डेवलपर से संपर्क करें', 'Falar com o desenvolvedor');
  row('hub.close', 'إغلاق', 'Close', 'Cerrar', 'Đóng', 'बंद करें', 'Fechar');
  row('hub.busy.quota', 'الخدمة وصلت للحد اليومي المجاني. هترجع الساعة {t} بتوقيتك.', 'The service reached its free daily limit. It comes back at {t} your time.', 'El servicio alcanzó su límite diario gratuito. Vuelve a las {t} (tu hora).', 'Dịch vụ đã đạt giới hạn miễn phí trong ngày. Sẽ hoạt động lại lúc {t} (giờ của bạn).', 'सेवा अपनी मुफ़्त दैनिक सीमा तक पहुँच गई। यह आपके समय के अनुसार {t} पर लौटेगी।', 'O serviço atingiu o limite diário gratuito. Volta às {t} (seu horário).');
  row('hub.busy.quiet', 'الخدمة مضغوطة النهارده، فالنقاط والتعليقات والتفاعلات واقفة مؤقتاً. التصفح والتحميل شغّالين، والباقي بيرجع الساعة {t} بتوقيتك.', 'The service is very busy today, so points, comments and reactions are paused. Browsing and downloads still work; the rest returns at {t} your time.', 'El servicio está muy cargado hoy: puntos, comentarios y reacciones en pausa. Navegar y descargar sigue funcionando; el resto vuelve a las {t} (tu hora).', 'Hôm nay dịch vụ rất tải nên điểm, bình luận và cảm xúc tạm dừng. Xem và tải vẫn hoạt động; phần còn lại trở lại lúc {t} (giờ của bạn).', 'आज सेवा पर बहुत भार है, इसलिए अंक, कमेंट और रिएक्शन रुके हैं। ब्राउज़िंग और डाउनलोड चालू हैं; बाकी आपके समय के अनुसार {t} पर लौटेगा।', 'O serviço está muito carregado hoje: pontos, comentários e reações em pausa. Navegar e baixar continua; o resto volta às {t} (seu horário).');
  row('hub.busy.x', 'الخدمة مضغوطة دلوقتي أو وصلت للحد اليومي. جرّب بعد شوية — الحد بيتجدد الساعة {t} بتوقيتك.', 'The service is busy right now or reached its daily limit. Try again in a bit — the limit renews at {t} your time.', 'El servicio está ocupado o alcanzó su límite diario. Prueba en un rato: se renueva a las {t} (tu hora).', 'Dịch vụ đang bận hoặc đã đạt giới hạn ngày. Thử lại sau — giới hạn làm mới lúc {t} (giờ của bạn).', 'सेवा अभी व्यस्त है या दैनिक सीमा तक पहुँच गई है। थोड़ी देर बाद कोशिश करें — सीमा आपके समय के अनुसार {t} पर नवीनीकृत होती है।', 'O serviço está ocupado ou atingiu o limite diário. Tente daqui a pouco — o limite renova às {t} (seu horário).');
  row('hub.maint', 'الموقع تحت الصيانة', 'Under maintenance', 'En mantenimiento', 'Đang bảo trì', 'रखरखाव जारी है', 'Em manutenção');
  row('hub.ban.title', 'تم حظرك', 'YOU ARE BANNED', 'ESTÁS BLOQUEADO', 'BẠN ĐÃ BỊ CHẶN', 'आप प्रतिबंधित हैं', 'VOCÊ FOI BLOQUEADO');
  row('hub.ban.ip', 'عنوان IP الخاص بك', 'Your IP address', 'Tu dirección IP', 'Địa chỉ IP của bạn', 'आपका IP पता', 'Seu endereço IP');
  row('hub.ban.left', 'الوقت المتبقي', 'Time remaining', 'Tiempo restante', 'Thời gian còn lại', 'शेष समय', 'Tempo restante');
  row('hub.ban.forever', 'حظر دائم', 'PERMANENT', 'PERMANENTE', 'VĨNH VIỄN', 'स्थायी', 'PERMANENTE');
  row('hub.ban.reason', 'السبب', 'Reason', 'Motivo', 'Lý do', 'कारण', 'Motivo');
  row('hub.video', 'مشاهدة على يوتيوب', 'Watch on YouTube', 'Ver en YouTube', 'Xem trên YouTube', 'YouTube पर देखें', 'Assistir no YouTube');
  row('hub.linkfail', 'تعذّر فتح الرابط', 'Could not open the link', 'No se pudo abrir el enlace', 'Không thể mở liên kết', 'लिंक नहीं खुल सका', 'Não foi possível abrir o link');

  function fmt(s, o) { for (var k in o) s = s.split('{' + k + '}').join(String(o[k])); return s; }

  /* "the service is resting": either the server says so (an encrypted 503 {busy:{reset,why}} — emergency mode, or a spent free limit), or Cloudflare itself
     answered with its own unencrypted 429 / 5xx page (nothing the app can trust or read, but it means "busy / over the daily limit") */
  function busyOf(r) {
    if (!r) return null;
    if (r.status === 503 && r.json && r.json.busy) return { reset: (r.json.busy.reset | 0), why: r.json.busy.why === 'quota' ? 'quota' : 'quiet' };
    if (!r.json && (r.status === 429 || (r.status >= 500 && r.status <= 599))) return { reset: 0, why: 'x' };
    return null;
  }
  /* the reset moment in THIS phone's own clock (no reset given = the next 00:00 UTC, when Cloudflare's daily counters restart) */
  function clockText(reset) {
    var ms = reset > 0 ? reset * 1000 : (Math.floor(Date.now() / 86400000) + 1) * 86400000, d = new Date(ms);
    try { return d.toLocaleTimeString(I.lang === 'pt' ? 'pt-BR' : I.lang, { hour: 'numeric', minute: '2-digit' }); }
    catch (e) { return d.getHours() + ':' + ('0' + d.getMinutes()).slice(-2); }
  }
  function busyText(b) { return fmt(I.t('hub.busy.' + b.why), { t: clockText(b.reset) }); }
  /* the sentence for a failed request: the "resting" explanation when that is what happened, otherwise the given text key */
  function errText(r, key) { var b = busyOf(r); return b ? busyText(b) : I.t(key || 'hub.err'); }

  /* ------------------------------------------------------------------ the native request channel */
  var pending = {}, seq = 0;
  window.__native_onHub = function (id, status, text) {
    var p = pending[id];
    if (!p) return;
    delete pending[id]; clearTimeout(p.t);
    var j = null; try { j = text ? JSON.parse(text) : null; } catch (e) { j = null; }
    p.res({ status: status | 0, json: j });
  };
  function bridgeCall(name, args) {
    return new Promise(function (res) {
      B = window.AndroidBridge || B;
      if (!B || typeof B[name] !== 'function') { res({ status: 0, json: null }); return; }          // outside the app: there is no site
      var id = 'h' + (++seq);
      pending[id] = { res: res, t: setTimeout(function () { if (pending[id]) { delete pending[id]; res({ status: -1, json: null }); } }, 30000) };
      try { B[name].apply(B, [id].concat(args)); } catch (e) { delete pending[id]; res({ status: -1, json: null }); }
    }).then(function (r) {
      if (r.status === 403 && r.json && r.json.ban) showBan(r.json.ban);
      return r;
    });
  }
  function api(method, path, body) { return bridgeCall('hubApi', [method, path, body == null ? '' : JSON.stringify(body)]); }

  /* ------------------------------------------------------------------ state */
  var screen, bodyEl, titleEl, ptsBtn, ptsN, ptsGoal, fxBtn, wired = false, active = false;
  var settings = null, pages = [], me = null, stack = [], pageCache = {}, token = 0;
  var mode = 'auto';                                  // effects: auto | on | off
  var hits = [], pageSince = 0, curPage = '';

  /* ------------------------------------------------------------------ small DOM helpers (text only) */
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function pk(v) { return I.pick(v); }
  function glyph(name) { return X4.glyphs.svg(X4.glyphs.has(name) ? name : 'website', 30); }

  /* ------------------------------------------------------------------ effects: automatic on weak phones, switchable by hand */
  function weak() {
    var P = X4.perf;
    if (P.lite || P.tier <= 1) return true;
    try { if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true; } catch (e) {}
    if (navigator.deviceMemory && navigator.deviceMemory <= 2) return true;
    if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) return true;
    return false;
  }
  function fxOn() {
    if (X4.perf.lite) return false;
    if (mode === 'on') return true;
    if (mode === 'off') return false;
    return !weak();
  }
  function applyFx() {
    var on = fxOn();
    if (screen) screen.classList.toggle('fx-off', !on);
    if (fxBtn) { fxBtn.classList.toggle('on', on); fxBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); fxBtn.setAttribute('aria-label', I.t(on ? 'hub.fx.on' : 'hub.fx.off')); }
    return on;
  }
  function loadMode() {
    var m = X4.store.get('x4_hub_fx');
    if (m !== 'on' && m !== 'off' && m !== 'auto') m = (settings && settings['effects.default']) || 'auto';
    mode = m;
  }
  function toggleFx() {
    var was = fxOn();
    mode = was ? 'off' : 'on';
    X4.store.set('x4_hub_fx', mode);
    applyFx(); X4.native.haptic();
    X4.toast(I.t(was ? 'hub.fx.off' : 'hub.fx.on'));
    render(true);
  }

  /* ------------------------------------------------------------------ points chip, floating +N */
  function setMe(m) {
    if (!m) return;
    me = m;
    if (ptsN) {
      var old = +ptsN.textContent || 0;
      ptsN.textContent = String(m.points | 0);
      ptsGoal.textContent = m.goal > 0 ? '/' + m.goal : '';
      ptsBtn.classList.toggle('reached', !!m.reached);
      if (fxOn() && (m.points | 0) !== old && ptsBtn.animate) ptsBtn.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22)', offset: .35 }, { transform: 'scale(1)' }], { duration: 480, easing: 'ease-out' });
    }
    if (meOpen) fillMe();
    paintDaily();
  }
  function floatPlus(n, from) {
    if (!fxOn() || !n) return;
    var r = (from || ptsBtn).getBoundingClientRect();
    var e = h('div', 'hub-plus', '+' + n + ' ⭐');
    e.style.left = Math.round(r.left + r.width / 2) + 'px'; e.style.top = Math.round(r.top) + 'px';
    document.body.appendChild(e);
    var a = e.animate([{ transform: 'translate(-50%,0) scale(.7)', opacity: 0 }, { transform: 'translate(-50%,-18px) scale(1.15)', opacity: 1, offset: .25 }, { transform: 'translate(-50%,-64px) scale(1)', opacity: 0 }], { duration: 1100, easing: 'ease-out' });
    a.finished.then(function () { e.remove(); }, function () { e.remove(); });
    setTimeout(function () { if (e.parentNode) e.remove(); }, 1600);
  }
  function gotAward(a, from) {
    if (!a) return;
    floatPlus(a.added, from);
    if (me) setMe(Object.assign({}, me, { points: a.points, reached: me.goal > 0 && a.points >= me.goal }));
    if (a.goal) { X4.native.haptic(); setTimeout(openMe, 700); }
  }

  /* ------------------------------------------------------------------ states: loading / message */
  function spinner() { clear(bodyEl); var n = h('div', 'lk-note'); n.appendChild(h('i', 'lk-spin')); bodyEl.appendChild(n); }
  function message(text, retry) {
    clear(bodyEl);
    var w = h('div', 'hub-state');
    w.appendChild(h('p', null, text));
    if (retry) { var b = h('button', 'btn btn-primary', null); b.type = 'button'; b.appendChild(h('span', 'lbl', I.t('net.retry'))); b.addEventListener('click', retry); w.appendChild(b); X4.fx.pressable(b, { radius: 17 }); }
    bodyEl.appendChild(w);
  }
  function failMessage(r, retry) {
    if (r.status === 0) return message(I.t('hub.only'));
    if (r.status === 503 && r.json && r.json.maintenance) {
      clear(bodyEl);
      var w = h('div', 'hub-state'); w.appendChild(h('div', 'hub-big', '🛠')); w.appendChild(h('h2', null, I.t('hub.maint'))); w.appendChild(h('p', null, pk(r.json.maintenance.msg)));
      bodyEl.appendChild(w); return;
    }
    if (r.status === 404 && r.json && r.json.error === 'gone') return message(I.t('hub.gone'));
    var bz = busyOf(r);
    if (bz) {
      clear(bodyEl);
      var wz = h('div', 'hub-state'); wz.appendChild(h('div', 'hub-big', '⏳')); wz.appendChild(h('p', null, busyText(bz)));
      if (retry) { var bt = h('button', 'btn btn-primary', null); bt.type = 'button'; bt.appendChild(h('span', 'lbl', I.t('net.retry'))); bt.addEventListener('click', retry); wz.appendChild(bt); X4.fx.pressable(bt, { radius: 17 }); }
      bodyEl.appendChild(wz); return;
    }
    message(I.t('hub.err'), retry);
  }

  /* ------------------------------------------------------------------ boot + list */
  function boot() {
    var my = ++token;
    return api('GET', '/api/c/boot').then(function (r) {
      if (my !== token || !active) return null;
      if (r.status === 200 && r.json) {
        settings = r.json.settings || {}; pages = r.json.pages || [];
        titleEl.textContent = settings['site.name'] || 'SITE';
        loadMode(); applyFx(); setMe(r.json.me);
        return true;
      }
      if (r.status === 403 && r.json && r.json.ban) return null;
      failMessage(r, function () { spinner(); boot().then(function (ok) { if (ok) render(false); }); });
      return null;
    });
  }

  function tile(cover, icon) {
    var t = h('span', 'ic-tile');
    if (cover) { var im = h('img'); im.alt = ''; im.decoding = 'async'; im.draggable = false; im.src = IMG + cover; im.addEventListener('error', function () { t.innerHTML = glyph(icon); }); t.appendChild(im); }
    else t.innerHTML = glyph(icon);                    // static markup from our own glyph table, no server text
    return t;
  }
  var CHEV = '<svg class="out" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  function card(cover, icon, title, sub, onTap, glow) {
    var b = h('button', 'info-card' + (glow ? ' glow' : '')); b.type = 'button';
    b.appendChild(tile(cover, icon));
    var tx = h('span', 'lk-txt'); tx.appendChild(h('span', 'lk-name', title)); if (sub) tx.appendChild(h('span', 'lk-sub', sub)); b.appendChild(tx);
    var o = h('span'); o.innerHTML = CHEV; b.appendChild(o.firstChild);
    if (fxOn()) X4.fx.pressable(b, { radius: 22 });
    b.addEventListener('click', onTap);
    return b;
  }
  function reveal(list) {
    if (!fxOn()) return;
    list.forEach(function (b, i) {
      if (i > 12) return;
      b.animate([{ opacity: 0, transform: 'translateY(26px) scale(.96)' }, { opacity: 1, transform: 'translateY(0) scale(1)' }], { duration: 420, delay: 60 + i * 55, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' });
    });
  }
  function enterAnim(back) {
    if (!fxOn()) return;
    var dir = (document.documentElement.dir === 'rtl' ? -1 : 1) * (back ? -1 : 1);
    bodyEl.animate([{ opacity: 0, transform: 'translateX(' + (22 * dir) + 'px)' }, { opacity: 1, transform: 'translateX(0)' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }

  function viewList() {
    clear(bodyEl);
    var cards = [];
    if (me && me.reached && settings && settings['contact.url']) {
      var g = card('', 'telegram', I.t('hub.contact'), I.t('hub.reached'), function () { X4.native.openExternal(settings['contact.url']); }, true);
      bodyEl.appendChild(g); cards.push(g);
    }
    if (settings && settings['points.daily'] > 0) {
      var d = card('', 'play', I.t('hub.daily') + ' +' + settings['points.daily'], null, claimDaily, false);
      d.classList.add('daily'); bodyEl.appendChild(d); cards.push(d); dailyEl = d; paintDaily();
    }
    if (!pages.length) { bodyEl.appendChild(h('div', 'lk-note', I.t('hub.empty'))); return; }
    pages.forEach(function (p) {
      var c = card(p.cover, p.icon, pk(p.title), pk(p.sub), function () { openPage(p.id); }, false);
      bodyEl.appendChild(c); cards.push(c);
    });
    reveal(cards);
  }

  /* the streak line under the daily-bonus card ("Day streak: 3") */
  var dailyEl = null;
  function streakLine() {
    var st = me && me.streak;
    if (!st || !(st.len > 0) || !X4.hubAcct) return '';
    return '🔥 ' + fmt(I.t('acct.st.len'), { n: st.len }) + (st.today ? '  ✓' : '');
  }
  function paintDaily() {
    if (!dailyEl || !dailyEl.isConnected) return;
    var tx = dailyEl.querySelector('.lk-txt'); if (!tx) return;
    var sub = tx.querySelector('.lk-sub'), line = streakLine();
    if (!line) { if (sub) sub.remove(); return; }
    if (!sub) { sub = h('span', 'lk-sub'); tx.appendChild(sub); }
    sub.textContent = line;
  }
  function claimDaily() {
    api('POST', '/api/c/daily', {}).then(function (r) {
      if (r.status !== 200 || !r.json) return X4.toast(errText(r));
      if (r.json.me) setMe(r.json.me);
      if (r.json.claimed) return X4.toast(I.t('hub.claimed'));
      var aw = r.json.award, msg = fmt(I.t('hub.dailyOk'), { n: aw.added });
      if (aw.bonus > 0 && aw.mark) msg += ' · ' + fmt(I.t('acct.st.bonus'), { m: aw.mark, b: aw.bonus });
      X4.toast(msg);
      gotAward(aw);
    });
  }

  /* ------------------------------------------------------------------ pages */
  function flushHits() {
    if (curPage && pageSince) { var ms = Date.now() - pageSince; if (ms > 1500) hits.push({ k: 'time', p: curPage, ms: ms }); }
    curPage = ''; pageSince = 0;
    if (hits.length) { var e = hits.splice(0, 20); api('POST', '/api/c/hit', { e: e }); }
  }
  function openPage(id) {
    flushHits();
    stack.push(id);
    showPage(id, false);
  }
  function showPage(id, back) {
    var my = ++token;
    spinner();
    api('GET', '/api/c/page?id=' + encodeURIComponent(id)).then(function (r) {
      if (my !== token || !active) return;
      if (r.status !== 200 || !r.json) { stack.pop(); return failMessage(r, function () { stack.push(id); showPage(id, false); }); }
      pageCache[id] = r.json;
      curPage = id; pageSince = Date.now();
      renderPage(r.json, back);
      if (r.json.award) gotAward(r.json.award);
    });
  }

  function textBlock(b) {
    var st = b.style || 'p', t = pk(b.text);
    var e = h(st === 'h' ? 'h3' : 'div', 'hb hb-text hb-' + st, t);
    e.dir = 'auto';                                     // each block follows the direction of its own text
    return e;
  }
  function imgEl(id, cls) {
    var im = h('img', cls); im.alt = ''; im.decoding = 'async'; im.loading = 'lazy'; im.draggable = false;
    im.addEventListener('load', function () { im.classList.add('ready'); });
    im.addEventListener('error', function () { im.classList.add('bad'); });
    im.src = IMG + id;
    return im;
  }
  function linkButton(b, kindHint) {
    var isCard = b.t === 'card';
    var title = isCard ? pk(b.title) : pk(b.label), sub = isCard ? pk(b.sub) : '';
    var open = b.kind === 'page' ? function () { openPage(b.page); } : null;
    var el;
    if (isCard) {
      el = card(b.img, b.icon, title, sub, function () { if (open) open(); else followLink(b.link, el, b.lk); }, false);
    } else {
      el = h('button', 'link-btn'); el.type = 'button';
      var ic = h('span', 'lk-ico'); ic.innerHTML = X4.glyphs.svg(b.kind === 'page' ? 'link' : (b.lk === 'telegram' ? 'telegram' : b.lk === 'download' ? 'play' : 'website'), 22);
      el.appendChild(ic);
      var tx = h('span', 'lk-txt'); tx.appendChild(h('span', 'lk-name', title)); el.appendChild(tx);
      var chev = h('span'); chev.innerHTML = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'; el.appendChild(chev.firstChild);
      if (fxOn()) X4.fx.pressable(el, { radius: 18 });
      el.addEventListener('click', function () { if (open) open(); else followLink(b.link, el, b.lk); });
    }
    return el;
  }

  var going = false;
  function followLink(linkId, el, lk) {
    if (going) return;
    going = true;
    function done(r) {
      going = false;
      if (r.status === 200) return;
      if (r.status === 403 && r.json && r.json.ban) return;
      X4.toast(I.t('hub.linkfail'));
    }
    function fire() { bridgeCall('hubGo', [linkId]).then(done); }
    if (fxOn() && X4.emblem && !X4.emblem.isPlaying() && !X4.router.isBusy()) {
      X4.emblem.play({ shape: lk === 'telegram' ? 'circle' : lk === 'download' ? 'hexagon' : 'badge', image: '', icon: lk === 'telegram' ? 'telegram' : lk === 'download' ? 'play' : 'website' },
        { speed: 0.8, onPeak: fire }).then(null, function () { going = false; });
    } else { X4.native.haptic(); fire(); }
  }

  function renderPage(p, back) {
    clear(bodyEl);
    var wrap = h('div', 'hub-page');
    var ttl = h('h2', 'hub-h', pk(p.title)); ttl.dir = 'auto'; wrap.appendChild(ttl);
    if (p.sub && pk(p.sub)) wrap.appendChild(h('p', 'hub-sub', pk(p.sub)));
    var reveals = [];
    (p.blocks || []).forEach(function (b) {
      var e = null;
      switch (b.t) {
        case 'text': e = textBlock(b); break;
        case 'list': e = h('ul', 'hb hb-list'); (b.items || []).forEach(function (it) { e.appendChild(h('li', null, pk(it))); }); break;
        case 'code': e = h('pre', 'hb hb-code', b.src || ''); break;
        case 'divider': e = h('hr', 'hb hb-hr'); break;
        case 'image': e = h('figure', 'hb hb-img'); e.appendChild(imgEl(b.img, 'hb-pic')); if (pk(b.cap)) e.appendChild(h('figcaption', null, pk(b.cap))); break;
        case 'gallery': e = h('div', 'hb hb-gal'); (b.imgs || []).forEach(function (id) { var f = h('figure', 'hb-gi'); f.appendChild(imgEl(id, 'hb-pic')); e.appendChild(f); }); break;
        case 'video': e = h('button', 'link-btn hb-video'); e.type = 'button';
          var ic = h('span', 'lk-ico'); ic.innerHTML = X4.glyphs.svg('youtube', 22); e.appendChild(ic);
          var tx = h('span', 'lk-txt'); tx.appendChild(h('span', 'lk-name', pk(b.title) || I.t('hub.video'))); e.appendChild(tx);
          (function (yt) { e.addEventListener('click', function () { X4.native.openExternal('https://youtu.be/' + yt); }); })(b.yt);
          if (fxOn()) X4.fx.pressable(e, { radius: 18 });
          break;
        case 'button': case 'card': e = linkButton(b); break;
        default: break;
      }
      if (e) { wrap.appendChild(e); reveals.push(e); }
    });
    if (p.kids && p.kids.length) {
      wrap.appendChild(h('div', 'hub-sec', I.t('hub.sections')));
      p.kids.forEach(function (k) { var c = card(k.cover, k.icon, pk(k.title), pk(k.sub), function () { openPage(k.id); }, false); wrap.appendChild(c); reveals.push(c); });
    }
    if (p.react) wrap.appendChild(reactBar(p));
    if (p.commentCount != null) wrap.appendChild(commentsBox(p));
    bodyEl.appendChild(wrap);
    bodyEl.scrollTop = 0;
    enterAnim(back);
    reveal(reveals.filter(function (x) { return x.classList.contains('info-card') || x.classList.contains('link-btn'); }));
  }

  /* ------------------------------------------------------------------ reactions */
  function reactBar(p) {
    var bar = h('div', 'hub-react');
    var emojis = (settings && settings['reactions.emojis']) || [];
    var counts = {}; (p.react.counts || []).forEach(function (c) { counts[c.emoji] = c.n; });
    var mine = p.react.mine || '';
    var busy = false;
    function paint() {
      clear(bar);
      emojis.forEach(function (em) {
        var b = h('button', 'rx' + (mine === em ? ' on' : '')); b.type = 'button';
        b.appendChild(h('span', 'em', em));
        if (counts[em]) b.appendChild(h('b', null, String(counts[em])));
        b.addEventListener('click', function () { tap(em, b); });
        bar.appendChild(b);
      });
    }
    function tap(em, btn) {
      if (busy) return; busy = true;
      var pc = JSON.parse(JSON.stringify(counts)), pm = mine;
      if (mine === em) { counts[em] = Math.max(0, (counts[em] || 1) - 1); mine = ''; }
      else { if (mine) counts[mine] = Math.max(0, (counts[mine] || 1) - 1); counts[em] = (counts[em] || 0) + 1; mine = em; }
      paint(); X4.native.haptic();
      if (fxOn() && mine === em) pop(bar, em);
      api('POST', '/api/c/react', { page: p.id, emoji: em }).then(function (r) {
        busy = false;
        if (r.status === 200 && r.json) {
          counts = {}; (r.json.counts || []).forEach(function (c) { counts[c.emoji] = c.n; }); mine = r.json.mine || '';
          paint(); if (r.json.award) gotAward(r.json.award);
        } else { counts = pc; mine = pm; paint(); if (!(r.json && r.json.ban)) X4.toast(r.json && r.json.error === 'off' ? I.t('hub.off') : errText(r)); }
      });
    }
    paint();
    return bar;
  }
  function pop(bar, em) {                              // a few copies of the emoji float up (transform + opacity only)
    var r = bar.getBoundingClientRect();
    for (var i = 0; i < 5; i++) {
      var e = h('div', 'hub-pop', em);
      e.style.left = Math.round(r.left + r.width * (0.2 + 0.6 * Math.random())) + 'px'; e.style.top = Math.round(r.top + 6) + 'px';
      document.body.appendChild(e);
      var dx = (Math.random() - 0.5) * 70, dy = -(50 + Math.random() * 60);
      var a = e.animate([{ transform: 'translate(0,0) scale(.5)', opacity: 0 }, { transform: 'translate(' + dx / 2 + 'px,' + dy / 2 + 'px) scale(1.2)', opacity: 1, offset: .35 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.9)', opacity: 0 }], { duration: 700 + Math.random() * 400, delay: i * 40, easing: 'ease-out', fill: 'backwards' });
      (function (el) { a.finished.then(function () { el.remove(); }, function () { el.remove(); }); setTimeout(function () { if (el.parentNode) el.remove(); }, 1800); })(e);
    }
  }

  /* ------------------------------------------------------------------ comments */
  function commentsBox(p) {
    var box = h('div', 'hub-com');
    var head = h('button', 'hub-comhead'); head.type = 'button';
    var count = p.commentCount | 0;
    head.appendChild(h('span', null, '💬 ' + I.t('hub.comments')));
    var cn = h('b', null, String(count)); head.appendChild(cn);
    var inner = h('div', 'hub-cominner'); inner.hidden = true;
    box.appendChild(head); box.appendChild(inner);
    var items = [], more = false, loaded = false, loading = false, sending = false;

    function paintItems(list) {
      clear(list);
      if (!items.length) { list.appendChild(h('div', 'lk-note', I.t('hub.nocom'))); return; }
      items.forEach(function (c) {
        var it = h('div', 'hc');
        it.appendChild(h('div', 'hc-n', c.name || '—'));
        var ct = h('div', 'hc-t', c.text); ct.dir = 'auto'; it.appendChild(ct);
        if (c.reply) it.appendChild(h('div', 'hc-r', c.reply));
        list.appendChild(it);
      });
      if (more) {
        var mb = h('button', 'btn btn-ghost hc-more', null); mb.type = 'button'; mb.appendChild(h('span', 'lbl', I.t('hub.more')));
        mb.addEventListener('click', function () { load(items[items.length - 1].id); });
        list.appendChild(mb);
      }
    }
    var list = h('div', 'hc-list');
    var form = h('div', 'hc-form');
    var ta = h('textarea', 'hc-in'); ta.maxLength = 400; ta.rows = 2; ta.placeholder = I.t('hub.write'); ta.setAttribute('aria-label', I.t('hub.write'));
    var send = h('button', 'btn btn-primary hc-send', null); send.type = 'button'; send.appendChild(h('span', 'lbl', I.t('hub.send')));
    form.appendChild(ta); form.appendChild(send);
    if (settings && settings['comments.enabled'] === false) form.hidden = true;
    inner.appendChild(form); inner.appendChild(list);
    if (fxOn()) X4.fx.pressable(send, { radius: 17 });

    function load(before) {
      if (loading) return; loading = true;
      if (!before) { clear(list); var sp = h('div', 'lk-note'); sp.appendChild(h('i', 'lk-spin')); list.appendChild(sp); }
      api('GET', '/api/c/comments?page=' + encodeURIComponent(p.id) + (before ? '&before=' + before : '')).then(function (r) {
        loading = false;
        if (r.status !== 200 || !r.json) { clear(list); list.appendChild(h('div', 'lk-note', errText(r))); return; }
        items = before ? items.concat(r.json.items || []) : (r.json.items || []); more = !!r.json.more; loaded = true;
        paintItems(list);
      });
    }
    head.addEventListener('click', function () {
      inner.hidden = !inner.hidden; box.classList.toggle('open', !inner.hidden);
      if (!inner.hidden) load(0);                      // fresh list every time the box is opened
      if (!inner.hidden) setTimeout(function () { try { box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {} }, 60);
    });
    send.addEventListener('click', function () {
      if (sending) return;
      var text = ta.value.replace(/\s+/g, ' ').trim();
      if (text.length < 2) return X4.toast(I.t('hub.short'));
      sending = true; send.classList.add('loading');
      api('POST', '/api/c/comment', { page: p.id, text: text }).then(function (r) {
        sending = false; send.classList.remove('loading');
        if (r.status === 200 && r.json && r.json.status) {
          ta.value = '';
          if (r.json.status === 'approved') {
            X4.toast(I.t('hub.posted')); cn.textContent = String((+cn.textContent || 0) + 1);
            items.unshift({ id: r.json.id, name: (me && me.name) || '', text: text }); loaded = true; paintItems(list);
          } else X4.toast(I.t('hub.pending'));
          if (r.json.award) gotAward(r.json.award, send);
          return;
        }
        var e = r.json && r.json.error;
        if (r.json && r.json.ban) return;
        X4.toast(e === 'slow_down' ? I.t('hub.slow') : e === 'limit' ? I.t('hub.limit') : e === 'too short' ? I.t('hub.short') : e === 'off' ? I.t('hub.off') : errText(r));
      });
    });
    return box;
  }

  /* ------------------------------------------------------------------ render dispatcher */
  function render(keepScroll) {
    if (!active || !settings) return;
    var top = bodyEl.scrollTop;
    if (stack.length) {
      var id = stack[stack.length - 1];
      if (pageCache[id]) { renderPage(pageCache[id], false); if (keepScroll) bodyEl.scrollTop = top; return; }
      return showPage(id, false);
    }
    viewList();
    if (keepScroll) bodyEl.scrollTop = top;
  }

  /* ------------------------------------------------------------------ "my points" dialog */
  var meModal, mePanel, meOpen = false, meLb = null, meBusy = false;
  function fillMe() {
    if (!meModal || !me) return;
    var goal = me.goal | 0, pts = me.points | 0;
    X4.$('#hm-n').textContent = String(pts);
    X4.$('#hm-goal').textContent = goal > 0 ? '/ ' + goal : '';
    X4.$('#hm-fill').style.width = (goal > 0 ? Math.min(100, Math.round(pts * 100 / goal)) : 0) + '%';
    X4.$('#hm-msg').textContent = me.reached ? I.t('hub.reached') : (goal > 0 ? I.t('hub.goal') + ': ' + goal : '');
    X4.$('#hm-contact').hidden = !(me.reached && settings && settings['contact.url']);
    X4.$('#hm-daily').hidden = !(settings && settings['points.daily'] > 0);
    var inp = X4.$('#hm-input'); if (document.activeElement !== inp) inp.value = me.name || '';
    X4.$('#hm-title').textContent = I.t('hub.me.title');
    X4.$('#hm-daily .lbl').textContent = I.t('hub.daily');
    X4.$('#hm-contact .lbl').textContent = I.t('hub.contact');
    X4.$('#hm-save .lbl').textContent = I.t('hub.save');
    X4.$('#hm-close .lbl').textContent = I.t('hub.close');
    X4.$('#hm-lbl').textContent = I.t('hub.name');
    if (X4.hubAcct) X4.hubAcct.fill(me, settings);
  }
  function openMe() {
    if (meOpen || !me || !active) return;
    meOpen = true; fillMe();
    meModal.setAttribute('aria-hidden', 'false');
    X4.native.haptic();
    X4.fx.dialogIn(meModal, mePanel);
    if (meLb) meLb.stop();
    if (fxOn()) meLb = X4.fx.lightningBorder(mePanel, { pad: 16, radius: 26 });
  }
  function closeMe() {
    if (!meOpen) return Promise.resolve();
    meOpen = false;
    meModal.setAttribute('aria-hidden', 'true');
    if (meLb) { meLb.stop(); meLb = null; }
    return X4.fx.dialogOut(meModal, mePanel, { fast: true });
  }
  function saveName() {
    var inp = X4.$('#hm-input'), v = inp.value.replace(/\s+/g, ' ').trim();
    if (v.length < 2 || meBusy) return X4.toast(I.t('hub.short'));
    meBusy = true;
    api('POST', '/api/c/profile', { name: v }).then(function (r) {
      meBusy = false;
      if (r.status === 200 && r.json) { me = Object.assign({}, me, { name: r.json.name }); X4.toast(I.t('hub.saved')); } else X4.toast(errText(r));
    });
  }

  /* ------------------------------------------------------------------ the ban screen */
  var banEl, banTimer = 0, banUntil = 0;
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function left(sec) { var d = Math.floor(sec / 86400), hh = Math.floor(sec % 86400 / 3600), mm = Math.floor(sec % 3600 / 60), ss = sec % 60; return (d ? d + 'd ' : '') + two(hh) + ':' + two(mm) + ':' + two(ss); }
  function showBan(b) {
    banEl = banEl || X4.$('#hub-ban');
    banUntil = b.until | 0;
    clear(banEl);
    var w = h('div', 'ban-in');
    var skull = h('div', 'ban-ico'); skull.innerHTML = '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="32" cy="32" r="24"/><path d="M13 51 51 13"/></svg>';
    w.appendChild(skull);
    w.appendChild(h('h1', 'ban-t', I.t('hub.ban.title')));
    var txt = pk(b.text); if (txt) w.appendChild(h('p', 'ban-msg', txt));
    var box = h('div', 'ban-box');
    box.appendChild(h('div', 'ban-k', I.t('hub.ban.ip'))); box.appendChild(h('div', 'ban-v ban-ip', String(b.ip || '—')));
    box.appendChild(h('div', 'ban-k', I.t('hub.ban.left')));
    var tm = h('div', 'ban-v ban-time'); box.appendChild(tm);
    if (b.reason) { box.appendChild(h('div', 'ban-k', I.t('hub.ban.reason'))); box.appendChild(h('div', 'ban-v ban-why', String(b.reason))); }
    w.appendChild(box);
    banEl.appendChild(w);
    banEl.classList.add('on');
    banEl.classList.toggle('fx', fxOn());
    X4.native.haptic();
    clearInterval(banTimer);
    function tick() {
      if (!banUntil) { tm.textContent = I.t('hub.ban.forever'); return; }
      var s = banUntil - Math.floor(Date.now() / 1000);
      if (s <= 0) { clearInterval(banTimer); banEl.classList.remove('on'); clear(banEl); if (active) { spinner(); boot().then(function (ok) { if (ok) render(false); }); } return; }
      tm.textContent = left(s);
    }
    tick(); banTimer = setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------------ wiring + public API */
  function wire() {
    if (wired) return;
    wired = true;
    screen = X4.$('#screen-hub'); bodyEl = X4.$('#hub-body'); titleEl = X4.$('#hub-title');
    ptsBtn = X4.$('#hub-pts'); ptsN = X4.$('#hub-pts-n'); ptsGoal = X4.$('#hub-pts-g'); fxBtn = X4.$('#hub-fx');
    meModal = X4.$('#hub-me'); mePanel = X4.$('.panel', meModal);
    X4.fx.pressable(X4.$('#hm-contact'), { radius: 17 });
    if (X4.hubAcct) X4.hubAcct.init({ api: api, errText: errText, setMe: setMe, getMe: function () { return me; }, getSettings: function () { return settings; }, fxOn: fxOn });
    ptsBtn.addEventListener('click', function () { X4.native.haptic(); openMe(); });
    fxBtn.addEventListener('click', toggleFx);
    X4.$('#hm-close').addEventListener('click', closeMe);
    X4.$('#hm-save').addEventListener('click', saveName);
    X4.$('#hm-daily').addEventListener('click', claimDaily);
    X4.$('#hm-contact').addEventListener('click', function () { if (settings && settings['contact.url']) X4.native.openExternal(settings['contact.url']); });
    X4.$('.modal-backdrop', meModal).addEventListener('click', closeMe);
    screen.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    screen.addEventListener('dragstart', function (e) { e.preventDefault(); });
    I.on('change', function () { if (active) { applyFx(); if (me) setMe(me); render(true); } });
    X4.perf.on(function (what) { if (what === 'tier' && active) { applyFx(); } });
    document.addEventListener('visibilitychange', function () { if (document.hidden && active) flushHits(); });
  }

  function secure(on) { try { B = window.AndroidBridge || B; if (B && B.hubSecure) B.hubSecure(!!on); } catch (e) {} }     // no screenshots / screen recording while the site is open

  function enter() {
    wire();
    secure(true);
    active = true; stack = []; going = false;
    settings = settings || null;
    if (!settings) { loadMode(); }
    applyFx();
    spinner();
    boot().then(function (ok) { if (ok) { render(false); enterAnim(false); } });
  }
  function leave() { active = false; token++; if (X4.hubAcct) X4.hubAcct.close(true); closeMe(); flushHits(); secure(false); }
  /* the Android back button / header arrow: true when the hub handled it itself (a page → the list) */
  function back() {
    if (X4.hubAcct && X4.hubAcct.back()) return true;
    if (meOpen) { closeMe(); return true; }
    if (!active) return false;
    if (stack.length) {
      flushHits(); stack.pop();
      if (stack.length) showPage(stack[stack.length - 1], true); else { viewList(); enterAnim(true); }
      return true;
    }
    return false;
  }

  X4.hub = { enter: enter, leave: leave, back: back, isBanned: function () { return !!(banEl && banEl.classList.contains('on')); }, _fx: function () { return fxOn(); } };
})();
