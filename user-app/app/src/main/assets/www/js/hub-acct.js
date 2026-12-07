/* X4 SKINS 18 MAX — hub-acct.js : the account side of the SITE page
   - the daily streak row and the three buttons in the "my points" dialog (link the account / invite a friend / request the reward)
   - a second dialog (#hub-sub) that shows one of three screens: LINK, INVITE, REWARD
   Every request goes through the same native channel as hub.js (the api() function handed over by hub.js in init()).
   Everything that comes from the server is written with textContent, never as HTML. */
(function () {
  'use strict';
  var X4 = (window.X4 = window.X4 || {});
  var I = X4.i18n;

  /* ------------------------------------------------------------------ texts (6 languages) */
  function row(k, ar, en, es, vi, hi, pt) { var o = {}; o[k] = { ar: ar, en: en, es: es, vi: vi, hi: hi, pt: pt }; I.add(o); }
  // the three buttons
  row('acct.link.short', 'ربط الحساب', 'Link account', 'Vincular', 'Liên kết', 'खाता जोड़ें', 'Vincular');
  row('acct.link.done', 'مربوط ✓', 'Linked ✓', 'Vinculada ✓', 'Đã liên kết ✓', 'जुड़ गया ✓', 'Vinculada ✓');
  row('acct.inv.short', 'دعوة صديق', 'Invite', 'Invitar', 'Mời bạn', 'दोस्त बुलाएँ', 'Convidar');
  row('acct.rw.short', 'الجائزة', 'Reward', 'Premio', 'Thưởng', 'इनाम', 'Prêmio');
  // streak
  row('acct.st.none', 'ابدأ سلسلة أيام: خذ مكافأة اليوم كل يوم', 'Start a streak: take the daily bonus every day', 'Empieza una racha: toma el bono diario cada día', 'Bắt đầu chuỗi ngày: nhận quà mỗi ngày', 'सिलसिला शुरू करें: रोज़ाना बोनस लें', 'Comece uma sequência: pegue o bônus todo dia');
  row('acct.st.len', 'سلسلة الأيام: {n}', 'Day streak: {n}', 'Racha: {n} días', 'Chuỗi ngày: {n}', 'लगातार दिन: {n}', 'Sequência: {n} dias');
  row('acct.st.next', 'المكافأة القادمة: اليوم {m} ({b} نقطة)', 'Next bonus: day {m} (+{b})', 'Próximo bono: día {m} (+{b})', 'Quà tiếp theo: ngày {m} (+{b})', 'अगला बोनस: दिन {m} (+{b})', 'Próximo bônus: dia {m} (+{b})');
  row('acct.st.keep', 'خذ مكافأة اليوم حتى لا تنقطع السلسلة', "Take today's bonus so the streak doesn't break", 'Toma el bono de hoy para no perder la racha', 'Nhận quà hôm nay để không đứt chuỗi', 'आज का बोनस लें ताकि सिलसिला न टूटे', 'Pegue o bônus de hoje para não perder a sequência');
  row('acct.st.bonus', 'مكافأة اليوم {m} من السلسلة: {b} نقطة', 'Day-{m} streak bonus: +{b}', 'Bono de racha del día {m}: +{b}', 'Quà chuỗi ngày {m}: +{b}', 'दिन {m} का बोनस: +{b}', 'Bônus do dia {m}: +{b}');
  // shared
  row('acct.copy', 'نسخ', 'Copy', 'Copiar', 'Sao chép', 'कॉपी', 'Copiar');
  row('acct.copied', 'تم النسخ', 'Copied', 'Copiado', 'Đã sao chép', 'कॉपी हो गया', 'Copiado');
  row('acct.copyfail', 'تعذّر النسخ، انسخه يدويًا', 'Could not copy, copy it by hand', 'No se pudo copiar, cópialo a mano', 'Không sao chép được, hãy chép thủ công', 'कॉपी नहीं हुआ, हाथ से कॉपी करें', 'Não foi possível copiar, copie à mão');
  row('acct.cancel', 'إلغاء', 'Cancel', 'Cancelar', 'Hủy', 'रद्द करें', 'Cancelar');
  // link screen
  row('acct.link.title', 'ربط الحساب', 'Link your account', 'Vincular tu cuenta', 'Liên kết tài khoản', 'खाता जोड़ें', 'Vincular sua conta');
  row('acct.link.why', 'اربط التطبيق بحسابك في بوت تيليجرام: تتجمّع نقاطك في مكان واحد، وتستطيع طلب الجائزة ودعوة أصدقائك.', 'Link this app to your Telegram bot account: your points are shared in one place, and you can request rewards and invite friends.', 'Vincula esta app con tu cuenta del bot de Telegram: tus puntos se juntan en un solo lugar y podrás pedir premios e invitar amigos.', 'Liên kết ứng dụng với tài khoản bot Telegram: điểm của bạn được gộp vào một nơi, bạn có thể yêu cầu thưởng và mời bạn bè.', 'इस ऐप को अपने टेलीग्राम बॉट खाते से जोड़ें: आपके अंक एक जगह जमा होंगे, और आप इनाम माँग सकेंगे व दोस्तों को बुला सकेंगे।', 'Vincule este app à sua conta do bot do Telegram: seus pontos ficam num só lugar e você pode pedir prêmios e convidar amigos.');
  row('acct.link.step', 'اضغط «فتح البوت» ويتم الربط تلقائيًا. أو أرسل للبوت هذا الأمر:', 'Tap “Open the bot” and it links automatically. Or send the bot this command:', 'Toca «Abrir el bot» y se vincula solo. O envía al bot este comando:', 'Nhấn “Mở bot” để tự liên kết. Hoặc gửi cho bot lệnh này:', '“बॉट खोलें” दबाएँ, खाता अपने आप जुड़ जाएगा। या बॉट को यह कमांड भेजें:', 'Toque em “Abrir o bot” e vincula sozinho. Ou envie ao bot este comando:');
  row('acct.link.open', 'فتح البوت', 'Open the bot', 'Abrir el bot', 'Mở bot', 'बॉट खोलें', 'Abrir o bot');
  row('acct.link.exp', 'ينتهي الكود خلال {t}', 'Code expires in {t}', 'El código caduca en {t}', 'Mã hết hạn sau {t}', 'कोड {t} में समाप्त होगा', 'O código expira em {t}');
  row('acct.link.expired', 'انتهت صلاحية الكود', 'The code has expired', 'El código caducó', 'Mã đã hết hạn', 'कोड की अवधि समाप्त हो गई', 'O código expirou');
  row('acct.link.new', 'كود جديد', 'New code', 'Código nuevo', 'Mã mới', 'नया कोड', 'Novo código');
  row('acct.link.wait', 'في انتظار الربط من البوت…', 'Waiting for the bot…', 'Esperando al bot…', 'Đang chờ bot…', 'बॉट का इंतज़ार…', 'Aguardando o bot…');
  row('acct.link.ok', 'تم ربط حسابك', 'Your account is linked', 'Tu cuenta está vinculada', 'Tài khoản đã được liên kết', 'आपका खाता जुड़ गया', 'Sua conta foi vinculada');
  row('acct.link.as', 'مربوط بـ {n}', 'Linked to {n}', 'Vinculada a {n}', 'Liên kết với {n}', '{n} से जुड़ा है', 'Vinculada a {n}');
  row('acct.link.shared', 'نقاطك الآن مشتركة بين التطبيق والبوت.', 'Your points are now shared between the app and the bot.', 'Tus puntos ahora se comparten entre la app y el bot.', 'Điểm của bạn nay dùng chung giữa ứng dụng và bot.', 'आपके अंक अब ऐप और बॉट में साझा हैं।', 'Seus pontos agora são compartilhados entre o app e o bot.');
  row('acct.link.points', 'نقاطك الآن: {n}', 'Your points now: {n}', 'Tus puntos ahora: {n}', 'Điểm hiện tại: {n}', 'अब आपके अंक: {n}', 'Seus pontos agora: {n}');
  // invite screen
  row('acct.inv.title', 'دعوة صديق', 'Invite a friend', 'Invitar a un amigo', 'Mời bạn bè', 'दोस्त को बुलाएँ', 'Convidar um amigo');
  row('acct.inv.how', 'شارك رابطك. عندما ينضم صديقك عبر البوت ويجمع {need} نقاط تحصل على {a} نقطة ويحصل هو على {b} نقطة.', 'Share your link. When a friend joins through the bot and earns {need} points, you get +{a} points and they get +{b}.', 'Comparte tu enlace. Cuando un amigo entre por el bot y gane {need} puntos, tú recibes +{a} puntos y él +{b}.', 'Chia sẻ liên kết của bạn. Khi bạn bè vào qua bot và đạt {need} điểm, bạn nhận +{a} điểm và bạn ấy nhận +{b}.', 'अपना लिंक भेजें। जब कोई दोस्त बॉट से जुड़कर {need} अंक कमा ले, तो आपको +{a} अंक मिलते हैं और उसे +{b}।', 'Compartilhe seu link. Quando um amigo entrar pelo bot e ganhar {need} pontos, você recebe +{a} pontos e ele +{b}.');
  row('acct.inv.how1', 'شارك رابطك. عندما ينضم صديقك عبر البوت ويجمع {need} نقاط تحصل على {a} نقطة.', 'Share your link. When a friend joins through the bot and earns {need} points, you get +{a} points.', 'Comparte tu enlace. Cuando un amigo entre por el bot y gane {need} puntos, tú recibes +{a} puntos.', 'Chia sẻ liên kết của bạn. Khi bạn bè vào qua bot và đạt {need} điểm, bạn nhận +{a} điểm.', 'अपना लिंक भेजें। जब कोई दोस्त बॉट से जुड़कर {need} अंक कमा ले, तो आपको +{a} अंक मिलते हैं।', 'Compartilhe seu link. Quando um amigo entrar pelo bot e ganhar {need} pontos, você recebe +{a} pontos.');
  row('acct.inv.share', 'مشاركة', 'Share', 'Compartir', 'Chia sẻ', 'शेयर करें', 'Compartilhar');
  row('acct.inv.msg', 'انضم لبوت {name} واجمع نقاط!', 'Join the {name} bot and collect points!', '¡Únete al bot de {name} y gana puntos!', 'Hãy vào bot {name} và tích điểm nhé!', '{name} बॉट से जुड़ें और अंक कमाएँ!', 'Entre no bot do {name} e ganhe pontos!');
  row('acct.inv.joined', 'انضموا عبر رابطك', 'Joined with your link', 'Se unieron con tu enlace', 'Đã tham gia bằng liên kết', 'आपके लिंक से जुड़े', 'Entraram pelo seu link');
  row('acct.inv.paid', 'أصدقاء حصلت على نقاطهم', 'Friends that earned you points', 'Amigos que te dieron puntos', 'Bạn bè đã mang lại điểm', 'जिन दोस्तों के अंक मिले', 'Amigos que renderam pontos');
  row('acct.inv.needlink', 'اربط حسابك أولًا حتى نعرف لمن نحسب الدعوات.', 'Link your account first so we know who to credit invitations to.', 'Vincula tu cuenta primero para saber a quién acreditar las invitaciones.', 'Hãy liên kết tài khoản trước để biết tính lời mời cho ai.', 'पहले अपना खाता जोड़ें ताकि पता रहे कि निमंत्रण किसके नाम लिखें।', 'Vincule sua conta primeiro para sabermos a quem creditar os convites.');
  row('acct.inv.none', 'الرابط غير جاهز حاليًا. حاول لاحقًا.', 'The link is not ready yet. Try again later.', 'El enlace aún no está listo. Inténtalo más tarde.', 'Liên kết chưa sẵn sàng. Hãy thử lại sau.', 'लिंक अभी तैयार नहीं है। बाद में कोशिश करें।', 'O link ainda não está pronto. Tente mais tarde.');
  // reward screen
  row('acct.rw.title', 'طلب الجائزة', 'Reward request', 'Solicitud de premio', 'Yêu cầu phần thưởng', 'इनाम का अनुरोध', 'Pedido de prêmio');
  row('acct.rw.lblHave', 'نقاطك', 'Your points', 'Tus puntos', 'Điểm của bạn', 'आपके अंक', 'Seus pontos');
  row('acct.rw.lblCost', 'التكلفة (نقطة)', 'Cost (points)', 'Costo (puntos)', 'Chi phí (điểm)', 'लागत (अंक)', 'Custo (pontos)');
  row('acct.rw.need', 'ينقصك {n} نقطة', 'You need {n} more points', 'Te faltan {n} puntos', 'Bạn còn thiếu {n} điểm', 'आपको {n} अंक और चाहिए', 'Faltam {n} pontos');
  row('acct.rw.hold', 'تُحجز النقاط عند الطلب وتُرجَع إليك إذا رُفض الطلب.', 'The points are held when you ask and returned if the request is declined.', 'Los puntos se retienen al pedirlo y se devuelven si se rechaza.', 'Điểm được giữ khi bạn gửi yêu cầu và hoàn lại nếu bị từ chối.', 'अनुरोध करते ही अंक रोक लिए जाते हैं और अस्वीकार होने पर लौटा दिए जाते हैं।', 'Os pontos ficam retidos ao pedir e voltam se o pedido for recusado.');
  row('acct.rw.ask', 'اطلب الجائزة', 'Request the reward', 'Pedir el premio', 'Yêu cầu phần thưởng', 'इनाम माँगें', 'Pedir o prêmio');
  row('acct.rw.sure', 'تأكيد الطلب', 'Confirm request', 'Confirmar pedido', 'Xác nhận yêu cầu', 'अनुरोध की पुष्टि', 'Confirmar pedido');
  row('acct.rw.sent', 'تم إرسال طلبك، وسيصلك الرد في البوت.', 'Request sent. The answer will arrive in the bot.', 'Solicitud enviada. La respuesta llegará por el bot.', 'Đã gửi yêu cầu. Câu trả lời sẽ đến qua bot.', 'अनुरोध भेज दिया। जवाब बॉट में आएगा।', 'Pedido enviado. A resposta chegará pelo bot.');
  row('acct.rw.wait', 'طلبك قيد المراجعة', 'Your request is under review', 'Tu solicitud está en revisión', 'Yêu cầu đang được xem xét', 'आपका अनुरोध समीक्षा में है', 'Seu pedido está em análise');
  row('acct.rw.last', 'طلباتك', 'Your requests', 'Tus solicitudes', 'Yêu cầu của bạn', 'आपके अनुरोध', 'Seus pedidos');
  row('acct.rw.s.pending', 'قيد المراجعة', 'Pending', 'Pendiente', 'Đang chờ', 'लंबित', 'Pendente');
  row('acct.rw.s.approved', 'تمت الموافقة', 'Approved', 'Aprobada', 'Đã duyệt', 'मंज़ूर', 'Aprovado');
  row('acct.rw.s.rejected', 'تم الرفض', 'Declined', 'Rechazada', 'Bị từ chối', 'अस्वीकृत', 'Recusado');
  row('acct.rw.needlink', 'اربط حسابك أولًا حتى نتواصل معك بالرد.', 'Link your account first so we can reach you with the answer.', 'Vincula tu cuenta primero para poder responderte.', 'Hãy liên kết tài khoản trước để chúng tôi liên hệ bạn.', 'पहले अपना खाता जोड़ें ताकि हम आपसे संपर्क कर सकें।', 'Vincule sua conta primeiro para podermos responder.');

  function fmt(s, o) { for (var k in o) s = s.split('{' + k + '}').join(String(o[k])); return s; }
  function T(k, o) { return o ? fmt(I.t(k), o) : I.t(k); }
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function btn(cls, label, onTap) {
    var b = h('button', 'btn ' + cls); b.type = 'button'; b.appendChild(h('span', 'lbl', label));
    if (onTap) b.addEventListener('click', function () { if (!b.disabled) onTap(b); });
    return b;
  }

  /* copy: the clipboard API when the page may use it, else the old selection trick */
  function copyFallback(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-200px;left:0;opacity:0;-webkit-user-select:text;user-select:text;';
    document.body.appendChild(ta);
    var ok = false;
    try { ta.focus(); ta.select(); ta.setSelectionRange(0, text.length); ok = !!document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }
  function copy(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return copyFallback(text); });
      }
    } catch (e) {}
    return Promise.resolve(copyFallback(text));
  }
  function copyBtn(getText) {
    return btn('btn-ghost', I.t('acct.copy'), function () {
      copy(getText()).then(function (ok) { X4.native.haptic(); X4.toast(I.t(ok ? 'acct.copied' : 'acct.copyfail')); });
    });
  }

  /* ------------------------------------------------------------------ state */
  var C = null;                                          // what hub.js hands over: { api, setMe, getMe, getSettings, fxOn }
  var wired = false, modal, panel, bodyEl, titleEl, isOpen = false, view = '', token = 0, lb = null;
  var tickT = 0, pollN = 0;

  function stopTimers() { clearInterval(tickT); tickT = 0; pollN = 0; }

  /* ------------------------------------------------------------------ the streak row + the three buttons inside "my points" */
  function fill(me, s) {
    if (!wired) return;
    s = s || {};
    var st = me && me.streak;
    var box = X4.$('#hm-streak');
    clear(box);
    var dailyOn = s['points.daily'] > 0 && !!st;
    box.hidden = !dailyOn;
    if (dailyOn) {
      var len = st.len | 0;
      box.appendChild(h('b', null, '🔥 ' + (len > 0 ? T('acct.st.len', { n: len }) + (st.today ? '  ✓' : '') : I.t('acct.st.none'))));
      if (st.next && st.bonus > 0) box.appendChild(h('span', null, T('acct.st.next', { m: st.next, b: st.bonus })));
      if (len > 0 && !st.today) box.appendChild(h('span', 'keep', I.t('acct.st.keep')));
    }
    var linked = !!(me && me.link && me.link.linked);
    var linkOn = me && me.link ? !!me.link.on : !!s['link.on'];
    var rwOn = !!s['reward.on'] && s['points.goal'] > 0;
    var invOn = !!s['ref.on'];
    var bl = X4.$('#hm-link'), bi = X4.$('#hm-inv'), br = X4.$('#hm-rw');
    bl.hidden = !linkOn; bi.hidden = !invOn; br.hidden = !rwOn;
    X4.$('.lbl', bl).textContent = I.t(linked ? 'acct.link.done' : 'acct.link.short');
    X4.$('.lbl', bi).textContent = I.t('acct.inv.short');
    X4.$('.lbl', br).textContent = I.t('acct.rw.short');
    br.classList.toggle('hot', !!(me && me.reached));
    var n = (linkOn ? 1 : 0) + (invOn ? 1 : 0) + (rwOn ? 1 : 0);
    var acts = X4.$('#hm-acts'); acts.hidden = n === 0; acts.setAttribute('data-n', String(n));
  }

  /* ------------------------------------------------------------------ the sub dialog */
  function open(v) {
    if (!wired) return;
    if (!isOpen) {
      isOpen = true;
      modal.setAttribute('aria-hidden', 'false');
      X4.native.haptic();
      X4.fx.dialogIn(modal, panel);
      if (lb) lb.stop();
      lb = C.fxOn() ? X4.fx.lightningBorder(panel, { pad: 16, radius: 26 }) : null;
    }
    show(v);
  }
  function close(instant) {
    if (!isOpen) return Promise.resolve();
    isOpen = false; token++; stopTimers();
    modal.setAttribute('aria-hidden', 'true');
    if (lb) { lb.stop(); lb = null; }
    if (instant) { modal.classList.remove('in'); modal.classList.remove('open'); try { X4.fx.modalOff(modal); } catch (e) {} return Promise.resolve(); }
    return X4.fx.dialogOut(modal, panel, { fast: true });
  }
  function back() { if (!isOpen) return false; close(); return true; }

  function show(v) {
    view = v; token++; stopTimers();
    titleEl.textContent = I.t(v === 'link' ? 'acct.link.title' : v === 'invite' ? 'acct.inv.title' : 'acct.rw.title');
    X4.$('#hs-close .lbl').textContent = I.t('hub.close');
    clear(bodyEl);
    var sp = h('div', 'lk-note'); sp.appendChild(h('i', 'lk-spin')); bodyEl.appendChild(sp);
    if (v === 'link') linkLoad(); else if (v === 'invite') inviteLoad(); else rewardLoad();
  }
  function note(text, cls) { clear(bodyEl); bodyEl.appendChild(h('p', 'hs-p ' + (cls || ''), text)); }
  function fail(r, retry) {
    clear(bodyEl);
    bodyEl.appendChild(h('p', 'hs-p', r.status === 0 ? I.t('hub.only') : (C.errText ? C.errText(r) : I.t('hub.err'))));
    if (r.status !== 0) { var b = btn('btn-ghost', I.t('net.retry'), retry); bodyEl.appendChild(b); }
  }
  /* "link your account first" with a button that goes to the LINK screen */
  function needLink(text) {
    clear(bodyEl);
    bodyEl.appendChild(h('p', 'hs-p', text));
    bodyEl.appendChild(btn('btn-primary', I.t('acct.link.short'), function () { show('link'); }));
  }

  /* ------------------------------------------------------------------ LINK */
  var CODE_RE = /^[A-HJ-NP-Z2-9]{8}$/, BOT_RE = /^[A-Za-z0-9_]{3,64}$/;
  function linkLoad() {
    var my = token;
    C.api('POST', '/api/c/acct_code', {}).then(function (r) {
      if (my !== token || !isOpen) return;
      var j = r.json;
      if (r.status === 200 && j && j.me) C.setMe(j.me);
      if (r.status === 200 && j && j.linked) return linkedView(false);
      if (r.status === 200 && j && CODE_RE.test(String(j.code || ''))) return codeView(j);
      if (r.status === 403) return note(I.t('hub.off'));
      fail(r, linkLoad);
    });
  }
  function codeView(d) {
    var my = token;
    clear(bodyEl);
    bodyEl.appendChild(h('p', 'hs-p', I.t('acct.link.why')));
    bodyEl.appendChild(h('p', 'hs-p', I.t('acct.link.step')));
    var big = h('div', 'hs-code'); big.setAttribute('dir', 'ltr');
    big.appendChild(h('b', null, d.code.slice(0, 4) + ' ' + d.code.slice(4)));
    bodyEl.appendChild(big);
    var cmd = '/link ' + d.code;
    var cr = h('div', 'hs-cmd'); cr.appendChild(h('code', null, cmd)); cr.appendChild(copyBtn(function () { return cmd; }));
    bodyEl.appendChild(cr);
    var bot = BOT_RE.test(String(d.bot || '')) ? d.bot : '';
    if (bot) bodyEl.appendChild(btn('btn-primary', I.t('acct.link.open'), function () { X4.native.openExternal('https://t.me/' + bot + '?start=link_' + d.code); }));
    var st = h('div', 'hs-st'); var sp = h('i', 'lk-spin sm'); var tx = h('span', null, I.t('acct.link.wait')); st.appendChild(sp); st.appendChild(tx);
    var ex = h('div', 'hs-exp');
    bodyEl.appendChild(st); bodyEl.appendChild(ex);

    var left = (d.expires | 0) - Math.floor(Date.now() / 1000);
    function expired() {
      stopTimers(); clear(st); st.appendChild(h('span', null, I.t('acct.link.expired'))); ex.textContent = '';
      bodyEl.appendChild(btn('btn-ghost', I.t('acct.link.new'), function () { show('link'); }));
    }
    function paint() { ex.textContent = T('acct.link.exp', { t: two(Math.floor(left / 60)) + ':' + two(left % 60) }); }
    if (left <= 0) return expired();
    paint();
    tickT = setInterval(function () {
      if (my !== token || !isOpen) return stopTimers();
      left--; if (left <= 0) return expired();
      paint();
      if (++pollN % 5 === 0 && !document.hidden) {                     // every 5 seconds: did the bot take the code?
        C.api('GET', '/api/c/me').then(function (r) {
          if (my !== token || !isOpen) return;
          if (r.status === 200 && r.json && r.json.link && r.json.link.linked) { stopTimers(); C.setMe(r.json); linkedView(true); }
        });
      }
    }, 1000);
  }
  function linkedView(fresh) {
    var me = C.getMe() || {};
    clear(bodyEl);
    bodyEl.appendChild(h('div', 'hs-big', '✅'));
    bodyEl.appendChild(h('p', 'hs-p ok', I.t('acct.link.ok')));
    var nm = me.link && me.link.name; if (nm) bodyEl.appendChild(h('p', 'hs-p', T('acct.link.as', { n: nm })));
    bodyEl.appendChild(h('p', 'hs-p', I.t('acct.link.shared')));
    if (fresh) { X4.native.haptic(); X4.toast(T('acct.link.points', { n: me.points | 0 })); }
    var s = C.getSettings() || {}, bs = h('div', 'hs-btns two');
    if (s['ref.on']) bs.appendChild(btn('btn-ghost', I.t('acct.inv.short'), function () { show('invite'); }));
    if (s['reward.on'] && s['points.goal'] > 0) bs.appendChild(btn('btn-ghost', I.t('acct.rw.short'), function () { show('reward'); }));
    if (bs.childNodes.length) { if (bs.childNodes.length === 1) bs.className = 'hs-btns'; bodyEl.appendChild(bs); }
  }

  /* ------------------------------------------------------------------ INVITE */
  var INV_RE = /^https:\/\/t\.me\/[A-Za-z0-9_]{3,64}\?start=ref_[0-9]{1,20}$/;
  function inviteLoad() {
    var my = token;
    C.api('GET', '/api/c/invite').then(function (r) {
      if (my !== token || !isOpen) return;
      var j = r.json;
      if (r.status === 409 && j && j.error === 'link') return needLink(I.t('acct.inv.needlink'));
      if (r.status === 403) return note(I.t('hub.off'));
      if (r.status !== 200 || !j) return fail(r, inviteLoad);
      var url = String(j.url || '');
      if (!INV_RE.test(url)) return note(I.t('acct.inv.none'));
      clear(bodyEl);
      var a = j.inviter | 0, b = j.invitee | 0;
      bodyEl.appendChild(h('p', 'hs-p', T(b > 0 ? 'acct.inv.how' : 'acct.inv.how1', { need: j.need | 0, a: a, b: b })));
      var box = h('div', 'hs-cmd'); box.appendChild(h('code', null, url)); bodyEl.appendChild(box);
      var site = (C.getSettings() || {})['site.name'] || 'X4 SKINS';
      var bs = h('div', 'hs-btns two');
      bs.appendChild(copyBtn(function () { return url; }));
      bs.appendChild(btn('btn-primary', I.t('acct.inv.share'), function () {
        X4.native.openExternal('https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(T('acct.inv.msg', { name: site })));
      }));
      bodyEl.appendChild(bs);
      var st = h('div', 'hs-stats');
      var t1 = h('div', 'hs-stat'); t1.appendChild(h('b', null, String(j.joined | 0))); t1.appendChild(h('span', null, I.t('acct.inv.joined')));
      var t2 = h('div', 'hs-stat'); t2.appendChild(h('b', null, (j.paid | 0) + ' / ' + (j.max | 0))); t2.appendChild(h('span', null, I.t('acct.inv.paid')));
      st.appendChild(t1); st.appendChild(t2); bodyEl.appendChild(st);
    });
  }

  /* ------------------------------------------------------------------ REWARD */
  function rewardLoad() {
    var my = token;
    C.api('GET', '/api/c/rewards').then(function (r) {
      if (my !== token || !isOpen) return;
      var j = r.json;
      if (r.status === 403) return note(I.t('hub.off'));
      if (r.status !== 200 || !j) return fail(r, rewardLoad);
      rewardView(j);
    });
  }
  function rewardView(j) {
    clear(bodyEl);
    var cost = j.cost | 0, pts = j.points | 0, items = Array.isArray(j.items) ? j.items : [];
    var head = h('div', 'hs-stats');
    var t1 = h('div', 'hs-stat'); t1.appendChild(h('b', null, String(pts))); t1.appendChild(h('span', null, I.t('acct.rw.lblHave')));
    var t2 = h('div', 'hs-stat'); t2.appendChild(h('b', null, String(cost))); t2.appendChild(h('span', null, I.t('acct.rw.lblCost')));
    head.appendChild(t1); head.appendChild(t2); bodyEl.appendChild(head);
    var bar = h('div', 'hm-bar'); var fill1 = h('i'); fill1.style.width = (cost > 0 ? Math.min(100, Math.round(pts * 100 / cost)) : 0) + '%'; bar.appendChild(fill1); bodyEl.appendChild(bar);

    var pending = items.some(function (x) { return x.status === 'pending'; });
    if (!j.linked) {
      bodyEl.appendChild(h('p', 'hs-p', I.t('acct.rw.needlink')));
      bodyEl.appendChild(btn('btn-primary', I.t('acct.link.short'), function () { show('link'); }));
    } else if (pending) {
      bodyEl.appendChild(h('p', 'hs-p ok', '⏳ ' + I.t('acct.rw.wait')));
    } else if (pts < cost) {
      bodyEl.appendChild(h('p', 'hs-p', T('acct.rw.need', { n: cost - pts })));
    } else {
      bodyEl.appendChild(h('p', 'hs-p', I.t('acct.rw.hold')));
      var slot = h('div', 'hs-btns'); bodyEl.appendChild(slot);
      slot.appendChild(btn('btn-primary', I.t('acct.rw.ask'), function () { confirmAsk(slot); }));
    }
    if (items.length) {
      bodyEl.appendChild(h('p', 'hs-sec', I.t('acct.rw.last')));
      items.forEach(function (x) {
        var st = x.status === 'approved' ? 'approved' : x.status === 'rejected' ? 'rejected' : 'pending';
        var rw = h('div', 'hs-row');
        var d = x.created ? new Date((x.created | 0) * 1000) : null;
        rw.appendChild(h('span', null, '#' + (x.id | 0) + (d && !isNaN(d) ? ' · ' + d.toLocaleDateString() : '')));
        rw.appendChild(h('b', 'hs-chip ' + st, I.t('acct.rw.s.' + st)));
        bodyEl.appendChild(rw);
        if (x.note) bodyEl.appendChild(h('div', 'hs-note', String(x.note)));
      });
    }
  }
  function confirmAsk(slot) {
    clear(slot); slot.className = 'hs-btns two';
    slot.appendChild(btn('btn-ghost', I.t('acct.cancel'), function () { rewardLoad(); }));
    slot.appendChild(btn('btn-primary', I.t('acct.rw.sure'), function (b) {
      var my = token;
      Array.prototype.forEach.call(slot.querySelectorAll('button'), function (x) { x.disabled = true; });
      b.classList.add('loading');
      C.api('POST', '/api/c/reward', {}).then(function (r) {
        if (my !== token || !isOpen) return;
        var j = r.json || {};
        if (r.status === 200 && j.ok) { if (j.me) C.setMe(j.me); X4.native.haptic(); X4.toast(I.t('acct.rw.sent')); return rewardLoad(); }
        if (r.status === 409 && j.error === 'link') return needLink(I.t('acct.rw.needlink'));
        if (r.status === 403) return note(I.t('hub.off'));
        if (r.status === 400 || r.status === 409) return rewardLoad();           // points changed, or a request is already open
        fail(r, rewardLoad);
      });
    }));
  }

  /* ------------------------------------------------------------------ wiring */
  function init(ctx) {
    if (wired) return;
    C = ctx; wired = true;
    modal = X4.$('#hub-sub'); panel = X4.$('.panel', modal); bodyEl = X4.$('#hs-body'); titleEl = X4.$('#hs-title');
    X4.$('#hs-close').addEventListener('click', function () { close(); });
    X4.$('.modal-backdrop', modal).addEventListener('click', function () { close(); });
    X4.$('#hm-link').addEventListener('click', function () { X4.native.haptic(); open('link'); });
    X4.$('#hm-inv').addEventListener('click', function () { X4.native.haptic(); open('invite'); });
    X4.$('#hm-rw').addEventListener('click', function () { X4.native.haptic(); open('reward'); });
    I.on('change', function () { if (isOpen) show(view); });
  }

  X4.hubAcct = { init: init, fill: fill, open: open, close: close, back: back, isOpen: function () { return isOpen; }, view: function () { return view; } };
})();
