/* Atelier Penh · espace client (18/12/2026).
   Après un rendez-vous concluant, le client reçoit un identifiant et un mot de passe.
   Il remplit ici, pas à pas et depuis son téléphone, tout ce qu'il faut pour son site :
   infos, logo, photos, menu ou tarifs, son histoire (même en message vocal), les accès.
   Tout est enregistré au fil de l'eau sur le service ap-espace-client (Cloudflare D1 + KV).
   Les photos sont réduites dans le téléphone avant l'envoi (2400 px), le reste part tel quel (25 Mo max). */
(function () {
  'use strict';
  var API = window.AP_ESPACE_API || (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)
    ? 'http://' + location.hostname + ':8787' : 'https://ap-espace-client.vincent-chevalier-mce.workers.dev');
  var KEY = 'ap-espace';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var app = $('#app');

  // ---------- langues ----------
  var L = 'fr';
  var T = {
    hello: ['Bonjour', 'Hello', '您好'],
    login_t: ['Votre espace client', 'Your client space', '您的客户空间'],
    login_p: ['Entrez l’identifiant et le mot de passe reçus après notre rendez-vous.', 'Enter the login and password you received after our meeting.', '请输入会面后收到的账号和密码。'],
    id: ['Identifiant', 'Login', '账号'], pass: ['Mot de passe', 'Password', '密码'],
    enter: ['Entrer', 'Sign in', '登录'], bad: ['Identifiant ou mot de passe incorrect.', 'Wrong login or password.', '账号或密码错误。'],
    lost: ['Perdu ? Écrivez à Vincent sur WhatsApp, il vous renvoie un accès.', 'Lost it? Message Vincent on WhatsApp for a new one.', '忘记了？请在 WhatsApp 联系 Vincent 重新获取。'],
    intro: ['Tout ce qu’il faut pour votre site, au même endroit. Remplissez à votre rythme : tout est enregistré tout seul. Rien n’est obligatoire, sauf l’essentiel.', 'Everything we need for your website, in one place. Go at your own pace: everything saves by itself. Only the essentials are required.', '网站所需的一切都在这里。按您的节奏填写，所有内容自动保存。只有基本信息是必填的。'],
    done_pct: ['rempli', 'done', '已完成'],
    saved: ['Enregistré', 'Saved', '已保存'], saving: ['Enregistrement…', 'Saving…', '保存中…'], offline: ['Pas de connexion, on réessaie…', 'No connection, retrying…', '无网络，正在重试…'],
    back: ['Retour', 'Back', '返回'], next: ['Étape suivante', 'Next step', '下一步'], home: ['Toutes les étapes', 'All steps', '全部步骤'],
    add_files: ['Ajouter', 'Add', '添加'], add_photos: ['Ajouter des photos', 'Add photos', '添加照片'],
    take: ['Choisir sur le téléphone', 'Pick from your phone', '从手机选择'],
    uploading: ['Envoi', 'Uploading', '上传中'], remove: ['Retirer', 'Remove', '删除'],
    too_big: ['Fichier trop lourd (25 Mo maximum) :', 'File too large (25 MB max):', '文件太大（最大 25 MB）：'],
    upload_fail: ['Envoi raté, réessayez :', 'Upload failed, try again:', '上传失败，请重试：'],
    rec: ['Enregistrer un message vocal', 'Record a voice message', '录制语音'], stop: ['Arrêter', 'Stop', '停止'],
    rec_hint: ['Plus simple que d’écrire : parlez 1 à 3 minutes, dans votre langue.', 'Easier than typing: talk for 1 to 3 minutes, in your language.', '比打字更简单：用您的语言说 1 到 3 分钟。'],
    no_mic: ['Micro indisponible. Vous pouvez aussi envoyer un vocal enregistré avec le téléphone :', 'Microphone unavailable. You can also upload a voice note recorded with your phone:', '麦克风不可用。您也可以上传手机录制的语音：'],
    send_t: ['Vérifier et envoyer', 'Check and send', '检查并发送'],
    send_p: ['Quand l’essentiel est là, envoyez : Vincent vérifie sous 24 heures et lance la création. Vous pourrez encore ajouter des choses après.', 'Once the essentials are in, send: Vincent checks within 24 hours and starts building. You can still add things afterwards.', '基本信息齐全后点击发送：Vincent 会在 24 小时内查看并开始制作。之后仍可补充内容。'],
    send: ['Envoyer mon dossier', 'Send my file', '发送资料'], resend: ['Renvoyer avec mes ajouts', 'Send again with my additions', '补充后重新发送'],
    need: ['À compléter avant d’envoyer :', 'To complete before sending:', '发送前请完成：'],
    sent_t: ['Dossier envoyé, merci !', 'File sent, thank you!', '资料已发送，谢谢！'],
    sent_p: ['Vincent vérifie tout sous 24 heures. S’il manque quelque chose, ce sera écrit ici, en haut de votre espace.', 'Vincent checks everything within 24 hours. If anything is missing, it will be written here, at the top of your space.', 'Vincent 会在 24 小时内查看。如有缺漏，会显示在您空间的顶部。'],
    valid_t: ['Dossier validé : la création est lancée', 'File approved: building has started', '资料已确认：开始制作'],
    valid_p: ['Tout est bon. Vincent vous écrit dès que la première version est prête.', 'All good. Vincent will message you as soon as the first version is ready.', '一切就绪。第一版完成后 Vincent 会联系您。'],
    missing_t: ['Vincent a besoin de ceci', 'Vincent needs this', 'Vincent 还需要'],
    logout: ['Se déconnecter', 'Sign out', '退出'],
    optional: ['facultatif', 'optional', '选填'], required: ['essentiel', 'essential', '必填'],
    files_n: ['fichier(s)', 'file(s)', '个文件'],
    never_pw: ['Ne mettez jamais de mot de passe ici. Pour Facebook et Google, on vous ajoute comme gestionnaire, sans mot de passe.', 'Never put a password here. For Facebook and Google, we get added as a manager, no password needed.', '请勿在此填写任何密码。Facebook 和 Google 只需将我们添加为管理员，无需密码。'],
    yes: ['Oui', 'Yes', '是'], no: ['Non', 'No', '否'], dunno: ['Je ne sais pas', 'Not sure', '不确定'],
    locked: ['Dossier validé : pour changer quelque chose, écrivez à Vincent.', 'File approved: to change anything, message Vincent.', '资料已确认：如需修改请联系 Vincent。'],
  };
  var t = function (k) { var v = T[k]; return v ? v[{ fr: 0, en: 1, zh: 2 }[L] || 0] : k; };
  var tr = function (a) { return Array.isArray(a) ? a[{ fr: 0, en: 1, zh: 2 }[L] || 0] : a; };

  // ---------- les étapes ----------
  // f: champ. type text|area|url|tel|email|chips|choice|files|voice|check. key = clé enregistrée.
  var OFFER = {
    resto: { t: ['Votre menu', 'Your menu', '您的菜单'], h: ['Photos ou PDF du menu, même froissé : on le retape.', 'Photos or PDF of the menu, even crumpled: we retype it.', '菜单照片或 PDF 即可，我们会重新排版。'],
      list: ['Vos 5 plats stars, avec leur prix', 'Your 5 star dishes, with prices', '5 道招牌菜及价格'] },
    spa: { t: ['Vos soins et tarifs', 'Your treatments and prices', '您的服务和价格'], h: ['Photo de la carte des soins ou liste tapée.', 'Photo of the treatment menu, or a typed list.', '服务价目表照片或文字清单。'],
      list: ['Vos soins, durée et prix', 'Your treatments, length and price', '服务项目、时长和价格'] },
    ecole: { t: ['Vos cours et horaires', 'Your classes and schedule', '您的课程和时间表'], h: ['Emploi du temps, brochure, tarifs : photo ou PDF.', 'Timetable, brochure, fees: photo or PDF.', '课程表、宣传册、学费：照片或 PDF。'],
      list: ['Vos cours : niveau, âge, horaires, prix', 'Your classes: level, age, times, fees', '课程：级别、年龄、时间、学费'] },
    clinique: { t: ['Vos soins et médecins', 'Your services and doctors', '您的诊疗和医生'], h: ['Liste des consultations, spécialités, tarifs.', 'List of consultations, specialties, fees.', '门诊项目、专科和收费。'],
      list: ['Vos consultations et spécialités', 'Your consultations and specialties', '门诊项目和专科'] },
    hotel: { t: ['Vos chambres et tarifs', 'Your rooms and rates', '您的客房和价格'], h: ['Types de chambres, prix, services inclus.', 'Room types, rates, what is included.', '房型、价格和包含的服务。'],
      list: ['Vos chambres : type, capacité, prix', 'Your rooms: type, capacity, rate', '房型、可住人数、价格'] },
    boutique: { t: ['Vos produits et prix', 'Your products and prices', '您的产品和价格'], h: ['Catalogue, liste de prix, photos produits.', 'Catalogue, price list, product photos.', '产品目录、价目表、产品照片。'],
      list: ['Vos 10 produits phares, avec prix', 'Your 10 best products, with prices', '10 款主打产品及价格'] },
    autre: { t: ['Votre offre et vos prix', 'Your offer and prices', '您的服务和价格'], h: ['Brochure, liste de prix, ce que vous vendez.', 'Brochure, price list, what you sell.', '宣传册、价目表、您提供的服务。'],
      list: ['Ce que vous vendez, avec les prix', 'What you sell, with prices', '您提供的服务及价格'] },
  };
  function steps(c) {
    var o = OFFER[c.biz_type] || OFFER.autre;
    return [
      { id: 'commerce', icon: '🏠', t: ['Votre commerce', 'Your business', '您的店铺'], h: ['Les infos que vos clients cherchent.', 'The details your customers look for.', '顾客最想知道的信息。'],
        need: ['nom_commerce', 'telephone', 'adresse'],
        f: [
          { key: 'nom_commerce', type: 'text', req: 1, l: ['Nom du commerce', 'Business name', '店名'] },
          { key: 'activite', type: 'text', l: ['Votre activité en une phrase', 'What you do, in one sentence', '一句话介绍您的业务'], ph: ['Ex. Spa thaï et massages pour expatriés à BKK1', 'E.g. Thai spa and massages for expats in BKK1', '例：BKK1 面向外籍人士的泰式水疗按摩'] },
          { key: 'adresse', type: 'area', req: 1, rows: 2, l: ['Adresse', 'Address', '地址'] },
          { key: 'lien_maps', type: 'url', l: ['Lien Google Maps', 'Google Maps link', 'Google 地图链接'], ph: ['Copiez le lien « Partager » de Maps', 'Paste the Maps "Share" link', '粘贴地图的“分享”链接'] },
          { key: 'horaires', type: 'area', rows: 3, l: ['Horaires d’ouverture', 'Opening hours', '营业时间'], ph: ['Lun-Ven 9h-20h, Sam 9h-18h', 'Mon-Fri 9am-8pm, Sat 9am-6pm', '周一至周五 9:00-20:00'] },
          { key: 'telephone', type: 'tel', req: 1, l: ['Téléphone / WhatsApp des clients', 'Phone / WhatsApp for customers', '顾客联系电话 / WhatsApp'] },
          { key: 'telegram', type: 'text', l: ['Telegram', 'Telegram', 'Telegram'] },
          { key: 'email', type: 'email', l: ['E-mail', 'Email', '电子邮箱'] },
          { key: 'facebook', type: 'url', l: ['Page Facebook', 'Facebook page', 'Facebook 主页'] },
          { key: 'instagram', type: 'text', l: ['Instagram', 'Instagram', 'Instagram'] },
          { key: 'tiktok', type: 'text', l: ['TikTok', 'TikTok', 'TikTok'] },
          { key: 'autres_liens', type: 'area', rows: 2, l: ['Autres liens (WeChat, Grab, site actuel…)', 'Other links (WeChat, Grab, current site…)', '其他链接（微信、Grab、现有网站…）'] },
          { key: 'langues_site', type: 'chips', l: ['Langues du site', 'Website languages', '网站语言'], opts: [['Anglais', 'English', '英语'], ['Khmer', 'Khmer', '高棉语'], ['Chinois', 'Chinese', '中文'], ['Français', 'French', '法语'], ['Coréen', 'Korean', '韩语']] },
        ] },
      { id: 'logo', icon: '🎨', t: ['Logo et style', 'Logo and style', '标志和风格'], h: ['Votre logo dans la meilleure qualité possible.', 'Your logo in the best quality you have.', '请提供最清晰的标志文件。'],
        need: ['@logo|pas_de_logo'],
        f: [
          { key: 'logo', type: 'files', sec: 'logo', accept: 'image/*,.pdf,.ai,.eps,.svg', l: ['Votre logo', 'Your logo', '您的标志'], hint: ['PNG, PDF, AI ou SVG de votre imprimeur si vous l’avez. Sinon une photo nette de l’enseigne.', 'PNG, PDF, AI or SVG from your printer if you have it. Otherwise a sharp photo of your sign.', '如有印刷厂提供的 PNG、PDF、AI 或 SVG 最好；没有的话，拍一张清晰的招牌照片。'], raw: 1 },
          { key: 'pas_de_logo', type: 'check', l: ['Je n’ai pas de logo (on en parle)', 'I don’t have a logo (let’s talk)', '我没有标志（再沟通）'] },
          { key: 'couleurs', type: 'text', l: ['Vos couleurs', 'Your colours', '您的品牌颜色'], ph: ['Ex. vert foncé et or', 'E.g. dark green and gold', '例：深绿和金色'] },
          { key: 'style', type: 'chips', l: ['L’ambiance voulue', 'The feel you want', '想要的风格'], opts: [['Chaleureux', 'Warm', '温馨'], ['Luxe', 'Luxury', '高端'], ['Moderne', 'Modern', '现代'], ['Nature', 'Natural', '自然'], ['Coloré', 'Colourful', '多彩'], ['Sobre', 'Minimal', '简约'], ['Familial', 'Family', '亲切'], ['Traditionnel', 'Traditional', '传统']] },
          { key: 'sites_aimes', type: 'area', rows: 2, l: ['Des sites ou pages que vous aimez', 'Sites or pages you like', '您喜欢的网站或页面'] },
        ] },
      { id: 'photos', icon: '📸', t: ['Vos photos', 'Your photos', '您的照片'], h: ['Devanture, intérieur, équipe, produits, clients heureux. 10 à 30 photos, c’est parfait.', 'Front, inside, team, products, happy customers. 10 to 30 photos is perfect.', '门面、店内、团队、产品、开心的顾客。10 到 30 张最好。'],
        need: ['@photos|seance_photo'],
        f: [
          { key: 'photos', type: 'files', sec: 'photos', accept: 'image/*,video/*', multi: 1, l: ['Photos et vidéos', 'Photos and videos', '照片和视频'], hint: ['Choisissez-en plusieurs d’un coup. Elles sont allégées dans le téléphone avant l’envoi.', 'Select several at once. They are made lighter on your phone before upload.', '可一次选择多张，上传前会在手机上自动压缩。'] },
          { key: 'seance_photo', type: 'check', l: ['Je préfère une séance photo avec Atelier Penh', 'I’d rather have a photo session with Atelier Penh', '我希望由 Atelier Penh 拍摄'] },
          { key: 'photos_note', type: 'area', rows: 2, l: ['Une photo à mettre en avant ? Une à éviter ?', 'A photo to feature? One to avoid?', '想重点展示或避免的照片？'] },
        ] },
      { id: 'offre', icon: '📋', t: o.t, h: o.h,
        need: ['@offre|offre_liste'],
        f: [
          { key: 'offre', type: 'files', sec: 'offre', accept: 'image/*,.pdf,.doc,.docx,.xls,.xlsx', multi: 1, l: o.t, raw: 1 },
          { key: 'offre_liste', type: 'area', rows: 6, l: o.list },
          { key: 'prix_affiches', type: 'choice', l: ['Afficher les prix sur le site ?', 'Show prices on the website?', '网站上显示价格吗？'], opts: [['Oui', 'Yes', '是'], ['Non', 'No', '否'], ['À partir de…', 'From… prices', '显示“起价”']] },
          { key: 'promo', type: 'text', l: ['Une offre de lancement ?', 'A launch offer?', '开业优惠？'], ph: ['Ex. -20 % la première visite', 'E.g. 20% off the first visit', '例：首次到店八折'] },
        ] },
      { id: 'histoire', icon: '💬', t: ['Votre histoire', 'Your story', '您的故事'], h: ['Ce qui vous rend différent. Écrivez, ou parlez : un vocal suffit.', 'What makes you different. Type it, or just talk: a voice message is enough.', '您的独特之处。可以打字，也可以直接录语音。'],
        need: ['histoire|@vocal'],
        f: [
          { key: 'vocal', type: 'voice', sec: 'vocal', l: ['Message vocal', 'Voice message', '语音留言'] },
          { key: 'histoire', type: 'area', rows: 4, l: ['Comment tout a commencé', 'How it all started', '创业故事'] },
          { key: 'difference', type: 'area', rows: 3, l: ['Pourquoi vos clients vous choisissent', 'Why customers choose you', '顾客为什么选择您'] },
          { key: 'clients_cibles', type: 'text', l: ['Vos clients idéaux', 'Your ideal customers', '您的理想顾客'], ph: ['Ex. familles khmères, expatriés, touristes chinois', 'E.g. Khmer families, expats, Chinese tourists', '例：柬埔寨家庭、外籍人士、中国游客'] },
          { key: 'avis', type: 'area', rows: 3, l: ['Un ou deux avis de clients que vous aimez', 'One or two customer reviews you love', '一两条您喜欢的顾客评价'] },
          { key: 'equipe', type: 'area', rows: 2, l: ['Votre équipe (prénoms, rôles)', 'Your team (names, roles)', '您的团队（姓名、职务）'] },
        ] },
      { id: 'acces', icon: '🔑', t: ['Les accès', 'Access', '账号权限'], h: ['Pour brancher Google, Facebook et votre adresse web. Jamais de mot de passe ici.', 'To connect Google, Facebook and your web address. Never a password here.', '用于连接 Google、Facebook 和域名。请勿填写密码。'],
        need: ['fiche_google', 'nom_domaine'],
        f: [
          { key: 'note_pw', type: 'note', l: T.never_pw },
          { key: 'fiche_google', type: 'choice', req: 1, l: ['Avez-vous une fiche Google Maps (Google Business) ?', 'Do you have a Google Maps listing (Google Business)?', '您有 Google 地图商家资料吗？'], opts: [T.yes, T.no, T.dunno] },
          { key: 'email_google', type: 'email', l: ['E-mail du compte Google qui la gère', 'Email of the Google account that manages it', '管理该资料的 Google 账号邮箱'] },
          { key: 'facebook_admin', type: 'choice', l: ['Pouvez-vous ajouter Atelier Penh comme admin de votre page Facebook ?', 'Can you add Atelier Penh as an admin of your Facebook page?', '能否将 Atelier Penh 添加为 Facebook 主页管理员？'], opts: [['Oui, c’est fait', 'Yes, done', '已添加'], ['Oui, montrez-moi comment', 'Yes, show me how', '可以，请教我'], ['Pas de page', 'No page', '没有主页']] },
          { key: 'nom_domaine', type: 'choice', req: 1, l: ['Votre adresse web (.com)', 'Your web address (.com)', '您的网址（.com）'], opts: [['J’en ai une', 'I have one', '已有'], ['Choisissez-la pour moi', 'Choose it for me', '请帮我选'], ['J’ai une idée', 'I have an idea', '我有想法']] },
          { key: 'domaine', type: 'text', l: ['Laquelle ?', 'Which one?', '哪个？'], ph: ['monspa.com', 'myspa.com', 'myspa.com'] },
          { key: 'reservations', type: 'chips', l: ['Comment les clients réservent ou commandent aujourd’hui', 'How customers book or order today', '顾客目前如何预约或下单'], opts: [['Téléphone', 'Phone', '电话'], ['WhatsApp', 'WhatsApp', 'WhatsApp'], ['Telegram', 'Telegram', 'Telegram'], ['Messenger', 'Messenger', 'Messenger'], ['WeChat', 'WeChat', '微信'], ['Sur place', 'Walk-in', '到店'], ['Grab / Foodpanda', 'Grab / Foodpanda', 'Grab / Foodpanda']] },
          { key: 'paiement', type: 'chips', l: ['Paiements acceptés', 'Payments accepted', '支持的付款方式'], opts: [['ABA / KHQR', 'ABA / KHQR', 'ABA / KHQR'], ['Espèces', 'Cash', '现金'], ['Carte', 'Card', '银行卡'], ['Wing', 'Wing', 'Wing'], ['WeChat Pay / Alipay', 'WeChat Pay / Alipay', '微信 / 支付宝']] },
          { key: 'autres_docs', type: 'files', sec: 'autres', multi: 1, accept: '*/*', raw: 1, l: ['Autres documents utiles', 'Other useful documents', '其他有用文件'] },
          { key: 'remarques', type: 'area', rows: 3, l: ['Autre chose à nous dire ?', 'Anything else to tell us?', '还有其他想告诉我们的吗？'] },
        ] },
    ];
  }

  // ---------- état ----------
  var S = { token: null, c: null, files: [], data: {}, step: null, saveTimer: null, saveState: 'saved' };
  function filesOf(sec) { return S.files.filter(function (f) { return f.section === sec; }); }
  function has(cond) { // 'a|@b' : champ a rempli OU fichier dans la section b
    return cond.split('|').some(function (k) {
      if (k[0] === '@') return filesOf(k.slice(1)).length > 0;
      var v = S.data[k]; return Array.isArray(v) ? v.length > 0 : v != null && String(v).trim() !== '' && v !== false;
    });
  }
  function stepDone(st) { return st.need.every(has); }
  function progress() {
    var st = steps(S.c), n = 0, d = 0;
    st.forEach(function (s) { s.need.forEach(function (k) { n++; if (has(k)) d++; }); });
    var extra = 0, ex = 0;
    st.forEach(function (s) { s.f.forEach(function (f) { if (f.type === 'note' || f.type === 'check') return; ex++; if (has(f.type === 'files' || f.type === 'voice' ? '@' + f.sec : f.key)) extra++; }); });
    return Math.round(70 * d / n + 30 * extra / ex);
  }

  // ---------- réseau ----------
  function api(method, path, body, headers) {
    var h = Object.assign({}, headers || {});
    if (S.token) h.Authorization = 'Bearer ' + S.token;
    if (body && !(body instanceof Blob) && !(body instanceof ArrayBuffer)) { h['Content-Type'] = 'application/json'; body = JSON.stringify(body); }
    return fetch(API + path, { method: method, headers: h, body: body }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var e = new Error(j.error || r.status); e.status = r.status; throw e; } return j; });
    });
  }
  function upload(file, sec, onProg) {
    return new Promise(function (res, rej) {
      var x = new XMLHttpRequest();
      x.open('POST', API + '/api/file');
      x.setRequestHeader('Authorization', 'Bearer ' + S.token);
      x.setRequestHeader('X-Section', sec);
      x.setRequestHeader('X-File-Name', encodeURIComponent(file.name || 'fichier'));
      x.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
      x.upload.onprogress = function (e) { if (e.lengthComputable) onProg(e.loaded / e.total); };
      x.onload = function () { try { var j = JSON.parse(x.responseText); x.status < 300 ? res(j) : rej(new Error(j.error)); } catch (e) { rej(e); } };
      x.onerror = function () { rej(new Error('network')); };
      x.send(file);
    });
  }
  // réduit les photos lourdes à 2400 px dans le téléphone
  function shrink(file) {
    if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type) || file.size < 1.5e6 || /png$/i.test(file.type) && file.size < 4e6) return Promise.resolve(file);
    return new Promise(function (res) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var k = Math.min(1, 2400 / Math.max(img.naturalWidth, img.naturalHeight));
        var cv = document.createElement('canvas'); cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
        cv.toBlob(function (b) {
          if (!b || b.size >= file.size) return res(file);
          res(new File([b], (file.name || 'photo').replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }));
        }, 'image/jpeg', 0.86);
      };
      img.onerror = function () { URL.revokeObjectURL(url); res(file); };
      img.src = url;
    });
  }
  function save(now) {
    clearTimeout(S.saveTimer);
    setSave('saving');
    S.saveTimer = setTimeout(function go() {
      api('PUT', '/api/me', { data: S.data, progress: progress() }).then(function () { setSave('saved'); })
        .catch(function (e) { if (e.status === 401) return logout(); setSave('offline'); S.saveTimer = setTimeout(go, 4000); });
    }, now ? 0 : 700);
  }
  function setSave(s) { S.saveState = s; var el = $('#save'); if (el) { el.textContent = (s === 'saved' ? '✓ ' : '') + t(s); el.className = 'save ' + s; } }

  // ---------- rendu ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }[c]; }); }
  function langBar() {
    return '<div class="langs">' + ['fr', 'en', 'zh'].map(function (l) {
      return '<button type="button" data-lang="' + l + '" class="' + (l === L ? 'on' : '') + '">' + { fr: 'FR', en: 'EN', zh: '中文' }[l] + '</button>';
    }).join('') + '</div>';
  }
  function setLang(l) { L = l; document.documentElement.lang = l === 'zh' ? 'zh-Hans' : l; try { localStorage.setItem(KEY + '-lang', l); } catch (e) {} }

  function viewLogin(errMsg, id) {
    app.innerHTML = '<div class="card login">' + langBar() +
      '<p class="kicker">Atelier Penh</p><h1>' + t('login_t') + '</h1><p class="lede">' + t('login_p') + '</p>' +
      '<form id="lf" autocomplete="on"><label>' + t('id') + '<input id="lid" name="username" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" required value="' + esc(id || '') + '"></label>' +
      '<label>' + t('pass') + '<input id="lpw" name="password" type="password" autocomplete="current-password" autocapitalize="none" required></label>' +
      (errMsg ? '<p class="err" role="alert">' + errMsg + '</p>' : '') +
      '<button class="btn solid big" type="submit">' + t('enter') + '</button></form><p class="small">' + t('lost') + '</p></div>';
    $('#lf').onsubmit = function (e) {
      e.preventDefault();
      var b = $('#lf button'); b.disabled = true;
      api('POST', '/api/login', { id: $('#lid').value, password: $('#lpw').value }).then(function (j) {
        S.token = j.token; try { localStorage.setItem(KEY, j.token); } catch (e) {}
        loaded(j, true);
      }).catch(function (e) { viewLogin(e.status === 401 ? t('bad') : t('offline'), $('#lid').value); });
    };
  }
  function loaded(j, fromLogin) {
    S.c = j.client; S.files = j.files || []; S.data = j.client.data || {};
    if (fromLogin || !localStorage.getItem(KEY + '-lang')) setLang(j.client.lang || L);
    var h = (location.hash || '').slice(1);
    S.step = steps(S.c).some(function (s) { return s.id === h; }) || h === 'envoi' ? h : null;
    render();
  }
  function render() { S.step ? (S.step === 'envoi' ? viewSend() : viewStep(S.step)) : viewHome(); window.scrollTo(0, 0); }
  function go(step) { S.step = step; history.pushState(null, '', step ? '#' + step : location.pathname); render(); }
  window.addEventListener('popstate', function () { if (!S.c) return; var h = location.hash.slice(1); S.step = h || null; render(); });

  function statusBanner() {
    var c = S.c;
    if (c.status === 'valide') return '<div class="banner ok"><b>' + t('valid_t') + '</b><p>' + t('valid_p') + '</p></div>';
    var s = '';
    if (c.missing) s += '<div class="banner warn"><b>' + t('missing_t') + '</b><p>' + esc(c.missing).replace(/\n/g, '<br>') + '</p></div>';
    else if (c.status === 'envoye') s += '<div class="banner ok"><b>' + t('sent_t') + '</b><p>' + t('sent_p') + '</p></div>';
    return s;
  }
  function viewHome() {
    var st = steps(S.c), p = progress();
    var html = '<div class="top">' + langBar() + '<span id="save" class="save saved">✓ ' + t('saved') + '</span></div>' +
      '<header class="hello"><p class="kicker">Atelier Penh · ' + esc(S.c.name) + '</p><h1>' + t('hello') + (S.c.contact ? ' ' + esc(S.c.contact) : '') + ' 👋</h1>' +
      '<p class="lede">' + t('intro') + '</p>' +
      '<div class="bar" role="progressbar" aria-valuenow="' + p + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + p + '%"></i></div><p class="pct"><b>' + p + ' %</b> ' + t('done_pct') + '</p></header>' +
      statusBanner() + '<ol class="steps">';
    st.forEach(function (s, i) {
      var ok = stepDone(s);
      var nf = s.f.filter(function (f) { return f.sec; }).reduce(function (a, f) { return a + filesOf(f.sec).length; }, 0);
      html += '<li><a href="#' + s.id + '" data-go="' + s.id + '" class="step' + (ok ? ' ok' : '') + '"><span class="ic" aria-hidden="true">' + (ok ? '✓' : s.icon) + '</span>' +
        '<span class="tx"><small>' + (i + 1) + ' / ' + st.length + '</small><b>' + tr(s.t) + '</b><em>' + tr(s.h) + '</em>' +
        (nf ? '<span class="nf">' + nf + ' ' + t('files_n') + '</span>' : '') + '</span><span class="ar" aria-hidden="true">›</span></a></li>';
    });
    html += '<li><a href="#envoi" data-go="envoi" class="step send"><span class="ic" aria-hidden="true">🚀</span><span class="tx"><b>' + t('send_t') + '</b><em>' + t('send_p') + '</em></span><span class="ar" aria-hidden="true">›</span></a></li></ol>' +
      '<p class="foot"><button type="button" class="link" id="lo">' + t('logout') + '</button></p>';
    app.innerHTML = html;
    $('#lo').onclick = logout;
  }

  function fieldHtml(f) {
    var v = S.data[f.key], lab = '<span class="lab">' + tr(f.l) + (f.req ? ' <i class="req">' + t('required') + '</i>' : '') + '</span>';
    var ro = S.c.status === 'valide' ? ' disabled' : '';
    switch (f.type) {
      case 'note': return '<p class="note">🔒 ' + tr(f.l) + '</p>';
      case 'text': case 'url': case 'tel': case 'email':
        return '<label class="fld">' + lab + '<input data-k="' + f.key + '" type="' + (f.type === 'text' ? 'text' : f.type) + '"' + (f.type === 'tel' ? ' inputmode="tel"' : '') +
          ' value="' + esc(v || '') + '" placeholder="' + esc(f.ph ? tr(f.ph) : '') + '" maxlength="400"' + ro + '></label>';
      case 'area':
        return '<label class="fld">' + lab + '<textarea data-k="' + f.key + '" rows="' + (f.rows || 3) + '" placeholder="' + esc(f.ph ? tr(f.ph) : '') + '" maxlength="6000"' + ro + '>' + esc(v || '') + '</textarea></label>';
      case 'check':
        return '<label class="chk"><input type="checkbox" data-k="' + f.key + '"' + (v ? ' checked' : '') + ro + '><span>' + tr(f.l) + '</span></label>';
      case 'chips': case 'choice':
        var cur = f.type === 'chips' ? (Array.isArray(v) ? v : []) : v;
        return '<fieldset class="fld"><legend>' + lab + '</legend><div class="chips">' + f.opts.map(function (o) {
          var val = o[1], on = f.type === 'chips' ? cur.indexOf(val) >= 0 : cur === val;
          return '<button type="button" class="chip' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-' + f.type + '="' + f.key + '" data-v="' + esc(val) + '"' + ro + '>' + esc(tr(o)) + '</button>';
        }).join('') + '</div></fieldset>';
      case 'files': case 'voice':
        var list = filesOf(f.sec).map(fileChip).join('');
        var inp = '<input type="file" id="in-' + f.sec + '" data-sec="' + f.sec + '" data-raw="' + (f.raw ? 1 : 0) + '" accept="' + (f.type === 'voice' ? 'audio/*' : f.accept) + '"' + (f.multi || f.type === 'voice' ? ' multiple' : '') + ' hidden' + ro + '>';
        var top = f.type === 'voice'
          ? '<p class="hint">' + t('rec_hint') + '</p><div class="rec"><button type="button" class="btn solid" id="rec" data-sec="' + f.sec + '"' + ro + '>🎙️ ' + t('rec') + '</button><span id="rect"></span></div>' +
            '<p class="hint small" id="nomic" hidden>' + t('no_mic') + '</p><label class="btn" for="in-' + f.sec + '">' + t('add_files') + '</label>'
          : (f.hint ? '<p class="hint">' + tr(f.hint) + '</p>' : '') + '<label class="drop" for="in-' + f.sec + '" data-drop="' + f.sec + '"><b>＋ ' + (f.sec === 'photos' ? t('add_photos') : t('add_files')) + '</b><span>' + t('take') + '</span></label>';
        return '<div class="fld"><span class="lab">' + tr(f.l) + '</span>' + top + inp + '<div class="up" id="up-' + f.sec + '"></div><ul class="files" id="fl-' + f.sec + '">' + list + '</ul></div>';
    }
    return '';
  }
  function fileChip(f) {
    var img = /^image\//.test(f.type), aud = /^audio\//.test(f.type);
    return '<li data-fid="' + f.id + '">' + (img ? '<img alt="" data-thumb="' + f.id + '">' : '<span class="fi">' + (aud ? '🎙️' : /pdf/.test(f.type) ? '📄' : /^video/.test(f.type) ? '🎬' : '📎') + '</span>') +
      '<span class="fn">' + esc(f.name) + '<small>' + (f.size > 1e6 ? (f.size / 1e6).toFixed(1) + ' Mo' : Math.max(1, Math.round(f.size / 1e3)) + ' Ko') + '</small>' +
      (aud ? '<audio controls preload="none" data-audio="' + f.id + '"></audio>' : '') + '</span>' +
      (S.c.status === 'valide' ? '' : '<button type="button" class="x" data-del="' + f.id + '" aria-label="' + t('remove') + '">×</button>') + '</li>';
  }
  var blobCache = {};
  function loadThumbs(root) {
    root.querySelectorAll('img[data-thumb]').forEach(function (im) {
      var id = im.getAttribute('data-thumb');
      (blobCache[id] ? Promise.resolve(blobCache[id]) : fetch(API + '/api/file/' + id, { headers: { Authorization: 'Bearer ' + S.token } })
        .then(function (r) { return r.ok ? r.blob() : null; }).then(function (b) { return b && (blobCache[id] = URL.createObjectURL(b)); }))
        .then(function (u) { if (u) im.src = u; }).catch(function () {});
    });
    root.querySelectorAll('audio[data-audio]').forEach(function (au) {
      var id = au.getAttribute('data-audio');
      au.addEventListener('play', function once() {
        if (au.src) return; au.removeEventListener('play', once);
        fetch(API + '/api/file/' + id, { headers: { Authorization: 'Bearer ' + S.token } }).then(function (r) { return r.blob(); })
          .then(function (b) { au.src = URL.createObjectURL(b); au.play(); });
      });
    });
  }

  function viewStep(id) {
    var st = steps(S.c), i = st.findIndex(function (s) { return s.id === id; }), s = st[i];
    if (!s) return go(null);
    var nxt = st[i + 1] ? st[i + 1].id : 'envoi';
    app.innerHTML = '<div class="top"><button type="button" class="link" data-go="">‹ ' + t('home') + '</button><span id="save" class="save ' + S.saveState + '">' + (S.saveState === 'saved' ? '✓ ' : '') + t(S.saveState) + '</span></div>' +
      '<header class="hello"><p class="kicker">' + (i + 1) + ' / ' + st.length + '</p><h1>' + s.icon + ' ' + tr(s.t) + '</h1><p class="lede">' + tr(s.h) + '</p></header>' +
      (S.c.status === 'valide' ? '<p class="banner ok">' + t('locked') + '</p>' : '') +
      '<form class="form">' + s.f.map(fieldHtml).join('') + '</form>' +
      '<div class="nav"><button type="button" class="btn" data-go="">' + t('back') + '</button><button type="button" class="btn solid" data-go="' + nxt + '">' + t('next') + ' ›</button></div>';
    loadThumbs(app);
    if (!(window.MediaRecorder && navigator.mediaDevices)) { var r = $('#rec'); if (r) { r.hidden = true; $('#nomic').hidden = false; } }
  }

  function viewSend() {
    var st = steps(S.c), miss = st.filter(function (s) { return !stepDone(s); }), p = progress();
    var sent = S.c.status === 'envoye' || S.c.status === 'a_completer';
    app.innerHTML = '<div class="top"><button type="button" class="link" data-go="">‹ ' + t('home') + '</button><span id="save" class="save saved">✓ ' + t('saved') + '</span></div>' +
      '<header class="hello"><h1>🚀 ' + t('send_t') + '</h1><p class="lede">' + t('send_p') + '</p>' +
      '<div class="bar"><i style="width:' + p + '%"></i></div><p class="pct"><b>' + p + ' %</b> ' + t('done_pct') + '</p></header>' + statusBanner() +
      (miss.length ? '<div class="banner warn"><b>' + t('need') + '</b><ul>' + miss.map(function (s) { return '<li><a href="#' + s.id + '" data-go="' + s.id + '">' + s.icon + ' ' + tr(s.t) + '</a></li>'; }).join('') + '</ul></div>' : '') +
      (S.c.status === 'valide' ? '' : '<button type="button" class="btn solid big" id="send"' + (miss.length ? ' disabled' : '') + '>' + (sent ? t('resend') : t('send')) + '</button>');
    var b = $('#send');
    if (b) b.onclick = function () {
      b.disabled = true;
      api('PUT', '/api/me', { data: S.data, progress: progress() }).then(function () { return api('POST', '/api/submit'); })
        .then(function (j) { S.c = j.client; S.c.missing = ''; render(); }).catch(function () { b.disabled = false; setSave('offline'); });
    };
  }

  // ---------- interactions ----------
  app.addEventListener('click', function (e) {
    var el = e.target.closest('[data-go],[data-lang],[data-chips],[data-choice],[data-del]');
    if (!el || el.disabled) return;
    if (el.hasAttribute('data-go')) { e.preventDefault(); return go(el.getAttribute('data-go') || null); }
    if (el.hasAttribute('data-lang')) { setLang(el.getAttribute('data-lang')); return S.c ? render() : viewLogin(); }
    if (el.hasAttribute('data-chips')) {
      var k = el.getAttribute('data-chips'), v = el.getAttribute('data-v'), a = Array.isArray(S.data[k]) ? S.data[k].slice() : [];
      var ix = a.indexOf(v); ix >= 0 ? a.splice(ix, 1) : a.push(v); S.data[k] = a;
      el.classList.toggle('on'); el.setAttribute('aria-pressed', ix < 0); return save();
    }
    if (el.hasAttribute('data-choice')) {
      var k2 = el.getAttribute('data-choice'), v2 = el.getAttribute('data-v');
      S.data[k2] = S.data[k2] === v2 ? '' : v2;
      el.parentNode.querySelectorAll('.chip').forEach(function (c) { var on = c === el && S.data[k2] === v2; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
      return save();
    }
    if (el.hasAttribute('data-del')) {
      var fid = el.getAttribute('data-del'), li = el.closest('li'); li.style.opacity = .4;
      api('DELETE', '/api/file/' + fid).then(function () { S.files = S.files.filter(function (f) { return f.id !== fid; }); li.remove(); save(); })
        .catch(function () { li.style.opacity = 1; });
    }
  });
  app.addEventListener('submit', function (e) { if (e.target.classList.contains('form')) e.preventDefault(); });
  app.addEventListener('input', function (e) {
    var k = e.target.getAttribute('data-k'); if (!k) return;
    S.data[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; save();
  });
  app.addEventListener('change', function (e) {
    var k = e.target.getAttribute('data-k');
    if (k && e.target.type === 'checkbox') { S.data[k] = e.target.checked; return save(); }
    var sec = e.target.getAttribute('data-sec');
    if (sec && e.target.files && e.target.files.length) { sendFiles(Array.prototype.slice.call(e.target.files), sec, e.target.getAttribute('data-raw') === '1'); e.target.value = ''; }
  });
  ['dragover', 'drop'].forEach(function (ev) {
    app.addEventListener(ev, function (e) {
      var d = e.target.closest && e.target.closest('[data-drop]'); if (!d) return;
      e.preventDefault();
      if (ev === 'drop' && e.dataTransfer.files.length) sendFiles(Array.prototype.slice.call(e.dataTransfer.files), d.getAttribute('data-drop'), false);
    });
  });
  function sendFiles(list, sec, raw) {
    var box = $('#up-' + sec), ul = $('#fl-' + sec);
    var chain = Promise.resolve();
    list.forEach(function (file) {
      var row = document.createElement('div'); row.className = 'uprow';
      row.innerHTML = '<span>' + esc(file.name) + '</span><progress max="1" value="0"></progress>'; box.appendChild(row);
      chain = chain.then(function () {
        if (file.size > 25 * 1024 * 1024 && !/^image\//.test(file.type)) { row.innerHTML = '<span class="err">' + t('too_big') + ' ' + esc(file.name) + '</span>'; return; }
        return (raw ? Promise.resolve(file) : shrink(file)).then(function (f2) {
          if (f2.size > 25 * 1024 * 1024) { row.innerHTML = '<span class="err">' + t('too_big') + ' ' + esc(file.name) + '</span>'; return; }
          return upload(f2, sec, function (x) { row.querySelector('progress').value = x; }).then(function (meta) {
            S.files.push(meta); row.remove();
            if (ul) { ul.insertAdjacentHTML('beforeend', fileChip(meta)); if (/^image\//.test(meta.type)) blobCache[meta.id] = URL.createObjectURL(f2); loadThumbs(ul); }
            save();
          }).catch(function () { row.innerHTML = '<span class="err">' + t('upload_fail') + ' ' + esc(file.name) + '</span>'; });
        });
      });
    });
  }
  // message vocal enregistré dans le navigateur
  var rec = null, chunks = [], t0 = 0, tick = null;
  app.addEventListener('click', function (e) {
    var b = e.target.closest('#rec'); if (!b) return;
    if (rec && rec.state === 'recording') { rec.stop(); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', ''].find(function (m) { return !m || MediaRecorder.isTypeSupported(m); });
      rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined); chunks = [];
      rec.ondataavailable = function (ev) { if (ev.data.size) chunks.push(ev.data); };
      rec.onstop = function () {
        stream.getTracks().forEach(function (tk) { tk.stop(); }); clearInterval(tick);
        var bt = $('#rec'); if (bt) { bt.textContent = '🎙️ ' + t('rec'); bt.classList.remove('live'); }
        var mt = (rec.mimeType || 'audio/webm').split(';')[0], ext = /mp4/.test(mt) ? 'm4a' : 'webm';
        var f = new File(chunks, 'vocal-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.' + ext, { type: mt });
        $('#rect').textContent = ''; sendFiles([f], b.getAttribute('data-sec'), true);
      };
      rec.start(1000); t0 = Date.now();
      b.textContent = '⏹ ' + t('stop'); b.classList.add('live');
      tick = setInterval(function () { var s = Math.round((Date.now() - t0) / 1000); $('#rect').textContent = Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); if (s >= 600) rec.stop(); }, 500);
    }).catch(function () { b.hidden = true; $('#nomic').hidden = false; });
  });

  function logout() { S.token = null; S.c = null; try { localStorage.removeItem(KEY); } catch (e) {} history.replaceState(null, '', location.pathname); viewLogin(); }

  // ---------- démarrage ----------
  try { var sl = localStorage.getItem(KEY + '-lang'); } catch (e) {}
  var ql = new URLSearchParams(location.search).get('lang');
  setLang(ql || sl || ((navigator.language || '').slice(0, 2) === 'zh' ? 'zh' : (navigator.language || '').slice(0, 2) === 'fr' ? 'fr' : 'en'));
  try { S.token = localStorage.getItem(KEY); } catch (e) {}
  var qid = new URLSearchParams(location.search).get('id');
  if (S.token) api('GET', '/api/me').then(function (j) { loaded(j); }).catch(function () { S.token = null; viewLogin('', qid); });
  else viewLogin('', qid);
})();
