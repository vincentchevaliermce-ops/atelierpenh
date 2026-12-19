// Espace client d'Atelier Penh.
// Après un rendez-vous concluant, Vincent crée un accès (identifiant + mot de passe).
// Le client se connecte sur atelierpenh.com/espace-client, remplit le formulaire
// pas à pas et dépose logo, photos, menu, vocal... Tout est enregistré au fil de l'eau.
// Vincent suit tout depuis /admin : ce qui manque, le ZIP du dossier, la relance WhatsApp.
import { adminPage } from './admin.js';

const ALLOWED = [/^https:\/\/(www\.)?atelierpenh\.com$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];
const MAX_FILE = 25 * 1024 * 1024;       // limite d'une valeur KV
const MAX_FILES = 120;                    // par client
const SESSION_DAYS = 120;
const SITE = 'https://atelierpenh.com/espace-client';

const WORDS = ['lotus', 'mango', 'river', 'lemon', 'tiger', 'coral', 'jasmine', 'palm', 'sunny', 'cloud',
  'pepper', 'basil', 'orchid', 'amber', 'ocean', 'panda', 'maple', 'sugar', 'olive', 'cocoa'];

// ---------- petits outils ----------
const now = () => new Date().toISOString();
const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64uStr = (s) => b64u(enc.encode(s));
const unb64uStr = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));
const rand = (n) => { const a = new Uint8Array(n); crypto.getRandomValues(a); return a; };
const randId = (n = 12) => b64u(rand(n)).slice(0, n * 4 / 3 | 0);

function cors(req) {
  const o = req.headers.get('Origin') || '';
  const ok = ALLOWED.some((r) => r.test(o));
  return ok ? {
    'Access-Control-Allow-Origin': o,
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization,Content-Type,X-File-Name,X-Section',
    'Access-Control-Max-Age': '86400', Vary: 'Origin',
  } : { Vary: 'Origin' };
}
const json = (req, data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors(req) },
});
const err = (req, status, code) => json(req, { error: code }, status);

async function hmac(secret, msg) {
  const k = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(await crypto.subtle.sign('HMAC', k, enc.encode(msg)));
}
async function hashPass(pass, salt) {
  const k = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, k, 256);
  return b64u(bits);
}
function eq(a, b) { // comparaison à temps constant
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0;
}
export function newPassword() {
  const a = rand(3);
  const w = WORDS[a[0] % WORDS.length];
  const n = String(1000 + ((a[1] << 8 | a[2]) % 9000));
  return `${w}-${n}`;
}
export function slugify(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24) || 'client';
}

