/* X4 SKINS 18 MAX — i18n.js : six languages, auto-detected from the phone, switchable instantly */
(function () {
  'use strict';
  var X4 = (window.X4 = window.X4 || {});

  /* order requested: Arabic, English, Spanish, Vietnamese, Hindi, Brazilian Portuguese */
  var LANGS = [
    { code: 'ar', name: 'العربية', flag: '🇪🇬', dir: 'rtl' },
    { code: 'en', name: 'English', flag: '🇺🇸', dir: 'ltr' },
    { code: 'es', name: 'Español', flag: '🇪🇸', dir: 'ltr' },
    { code: 'vi', name: 'Tiếng Việt', flag: '🇻🇳', dir: 'ltr' },
    { code: 'hi', name: 'हिन्दी', flag: '🇮🇳', dir: 'ltr' },
    { code: 'pt', name: 'Português (BR)', flag: '🇧🇷', dir: 'ltr' }
  ];

  var S = {
    'net.title': {
      ar: 'لا يوجد اتصال بالإنترنت', en: 'No Internet Connection', es: 'Sin conexión a Internet',
      vi: 'Không có kết nối Internet', hi: 'इंटरनेट कनेक्शन नहीं है', pt: 'Sem conexão com a Internet'
    },
    'net.msg': {
      ar: 'تعذّر الوصول إلى الإنترنت. تأكد من اتصالك بشبكة Wi‑Fi أو بيانات الهاتف ثم أعد المحاولة. سيعود التطبيق للعمل تلقائيًا فور عودة الاتصال.',
      en: "We couldn't reach the internet. Check your Wi‑Fi or mobile data and try again. The app will resume automatically once you're back online.",
      es: 'No pudimos acceder a Internet. Revisa tu Wi‑Fi o tus datos móviles e inténtalo de nuevo. La aplicación continuará automáticamente cuando vuelva la conexión.',
      vi: 'Không thể truy cập Internet. Hãy kiểm tra Wi‑Fi hoặc dữ liệu di động rồi thử lại. Ứng dụng sẽ tự động tiếp tục khi có kết nối trở lại.',
      hi: 'इंटरनेट तक पहुँच नहीं हो सकी। अपना Wi‑Fi या मोबाइल डेटा जाँचें और फिर कोशिश करें। कनेक्शन वापस आते ही ऐप अपने आप चालू हो जाएगा।',
      pt: 'Não foi possível acessar a Internet. Verifique seu Wi‑Fi ou dados móveis e tente novamente. O app continuará automaticamente quando a conexão voltar.'
    },
    'net.retry': {
      ar: 'إعادة المحاولة', en: 'Retry', es: 'Reintentar', vi: 'Thử lại', hi: 'फिर से कोशिश करें', pt: 'Tentar novamente'
    },
    'net.checking': {
      ar: 'جارٍ الفحص…', en: 'Checking…', es: 'Comprobando…', vi: 'Đang kiểm tra…', hi: 'जाँच हो रही है…', pt: 'Verificando…'
    },
    'net.still': {
      ar: 'لا يزال الاتصال مقطوعًا', en: 'Still offline', es: 'Sigue sin conexión', vi: 'Vẫn chưa có kết nối', hi: 'अभी भी ऑफ़लाइन', pt: 'Ainda sem conexão'
    },
    'gate.title': {
      ar: 'أدخل كلمة المرور', en: 'Enter Password', es: 'Introduce la contraseña',
      vi: 'Nhập mật khẩu', hi: 'पासवर्ड दर्ज करें', pt: 'Digite a senha'
    },
    'gate.sub': {
      ar: 'الدخول متاح بكلمة المرور فقط', en: 'Access requires the password', es: 'El acceso requiere la contraseña',
      vi: 'Cần mật khẩu để truy cập', hi: 'प्रवेश के लिए पासवर्ड आवश्यक है', pt: 'O acesso requer a senha'
    },
    'gate.placeholder': {
      ar: 'كلمة المرور', en: 'Password', es: 'Contraseña', vi: 'Mật khẩu', hi: 'पासवर्ड', pt: 'Senha'
    },
    'gate.confirm': {
      ar: 'تأكيد', en: 'Confirm', es: 'Confirmar', vi: 'Xác nhận', hi: 'पुष्टि करें', pt: 'Confirmar'
    },
    'gate.wrong': {
      ar: 'كلمة المرور غير صحيحة', en: 'Incorrect password', es: 'Contraseña incorrecta',
      vi: 'Mật khẩu không đúng', hi: 'पासवर्ड गलत है', pt: 'Senha incorreta'
    },
    'gate.empty': {
      ar: 'اكتب كلمة المرور أولًا', en: 'Type the password first', es: 'Escribe la contraseña primero',
      vi: 'Hãy nhập mật khẩu trước', hi: 'पहले पासवर्ड लिखें', pt: 'Digite a senha primeiro'
    },
    'gate.unavailable': {
      ar: 'تعذّر تحميل بيانات الدخول، أعد المحاولة', en: "Couldn't load access data, try again",
      es: 'No se pudieron cargar los datos de acceso, inténtalo de nuevo',
      vi: 'Không tải được dữ liệu truy cập, hãy thử lại', hi: 'एक्सेस डेटा लोड नहीं हो सका, फिर कोशिश करें',
      pt: 'Não foi possível carregar os dados de acesso, tente novamente'
    },
    'gate.noLink': {
      ar: 'الرابط غير مضاف بعد', en: 'Link not set yet', es: 'Enlace aún no configurado',
      vi: 'Chưa có liên kết', hi: 'लिंक अभी जोड़ा नहीं गया', pt: 'Link ainda não definido'
    },
    'gate.show': {
      ar: 'إظهار كلمة المرور', en: 'Show password', es: 'Mostrar contraseña', vi: 'Hiện mật khẩu', hi: 'पासवर्ड दिखाएँ', pt: 'Mostrar senha'
    },
    'skip': {
      ar: 'تخطي', en: 'Skip', es: 'Omitir', vi: 'Bỏ qua', hi: 'छोड़ें', pt: 'Pular'
    },
    'back': {
      ar: 'رجوع', en: 'Back', es: 'Volver', vi: 'Quay lại', hi: 'वापस', pt: 'Voltar'
    },
    'upd.check': {
      ar: 'التحقق من التحديثات', en: 'Check for updates', es: 'Buscar actualizaciones',
      vi: 'Kiểm tra cập nhật', hi: 'अपडेट जाँचें', pt: 'Verificar atualizações'
    },
    'upd.checking': {
      ar: 'جارٍ التحقق…', en: 'Checking…', es: 'Comprobando…',
      vi: 'Đang kiểm tra…', hi: 'जाँच हो रही है…', pt: 'Verificando…'
    },
    'upd.latest': {
      ar: 'أنت على آخر إصدار', en: 'You\'re up to date', es: 'Ya tienes la última versión',
      vi: 'Bạn đang dùng bản mới nhất', hi: 'आपके पास नवीनतम संस्करण है', pt: 'Você está atualizado'
    },
    'upd.avail': {
      ar: 'تحديث جديد متوفر', en: 'New update available', es: 'Nueva actualización disponible',
      vi: 'Có bản cập nhật mới', hi: 'नया अपडेट उपलब्ध है', pt: 'Nova atualização disponível'
    },
    'upd.down': {
      ar: 'جارٍ التنزيل', en: 'Downloading', es: 'Descargando',
      vi: 'Đang tải', hi: 'डाउनलोड हो रहा है', pt: 'Baixando'
    },
    'upd.tapcancel': {
      ar: 'اضغط للإلغاء', en: 'Tap to cancel', es: 'Toca para cancelar',
      vi: 'Chạm để hủy', hi: 'रद्द करने के लिए दबाएँ', pt: 'Toque para cancelar'
    },
    'upd.ready': {
      ar: 'جاهز للتثبيت', en: 'Ready to install', es: 'Listo para instalar',
      vi: 'Sẵn sàng cài đặt', hi: 'इंस्टॉल के लिए तैयार', pt: 'Pronto para instalar'
    },
    'upd.fail': {
      ar: 'تعذّر التحديث', en: 'Update failed', es: 'No se pudo actualizar',
      vi: 'Cập nhật thất bại', hi: 'अपडेट विफल रहा', pt: 'Falha na atualização'
    },
    'upd.nocheck': {
      ar: 'تعذّر التحقق', en: 'Couldn\'t check', es: 'No se pudo comprobar',
      vi: 'Không thể kiểm tra', hi: 'जाँच नहीं हो सकी', pt: 'Não foi possível verificar'
    },
    'upd.retry': {
      ar: 'اضغط لإعادة المحاولة', en: 'Tap to retry', es: 'Toca para reintentar',
      vi: 'Chạm để thử lại', hi: 'फिर कोशिश करने के लिए दबाएँ', pt: 'Toque para tentar de novo'
    },
    'upd.install': {
      ar: 'تثبيت', en: 'Install', es: 'Instalar',
      vi: 'Cài đặt', hi: 'इंस्टॉल करें', pt: 'Instalar'
    },
    'upd.rtitle': {
      ar: 'تم تنزيل التحديث', en: 'Update downloaded', es: 'Actualización descargada',
      vi: 'Đã tải xong bản cập nhật', hi: 'अपडेट डाउनलोड हो गया', pt: 'Atualização baixada'
    },
    'upd.rmsg': {
      ar: 'تم تنزيل أحدث إصدار وهو في انتظار ضغطك على «تثبيت». سيُغلق التطبيق أثناء التحديث، افتحه مرة أخرى بعد انتهاء التثبيت.', en: 'The latest version has been downloaded and is waiting for you to tap Install. The app will close while it updates — open it again when the install finishes.', es: 'La última versión se ha descargado y espera a que pulses Instalar. La app se cerrará durante la actualización: ábrela de nuevo al terminar.',
      vi: 'Đã tải xong phiên bản mới nhất và đang chờ bạn bấm Cài đặt. Ứng dụng sẽ đóng trong lúc cập nhật, hãy mở lại sau khi cài xong.', hi: 'नवीनतम संस्करण डाउनलोड हो गया है और आपके इंस्टॉल दबाने का इंतज़ार कर रहा है। अपडेट के दौरान ऐप बंद हो जाएगा; इंस्टॉल पूरा होने पर उसे फिर खोलें।', pt: 'A versão mais recente foi baixada e aguarda você tocar em Instalar. O app será fechado durante a atualização; abra-o de novo quando terminar.'
    },
    'upd.perm': {
      ar: 'الأندرويد يحتاج إذنك لتثبيت التحديثات من هذا التطبيق. فعّل «السماح من هذا المصدر» في الشاشة التالية ثم ارجع هنا، وسيكتمل التثبيت.', en: 'Android needs your permission to install updates from this app. Turn on “Allow from this source” on the next screen, then come back — the install will continue.', es: 'Android necesita tu permiso para instalar actualizaciones desde esta app. Activa «Permitir desde esta fuente» en la siguiente pantalla y vuelve: la instalación continuará.',
      vi: 'Android cần bạn cho phép cài đặt bản cập nhật từ ứng dụng này. Hãy bật “Cho phép từ nguồn này” ở màn hình tiếp theo rồi quay lại, việc cài đặt sẽ tiếp tục.', hi: 'Android को इस ऐप से अपडेट इंस्टॉल करने के लिए आपकी अनुमति चाहिए। अगली स्क्रीन पर “इस स्रोत से अनुमति दें” चालू करें और वापस आएँ; इंस्टॉल आगे बढ़ेगा।', pt: 'O Android precisa da sua permissão para instalar atualizações deste app. Ative “Permitir desta fonte” na próxima tela e volte: a instalação continuará.'
    },
    'upd.e.net': {
      ar: 'تعذّر التنزيل. تأكد من الاتصال ثم أعد المحاولة.', en: 'Download failed. Check your connection and try again.', es: 'La descarga falló. Revisa tu conexión e inténtalo de nuevo.',
      vi: 'Tải xuống thất bại. Hãy kiểm tra kết nối và thử lại.', hi: 'डाउनलोड विफल रहा। कनेक्शन जाँचें और फिर कोशिश करें।', pt: 'Falha no download. Verifique a conexão e tente novamente.'
    },
    'upd.e.bad': {
      ar: 'الملف الذي تم تنزيله غير صالح، فتم إيقاف التحديث لحماية تطبيقك.', en: 'The downloaded file isn\'t valid, so the update was stopped to keep your app safe.', es: 'El archivo descargado no es válido; se detuvo la actualización para proteger tu app.',
      vi: 'Tệp đã tải không hợp lệ nên bản cập nhật đã bị dừng để bảo vệ ứng dụng của bạn.', hi: 'डाउनलोड की गई फ़ाइल मान्य नहीं है, इसलिए आपके ऐप की सुरक्षा के लिए अपडेट रोक दिया गया।', pt: 'O arquivo baixado não é válido; a atualização foi interrompida para proteger seu app.'
    },
    'upd.e.space': {
      ar: 'لا توجد مساحة تخزين كافية للتحديث.', en: 'Not enough storage space for the update.', es: 'No hay espacio suficiente para la actualización.',
      vi: 'Không đủ dung lượng để cập nhật.', hi: 'अपडेट के लिए पर्याप्त स्टोरेज नहीं है।', pt: 'Sem espaço de armazenamento suficiente para a atualização.'
    },
    'upd.e.app': {
      ar: 'التحديث الداخلي يعمل داخل التطبيق المثبّت فقط.', en: 'In-app updates only work inside the installed app.', es: 'Las actualizaciones internas solo funcionan en la app instalada.',
      vi: 'Cập nhật trong ứng dụng chỉ hoạt động trong ứng dụng đã cài.', hi: 'इन-ऐप अपडेट केवल इंस्टॉल किए गए ऐप में काम करते हैं।', pt: 'A atualização interna só funciona no app instalado.'
    },
    'upd.e.noapk': {
      ar: 'رابط ملف التحديث غير مضاف بعد.', en: 'The update file link is not set yet.', es: 'El enlace del archivo de actualización aún no está configurado.',
      vi: 'Chưa có liên kết tệp cập nhật.', hi: 'अपडेट फ़ाइल का लिंक अभी सेट नहीं है।', pt: 'O link do arquivo de atualização ainda não foi definido.'
    },
    'upd.e.old': {
      ar: 'ملف التحديث على السيرفر لم يجهز بعد. حاول مرة أخرى بعد دقائق.', en: 'The update file on the server isn\'t ready yet. Try again in a few minutes.', es: 'El archivo de actualización del servidor aún no está listo. Inténtalo de nuevo en unos minutos.',
      vi: 'Tệp cập nhật trên máy chủ chưa sẵn sàng. Hãy thử lại sau vài phút.', hi: 'सर्वर पर अपडेट फ़ाइल अभी तैयार नहीं है। कुछ मिनट बाद फिर कोशिश करें।', pt: 'O arquivo de atualização no servidor ainda não está pronto. Tente novamente em alguns minutos.'
    },
    'update.later': {
      ar: 'لاحقًا', en: 'Later', es: 'Más tarde', vi: 'Để sau', hi: 'बाद में', pt: 'Mais tarde'
    },
    'update.btn': {
      ar: 'تحديث', en: 'Update', es: 'Actualizar', vi: 'Cập nhật', hi: 'अपडेट करें', pt: 'Atualizar'
    },
    'update.title': {
      ar: 'تحديث جديد متاح', en: 'New update available', es: 'Nueva actualización disponible',
      vi: 'Có bản cập nhật mới', hi: 'नया अपडेट उपलब्ध है', pt: 'Nova atualização disponível'
    },
    'update.msg': {
      ar: 'يتوفر إصدار أحدث من التطبيق.', en: 'A newer version of the app is available.',
      es: 'Hay una versión más reciente de la aplicación.', vi: 'Đã có phiên bản mới hơn của ứng dụng.',
      hi: 'ऐप का नया संस्करण उपलब्ध है।', pt: 'Há uma versão mais recente do app.'
    },
    'start.title': {
      ar: 'اختر وجهتك', en: 'Choose a destination', es: 'Elige un destino',
      vi: 'Chọn điểm đến', hi: 'गंतव्य चुनें', pt: 'Escolha um destino'
    },
    'start.sub': {
      ar: 'اضغط على أي رابط لفتحه داخل التطبيق', en: 'Tap a link to open it inside the app',
      es: 'Toca un enlace para abrirlo dentro de la app', vi: 'Chạm vào liên kết để mở trong ứng dụng',
      hi: 'ऐप के अंदर खोलने के लिए लिंक पर टैप करें', pt: 'Toque em um link para abri-lo no app'
    },
    'start.fail': {
      ar: 'تعذّر فتح الرابط، تحقق من الاتصال وحاول مرة أخرى', en: "Couldn't open the link, check your connection and try again",
      es: 'No se pudo abrir el enlace, revisa tu conexión e inténtalo de nuevo', vi: 'Không mở được liên kết, hãy kiểm tra kết nối và thử lại',
      hi: 'लिंक नहीं खुल सका, कनेक्शन जाँचें और फिर कोशिश करें', pt: 'Não foi possível abrir o link, verifique a conexão e tente novamente'
    },
    'start.empty': {
      ar: 'لا توجد روابط مضافة حتى الآن', en: 'No links have been added yet', es: 'Aún no hay enlaces',
      vi: 'Chưa có liên kết nào', hi: 'अभी कोई लिंक नहीं जोड़ा गया', pt: 'Nenhum link adicionado ainda'
    },
    'close': {
      ar: 'إغلاق', en: 'Close', es: 'Cerrar', vi: 'Đóng', hi: 'बंद करें', pt: 'Fechar'
    },
    'fab.aria': {
      ar: 'فتح الروابط', en: 'Open links', es: 'Abrir enlaces', vi: 'Mở liên kết', hi: 'लिंक खोलें', pt: 'Abrir links'
    },
    'dl.title': {
      ar: 'جارٍ التنزيل', en: 'Downloading', es: 'Descargando', vi: 'Đang tải xuống', hi: 'डाउनलोड हो रहा है', pt: 'Baixando'
    },
    'dl.done': {
      ar: 'اكتمل التنزيل', en: 'Download complete', es: 'Descarga completa', vi: 'Tải xuống hoàn tất', hi: 'डाउनलोड पूरा हुआ', pt: 'Download concluído'
    },
    'dl.failed': {
      ar: 'فشل التنزيل', en: 'Download failed', es: 'La descarga falló', vi: 'Tải xuống thất bại', hi: 'डाउनलोड विफल रहा', pt: 'Falha no download'
    },
    'dl.canceled': {
      ar: 'تم إلغاء التنزيل', en: 'Download canceled', es: 'Descarga cancelada', vi: 'Đã hủy tải xuống', hi: 'डाउनलोड रद्द किया गया', pt: 'Download cancelado'
    },
    'dl.open': {
      ar: 'فتح الملف', en: 'Open file', es: 'Abrir archivo', vi: 'Mở tệp', hi: 'फ़ाइल खोलें', pt: 'Abrir arquivo'
    },
    'dl.cancel': {
      ar: 'إلغاء', en: 'Cancel', es: 'Cancelar', vi: 'Hủy', hi: 'रद्द करें', pt: 'Cancelar'
    },
    'dl.hide': {
      ar: 'إخفاء', en: 'Hide', es: 'Ocultar', vi: 'Ẩn', hi: 'छिपाएँ', pt: 'Ocultar'
    },
    'dl.saved': {
      ar: 'تم الحفظ في', en: 'Saved in', es: 'Guardado en', vi: 'Đã lưu trong', hi: 'यहाँ सहेजा गया', pt: 'Salvo em'
    },
    'dl.unknown': {
      ar: 'الحجم غير معروف', en: 'Unknown size', es: 'Tamaño desconocido', vi: 'Không rõ kích thước', hi: 'आकार अज्ञात', pt: 'Tamanho desconhecido'
    },
    'dl.noapp': {
      ar: 'لا يوجد تطبيق يمكنه فتح هذا الملف', en: 'No app can open this file', es: 'Ninguna app puede abrir este archivo',
      vi: 'Không có ứng dụng nào mở được tệp này', hi: 'इस फ़ाइल को खोलने वाला कोई ऐप नहीं है', pt: 'Nenhum app consegue abrir este arquivo'
    },
    'dl.unsupported': {
      ar: 'نوع التنزيل هذا غير مدعوم', en: 'This kind of download is not supported', es: 'Este tipo de descarga no es compatible',
      vi: 'Không hỗ trợ kiểu tải xuống này', hi: 'यह डाउनलोड प्रकार समर्थित नहीं है', pt: 'Este tipo de download não é suportado'
    },
    'dl.perm': {
      ar: 'يلزم إذن التخزين لحفظ الملفات', en: 'Storage permission is needed to save files', es: 'Se necesita permiso de almacenamiento para guardar archivos',
      vi: 'Cần quyền lưu trữ để lưu tệp', hi: 'फ़ाइलें सहेजने के लिए स्टोरेज अनुमति चाहिए', pt: 'É necessária permissão de armazenamento para salvar arquivos'
    },
    'leave.title': {
      ar: 'سنُخرجك من التطبيق', en: 'Leaving the app', es: 'Saliendo de la app', vi: 'Sắp thoát khỏi ứng dụng', hi: 'ऐप से बाहर जा रहे हैं', pt: 'Saindo do app'
    },
    'leave.msg': {
      ar: 'هذا الرابط خارج الموقع المفتوح، لذلك سيُفتح في المتصفح. سيبقى التطبيق يعمل في الخلفية فلن تفقد تقدّمك.',
      en: "This link leads outside the opened site, so it will open in your browser. The app keeps running in the background, so you won't lose your progress.",
      es: 'Este enlace está fuera del sitio abierto y se abrirá en tu navegador. La app seguirá ejecutándose en segundo plano, así que no perderás tu progreso.',
      vi: 'Liên kết này nằm ngoài trang đang mở nên sẽ được mở trong trình duyệt. Ứng dụng vẫn chạy nền nên bạn sẽ không mất tiến trình.',
      hi: 'यह लिंक खुली हुई साइट के बाहर है, इसलिए आपके ब्राउज़र में खुलेगा। ऐप बैकग्राउंड में चलता रहेगा, इसलिए आपकी प्रगति नहीं खोएगी।',
      pt: 'Este link está fora do site aberto e será aberto no navegador. O app continua em segundo plano, então você não perde seu progresso.'
    },
    'leave.ok': {
      ar: 'موافق', en: 'OK', es: 'Aceptar', vi: 'Đồng ý', hi: 'ठीक है', pt: 'OK'
    },
    'ex.empty': {
      ar: 'لا يوجد فيديو هنا بعد', en: 'No video here yet', es: 'Aún no hay video aquí',
      vi: 'Chưa có video ở đây', hi: 'यहाँ अभी कोई वीडियो नहीं है', pt: 'Ainda não há vídeo aqui'
    },
    'soon.title': {
      ar: 'هذا القسم قادم في التحديث التالي', en: 'This section arrives in the next update',
      es: 'Esta sección llegará en la próxima actualización', vi: 'Mục này sẽ có ở bản cập nhật tiếp theo',
      hi: 'यह सेक्शन अगले अपडेट में आएगा', pt: 'Esta seção chega na próxima atualização'
    }
  };

  var byCode = {};
  LANGS.forEach(function (l) { byCode[l.code] = l; });

  function detect() {
    var saved = X4.store.get('x4_lang');
    if (saved && byCode[saved]) return saved;
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || 'en'];
    for (var i = 0; i < list.length; i++) {
      var base = String(list[i]).toLowerCase().split('-')[0];
      if (byCode[base]) return base;
    }
    return 'en';
  }

  var I = (X4.i18n = new X4.Emitter());
  I.langs = LANGS;
  I.add = function (o) { for (var k in o) S[k] = o[k]; };       // other modules (hub.js) register their own texts
  I.lang = 'en';

  I.t = function (key) {
    var e = S[key];
    if (!e) return key;
    return e[I.lang] || e.en || key;
  };

  /* pick a value coming from a JSON file: string, or { ar:"", en:"", ... } */
  I.pick = function (v, fallbackKey) {
    if (v == null || v === '') return fallbackKey ? I.t(fallbackKey) : '';
    if (typeof v === 'string') return v;
    if (typeof v === 'object') {
      var r = v[I.lang] || v[I.lang === 'pt' ? 'pt-BR' : I.lang] || v.en;
      if (!r) { for (var k in v) { if (v[k]) { r = v[k]; break; } } }
      if (r) return String(r);
    }
    return fallbackKey ? I.t(fallbackKey) : '';
  };

  I.apply = function (root) {
    root = root || document;
    X4.$$('[data-i18n]', root).forEach(function (n) { n.textContent = I.t(n.getAttribute('data-i18n')); });
    X4.$$('[data-i18n-ph]', root).forEach(function (n) { n.setAttribute('placeholder', I.t(n.getAttribute('data-i18n-ph'))); });
    X4.$$('[data-i18n-aria]', root).forEach(function (n) { n.setAttribute('aria-label', I.t(n.getAttribute('data-i18n-aria'))); });
  };

  I.set = function (code, persist) {
    if (!byCode[code]) code = 'en';
    I.lang = code;
    var l = byCode[code];
    document.documentElement.lang = code === 'pt' ? 'pt-BR' : code;
    document.documentElement.dir = l.dir;
    if (persist) X4.store.set('x4_lang', code);
    I.apply(document);
    I.emit('change', code);
  };

  I.init = function () { I.set(detect(), false); };
})();