async function makeSession(env, id) {
  const body = b64uStr(JSON.stringify({ id, exp: Date.now() + SESSION_DAYS * 864e5 }));
  return `${body}.${await hmac(env.SECRET, body)}`;
}
async function readSession(env, token) {
  if (!token || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  if (!eq(sig, await hmac(env.SECRET, body))) return null;
  try { const p = JSON.parse(unb64uStr(body)); return p.exp > Date.now() ? p.id : null; } catch { return null; }
}
function bearer(req) {
  const h = req.headers.get('Authorization') || '';
  if (h.startsWith('Bearer ')) return h.slice(7);
  return new URL(req.url).searchParams.get('t') || '';
}
const isAdmin = (req, env) => !!env.ADMIN_KEY && eq(bearer(req), env.ADMIN_KEY);

async function log(env, client, who, what) {
  await env.DB.prepare('INSERT INTO log (at, client_id, who, what) VALUES (?,?,?,?)').bind(now(), client, who, what).run();
}
async function telegram(env, text) {
  if (!env.TG_TOKEN || !env.TG_CHAT) return false;
  try {
    const r = await fetch(`https://api.telegram.org/bot${env.TG_TOKEN}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.TG_CHAT, text, disable_web_page_preview: true }),
    });
    return r.ok;
  } catch { return false; }
}

// Message WhatsApp prêt à envoyer, dans la langue du client.
export function welcomeText(c, pass) {
  const t = {
    fr: `Bonjour${c.contact ? ' ' + c.contact : ''} ! Merci pour notre rendez-vous. Voici votre espace Atelier Penh pour ${c.name} : déposez votre logo, vos photos, votre menu et vos infos, à votre rythme, depuis votre téléphone.\n\n${SITE}?id=${c.id}\nIdentifiant : ${c.id}\nMot de passe : ${pass}\n\nTout est enregistré au fur et à mesure. Dès que vous cliquez sur « Envoyer », je lance la création.`,
    en: `Hello${c.contact ? ' ' + c.contact : ''}! Thank you for our meeting. Here is your Atelier Penh space for ${c.name}: upload your logo, photos, menu and details at your own pace, from your phone.\n\n${SITE}?id=${c.id}\nLogin: ${c.id}\nPassword: ${pass}\n\nEverything is saved as you go. As soon as you press "Send", I start building.`,
    zh: `您好${c.contact ? ' ' + c.contact : ''}！感谢您的会面。这是您在 Atelier Penh 的专属空间（${c.name}）：用手机随时上传您的标志、照片、菜单和资料。\n\n${SITE}?id=${c.id}\n账号：${c.id}\n密码：${pass}\n\n所有内容自动保存。您点击“发送”后，我们立即开始制作。`,
  };
  return t[c.lang] || t.en;
}
export function reminderText(c) {
  const t = {
    fr: `Bonjour${c.contact ? ' ' + c.contact : ''} ! Petit rappel : votre espace Atelier Penh vous attend pour lancer le site de ${c.name}. ${c.progress || 0} % déjà rempli. 5 minutes suffisent : ${SITE} (identifiant : ${c.id})`,
    en: `Hello${c.contact ? ' ' + c.contact : ''}! A quick reminder: your Atelier Penh space is waiting so we can start ${c.name}'s website. ${c.progress || 0}% done already. 5 minutes is enough: ${SITE} (login: ${c.id})`,
    zh: `您好${c.contact ? ' ' + c.contact : ''}！温馨提醒：您的 Atelier Penh 空间还在等您，以便开始制作 ${c.name} 的网站。已完成 ${c.progress || 0}%。只需 5 分钟：${SITE}（账号：${c.id}）`,
  };
  return t[c.lang] || t.en;
}
const waLink = (phone, text) => `https://wa.me/${String(phone || '').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(text)}`;

function publicClient(c) {
  return {
    id: c.id, name: c.name, contact: c.contact, biz_type: c.biz_type, offer: c.offer, lang: c.lang,
    status: c.status, data: JSON.parse(c.data || '{}'), progress: c.progress, missing: c.missing,
    submitted_at: c.submitted_at, validated_at: c.validated_at,
  };
}
const getClient = (env, id) => env.DB.prepare('SELECT * FROM clients WHERE id = ?').bind(id).first();
const getFiles = async (env, id) => (await env.DB.prepare('SELECT id, section, name, type, size, created_at FROM files WHERE client_id = ? ORDER BY created_at').bind(id).all()).results;

// ---------- ZIP (sans compression, en flux) ----------
const CRC_TABLE = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
export function crc32(u8) { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC_TABLE[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
export function zipStream(entries) { // entries: [{ name, get: async () => Uint8Array }]
  const central = []; let offset = 0; let i = 0;
  return new ReadableStream({
    async pull(ctl) {
      if (i < entries.length) {
        const e = entries[i++]; const data = await e.get(); const name = enc.encode(e.name); const crc = crc32(data);
        const h = new DataView(new ArrayBuffer(30));
        h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
        h.setUint16(10, 0, true); h.setUint16(12, 0x21, true); h.setUint32(14, crc, true);
        h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
        ctl.enqueue(new Uint8Array(h.buffer)); ctl.enqueue(name); ctl.enqueue(data);
        central.push({ name, crc, size: data.length, offset }); offset += 30 + name.length + data.length;
        return;
      }
      let cdSize = 0;
      for (const c of central) {
        const d = new DataView(new ArrayBuffer(46));
        d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint16(8, 0x0800, true);
        d.setUint16(10, 0, true); d.setUint16(12, 0, true); d.setUint16(14, 0x21, true); d.setUint32(16, c.crc, true);
        d.setUint32(20, c.size, true); d.setUint32(24, c.size, true); d.setUint16(28, c.name.length, true);
        d.setUint32(42, c.offset, true);
        ctl.enqueue(new Uint8Array(d.buffer)); ctl.enqueue(c.name); cdSize += 46 + c.name.length;
      }
      const z = new DataView(new ArrayBuffer(22));
      z.setUint32(0, 0x06054b50, true); z.setUint16(8, central.length, true); z.setUint16(10, central.length, true);
      z.setUint32(12, cdSize, true); z.setUint32(16, offset, true);
      ctl.enqueue(new Uint8Array(z.buffer)); ctl.close();
    },
  });
}
export function summaryText(c, files) {
  const d = JSON.parse(c.data || '{}');
  const lines = [`${c.name} (${c.id})`, `Type : ${c.biz_type} · Offre : ${c.offer || '-'} · Langue : ${c.lang}`,
    `Statut : ${c.status} · Rempli à ${c.progress} %`, `Créé : ${c.created_at || '-'} · Envoyé : ${c.submitted_at || '-'} · Validé : ${c.validated_at || '-'}`, ''];
  for (const [k, v] of Object.entries(d)) {
    if (v === '' || v == null || (Array.isArray(v) && !v.length)) continue;
    lines.push(`## ${k}`, Array.isArray(v) ? v.join(', ') : String(v), '');
  }
  lines.push('## Fichiers');
  for (const f of files) lines.push(`${f.section}/${f.name} (${Math.round(f.size / 1024)} Ko)`);
  return lines.join('\n');
}
const safeName = (s) => String(s || 'fichier').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '_').slice(0, 90);

// ---------- routes client ----------
async function clientRoutes(req, env, url, p) {
  if (p === '/api/login' && req.method === 'POST') {
    const b = await req.json().catch(() => ({}));
    const id = slugify(b.id);
    const c = await getClient(env, id);
    // même délai que le mot de passe soit faux ou l'identifiant inconnu
    const h = await hashPass(String(b.password || '').trim().toLowerCase(), c ? c.salt : 'x');
    if (!c || !eq(h, c.pass_hash)) return err(req, 401, 'bad_login');
    const first = !c.last_seen;
    await env.DB.prepare("UPDATE clients SET last_seen = ?, status = CASE WHEN status = 'nouveau' THEN 'en_cours' ELSE status END WHERE id = ?").bind(now(), id).run();
    if (first) { await log(env, id, 'client', 'première connexion'); await telegram(env, `👋 ${c.name} vient d'ouvrir son espace client pour la première fois.`); }
    return json(req, { token: await makeSession(env, id), client: publicClient(await getClient(env, id)), files: await getFiles(env, id) });
  }
  const id = await readSession(env, bearer(req));
  if (!id) return err(req, 401, 'login');
  const c = await getClient(env, id);
  if (!c) return err(req, 401, 'login');

  if (p === '/api/me' && req.method === 'GET') {
    await env.DB.prepare('UPDATE clients SET last_seen = ? WHERE id = ?').bind(now(), id).run();
    return json(req, { client: publicClient(c), files: await getFiles(env, id) });
  }
  if (p === '/api/me' && req.method === 'PUT') {
    if (c.status === 'valide') return err(req, 409, 'locked');
    const b = await req.json().catch(() => null);
    if (!b || typeof b.data !== 'object') return err(req, 400, 'bad');
    const data = JSON.stringify(b.data);
    if (data.length > 200000) return err(req, 413, 'too_big');
    const progress = Math.max(0, Math.min(100, b.progress | 0));
    await env.DB.prepare("UPDATE clients SET data = ?, progress = ?, last_seen = ?, status = CASE WHEN status = 'nouveau' THEN 'en_cours' ELSE status END WHERE id = ?")
      .bind(data, progress, now(), id).run();
    return json(req, { ok: true, saved_at: now() });
  }
  if (p === '/api/file' && req.method === 'POST') {
    if (c.status === 'valide') return err(req, 409, 'locked');
    const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM files WHERE client_id = ?').bind(id).first();
    if (n.n >= MAX_FILES) return err(req, 413, 'too_many');
    const section = slugify(req.headers.get('X-Section') || 'autres');
    const name = safeName(decodeURIComponent(req.headers.get('X-File-Name') || 'fichier'));
    const type = (req.headers.get('Content-Type') || 'application/octet-stream').slice(0, 100);
    const buf = await req.arrayBuffer();
    if (!buf.byteLength) return err(req, 400, 'empty');
    if (buf.byteLength > MAX_FILE) return err(req, 413, 'file_too_big');
    const fid = randId(12);
    await env.FILES.put(`${id}/${fid}`, buf, { metadata: { type, name } });
    const f = { id: fid, section, name, type, size: buf.byteLength, created_at: now() };
    await env.DB.prepare('INSERT INTO files (id, client_id, section, name, type, size, created_at) VALUES (?,?,?,?,?,?,?)')
      .bind(fid, id, section, name, type, f.size, f.created_at).run();
    await env.DB.prepare('UPDATE clients SET last_seen = ? WHERE id = ?').bind(now(), id).run();
    return json(req, f);
  }
  const fm = p.match(/^\/api\/file\/([A-Za-z0-9_-]+)$/);
  if (fm && req.method === 'DELETE') {
    if (c.status === 'valide') return err(req, 409, 'locked');
    await env.FILES.delete(`${id}/${fm[1]}`);
    await env.DB.prepare('DELETE FROM files WHERE id = ? AND client_id = ?').bind(fm[1], id).run();
    return json(req, { ok: true });
  }
  if (fm && req.method === 'GET') return serveFile(req, env, id, fm[1]);
  if (p === '/api/submit' && req.method === 'POST') {
    await env.DB.prepare("UPDATE clients SET status = 'envoye', submitted_at = ?, last_seen = ? WHERE id = ?").bind(now(), now(), id).run();
    const files = await getFiles(env, id);
    await log(env, id, 'client', `dossier envoyé (${c.progress} %, ${files.length} fichiers)`);
    await telegram(env, `✅ ${c.name} a envoyé son dossier : ${c.progress} % rempli, ${files.length} fichiers.\nÀ vérifier : https://${url.host}/admin#${id}`);
    return json(req, { ok: true, client: publicClient(await getClient(env, id)) });
  }
  return err(req, 404, 'not_found');
}

async function serveFile(req, env, clientId, fid) {
  const { value, metadata } = await env.FILES.getWithMetadata(`${clientId}/${fid}`, 'arrayBuffer');
  if (!value) return err(req, 404, 'not_found');
  const dl = new URL(req.url).searchParams.get('dl');
  return new Response(value, { headers: {
    'Content-Type': metadata?.type || 'application/octet-stream', 'Cache-Control': 'private, max-age=3600',
    'Content-Disposition': `${dl ? 'attachment' : 'inline'}; filename*=UTF-8''${encodeURIComponent(metadata?.name || fid)}`,
    'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'", ...cors(req),
  } });
}

// ---------- routes admin ----------
async function adminRoutes(req, env, url, p) {
  if (!isAdmin(req, env)) return err(req, 401, 'admin');
  if (p === '/api/admin/clients' && req.method === 'GET') {
    const rows = (await env.DB.prepare(`SELECT c.id, c.name, c.contact, c.phone, c.biz_type, c.offer, c.lang, c.status, c.progress, c.missing,
      c.created_at, c.last_seen, c.submitted_at, c.validated_at, (SELECT COUNT(*) FROM files f WHERE f.client_id = c.id) AS files
      FROM clients c ORDER BY COALESCE(c.last_seen, c.created_at) DESC`).all()).results;
    for (const r of rows) r.remind_link = r.phone ? waLink(r.phone, reminderText(r)) : null;
    return json(req, { clients: rows });
  }
  if (p === '/api/admin/clients' && req.method === 'POST') {
    const b = await req.json().catch(() => ({}));
    if (!b.name) return err(req, 400, 'name');
    let id = slugify(b.id || b.name); let k = 2;
    while (await getClient(env, id)) id = `${slugify(b.id || b.name).slice(0, 20)}-${k++}`;
    const pass = newPassword(); const salt = randId(16);
    const c = { id, name: String(b.name).slice(0, 80), contact: String(b.contact || '').slice(0, 40), phone: String(b.phone || '').slice(0, 30),
      biz_type: b.biz_type || 'autre', offer: String(b.offer || '').slice(0, 60), lang: ['fr', 'en', 'zh'].includes(b.lang) ? b.lang : 'en' };
    await env.DB.prepare(`INSERT INTO clients (id, name, contact, phone, biz_type, offer, lang, pass_hash, salt, status, data, created_at)
      VALUES (?,?,?,?,?,?,?,?,?, 'nouveau', '{}', ?)`).bind(c.id, c.name, c.contact, c.phone, c.biz_type, c.offer, c.lang, await hashPass(pass, salt), salt, now()).run();
    await log(env, id, 'vincent', 'accès créé');
    const text = welcomeText(c, pass);
    return json(req, { id, password: pass, message: text, whatsapp: c.phone ? waLink(c.phone, text) : null });
  }
  const m = p.match(/^\/api\/admin\/clients\/([a-z0-9-]+)(?:\/([a-z]+))?$/);
  if (!m) return err(req, 404, 'not_found');
  const id = m[1]; const action = m[2] || '';
  const c = await getClient(env, id);
  if (!c) return err(req, 404, 'no_client');

  if (!action && req.method === 'GET') {
    const logs = (await env.DB.prepare('SELECT at, who, what FROM log WHERE client_id = ? ORDER BY at DESC LIMIT 50').bind(id).all()).results;
    return json(req, { client: { ...publicClient(c), phone: c.phone, created_at: c.created_at, last_seen: c.last_seen },
      files: await getFiles(env, id), log: logs, remind_link: c.phone ? waLink(c.phone, reminderText(c)) : null });
  }
  if (!action && req.method === 'PUT') {
    const b = await req.json().catch(() => ({}));
    await env.DB.prepare('UPDATE clients SET name = COALESCE(?, name), contact = COALESCE(?, contact), phone = COALESCE(?, phone), biz_type = COALESCE(?, biz_type), offer = COALESCE(?, offer), lang = COALESCE(?, lang) WHERE id = ?')
      .bind(b.name ?? null, b.contact ?? null, b.phone ?? null, b.biz_type ?? null, b.offer ?? null, b.lang ?? null, id).run();
    return json(req, { ok: true });
  }
  if (action === 'missing' && req.method === 'POST') {
    const b = await req.json().catch(() => ({}));
    const text = String(b.text || '').slice(0, 2000);
    await env.DB.prepare("UPDATE clients SET missing = ?, status = CASE WHEN ? = '' THEN status ELSE 'a_completer' END WHERE id = ?").bind(text, text, id).run();
    await log(env, id, 'vincent', text ? `demande : ${text}` : 'demande effacée');
    const msg = { fr: `Bonjour ! J'ai regardé votre dossier ${c.name}. Il manque juste quelques éléments, tout est noté dans votre espace : ${SITE}`,
      en: `Hello! I went through your ${c.name} file. Just a few things are missing, it's all listed in your space: ${SITE}`,
      zh: `您好！我已查看 ${c.name} 的资料，还差几项，详情都在您的空间里：${SITE}` }[c.lang] || '';
    return json(req, { ok: true, whatsapp: c.phone && text ? waLink(c.phone, msg) : null });
  }
  if (action === 'validate' && req.method === 'POST') {
    await env.DB.prepare("UPDATE clients SET status = 'valide', validated_at = ?, missing = '' WHERE id = ?").bind(now(), id).run();
    await log(env, id, 'vincent', 'dossier validé : création lancée');
    return json(req, { ok: true });
  }
  if (action === 'reopen' && req.method === 'POST') {
    await env.DB.prepare("UPDATE clients SET status = 'en_cours', validated_at = NULL WHERE id = ?").bind(id).run();
    await log(env, id, 'vincent', 'dossier rouvert');
    return json(req, { ok: true });
  }
  if (action === 'password' && req.method === 'POST') {
    const pass = newPassword(); const salt = randId(16);
    await env.DB.prepare('UPDATE clients SET pass_hash = ?, salt = ? WHERE id = ?').bind(await hashPass(pass, salt), salt, id).run();
    await log(env, id, 'vincent', 'nouveau mot de passe');
    const text = welcomeText(c, pass);
    return json(req, { id, password: pass, message: text, whatsapp: c.phone ? waLink(c.phone, text) : null });
  }
  if (action === 'reminded' && req.method === 'POST') {
    await env.DB.prepare('UPDATE clients SET reminded_at = ? WHERE id = ?').bind(now(), id).run();
    await log(env, id, 'vincent', 'relancé sur WhatsApp');
    return json(req, { ok: true });
  }
  if (action === 'zip' && req.method === 'GET') {
    const files = await getFiles(env, id);
    const entries = [{ name: `${id}/infos.txt`, get: async () => enc.encode(summaryText(c, files)) },
      { name: `${id}/infos.json`, get: async () => enc.encode(JSON.stringify(publicClient(c), null, 2)) }];
    const used = new Set();
    for (const f of files) {
      let n = `${id}/${f.section}/${f.name}`; let k = 2;
      while (used.has(n)) n = `${id}/${f.section}/${k++}-${f.name}`;
      used.add(n);
      entries.push({ name: n, get: async () => new Uint8Array(await env.FILES.get(`${id}/${f.id}`, 'arrayBuffer') || new ArrayBuffer(0)) });
    }
    return new Response(zipStream(entries), { headers: { 'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${id}_${now().slice(0, 10)}.zip"`, 'Cache-Control': 'no-store', ...cors(req) } });
  }
  if (action === 'delete' && req.method === 'POST') {
    for (const f of await getFiles(env, id)) await env.FILES.delete(`${id}/${f.id}`);
    await env.DB.batch([env.DB.prepare('DELETE FROM files WHERE client_id = ?').bind(id), env.DB.prepare('DELETE FROM clients WHERE id = ?').bind(id)]);
    await log(env, id, 'vincent', 'client supprimé');
    return json(req, { ok: true });
  }
  return err(req, 404, 'not_found');
}

// ---------- relances quotidiennes ----------
export async function dailyDigest(env, at = Date.now()) {
  const rows = (await env.DB.prepare("SELECT * FROM clients WHERE status IN ('nouveau','en_cours','a_completer')").all()).results;
  const due = rows.filter((c) => {
    const last = Date.parse(c.last_seen || c.created_at || 0);
    const rem = Date.parse(c.reminded_at || 0);
    return at - last > 2 * 864e5 && at - rem > 3 * 864e5;
  });
  const sent = (await env.DB.prepare("SELECT name, id FROM clients WHERE status = 'envoye'").all()).results;
  if (!due.length && !sent.length) return { due: 0, sent: 0 };
  const lines = ['☀️ Espace client, point du matin'];
  if (sent.length) lines.push('', `À vérifier (${sent.length}) :`, ...sent.map((c) => `• ${c.name}`));
  if (due.length) {
    lines.push('', `À relancer (${due.length}), un clic = WhatsApp prêt :`);
    for (const c of due) lines.push(`• ${c.name} (${c.progress} %) ${c.phone ? waLink(c.phone, reminderText(c)) : '(pas de numéro)'}`);
  }
  await telegram(env, lines.join('\n'));
  return { due: due.length, sent: sent.length, text: lines.join('\n') };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url); const p = url.pathname.replace(/\/+$/, '') || '/';
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
    try {
      if (p === '/admin') return new Response(adminPage(), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer' } });
      if (p === '/') return Response.redirect(SITE, 302);
      if (p.startsWith('/api/admin/')) return await adminRoutes(req, env, url, p);
      const af = p.match(/^\/api\/admin-file\/([a-z0-9-]+)\/([A-Za-z0-9_-]+)$/);
      if (af) return isAdmin(req, env) ? await serveFile(req, env, af[1], af[2]) : err(req, 401, 'admin');
      if (p.startsWith('/api/')) return await clientRoutes(req, env, url, p);
      return err(req, 404, 'not_found');
    } catch (e) {
      console.error(e);
      return err(req, 500, 'server');
    }
  },
  async scheduled(_ev, env, ctx) { ctx.waitUntil(dailyDigest(env)); },
};
