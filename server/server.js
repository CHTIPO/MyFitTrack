'use strict';
/* MyFitTrack - serveur : authentification (e-mail + mot de passe), API et base SQLite.
   Aucune dépendance : Node 22.13+ (node:sqlite). */
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const net = require('node:net'), tls = require('node:tls');
const { DatabaseSync } = require('node:sqlite');

const ROOT = path.resolve(__dirname, '..');
/* ---------- configuration (.env + variables d'environnement) ---------- */
(function loadEnv() {
  const f = path.join(ROOT, '.env');
  if (!fs.existsSync(f)) return;
  for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
    if (m && !line.trim().startsWith('#') && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^"(.*)"$/, '$1');
  }
})();
const E = process.env;
const CFG = {
  port: +E.PORT || 3000, host: E.HOST || '127.0.0.1',
  db: path.resolve(ROOT, E.DB_PATH || 'db/myfittrack.db'),
  appUrl: E.APP_URL || `http://localhost:${+E.PORT || 3000}`,
  cookieSecure: E.COOKIE_SECURE === '1',
  trustProxy: E.TRUST_PROXY === '1',
  smtp: E.SMTP_HOST ? { host: E.SMTP_HOST, port: +E.SMTP_PORT || 587, secure: (E.SMTP_SECURE || 'starttls').toLowerCase(), user: E.SMTP_USER || '', pass: E.SMTP_PASS || '', from: E.SMTP_FROM || E.SMTP_USER || '' } : null,
  sessionHours: 12, tempHours: 24
};
const COLS = new Set(['athletes', 'sessions', 'records', 'mails']);
const VIRTUAL = new Set(['members', 'requests']);

/* ---------- base de données ---------- */
fs.mkdirSync(path.dirname(CFG.db), { recursive: true });
const db = new DatabaseSync(CFG.db);
db.exec(`
PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, first_name TEXT NOT NULL, last_name TEXT NOT NULL,
  pwd_hash TEXT NOT NULL, must_change INTEGER NOT NULL DEFAULT 1, temp_expires INTEGER,
  role TEXT NOT NULL CHECK (role IN ('admin','coache','observateur','pending')),
  athlete_id TEXT, failed INTEGER NOT NULL DEFAULT 0, locked_until INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL, added_at INTEGER);
CREATE TABLE IF NOT EXISTS auth_sessions (
  token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS docs (
  col TEXT NOT NULL, id TEXT NOT NULL, athlete_id TEXT, data TEXT NOT NULL CHECK (json_valid(data)),
  updated_at INTEGER NOT NULL, PRIMARY KEY (col, id));
CREATE INDEX IF NOT EXISTS idx_docs_ath ON docs(col, athlete_id);
CREATE TABLE IF NOT EXISTS audit (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, user_id TEXT, event TEXT NOT NULL, detail TEXT);
CREATE TABLE IF NOT EXISTS schema_info (key TEXT PRIMARY KEY, value TEXT NOT NULL);
INSERT OR IGNORE INTO schema_info VALUES ('schema_version','2');
`);
const q = {
  userByEmail: db.prepare('SELECT * FROM users WHERE email = ?'),
  userById: db.prepare('SELECT * FROM users WHERE id = ?'),
  audit: db.prepare('INSERT INTO audit (at,user_id,event,detail) VALUES (?,?,?,?)')
};
const audit = (uid, ev, d) => { try { q.audit.run(Date.now(), uid || null, ev, d || null); } catch (_) {} };
const now = () => Date.now();
const uid = () => 'u_' + crypto.randomBytes(12).toString('hex');

/* ---------- mots de passe ---------- */
function hashPwd(pw) {
  const salt = crypto.randomBytes(16);
  const h = crypto.scryptSync(pw, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$16384$8$1$${salt.toString('base64')}$${h.toString('base64')}`;
}
function checkPwd(pw, stored) {
  const p = String(stored).split('$');
  if (p[0] !== 'scrypt' || p.length !== 6) return false;
  const salt = Buffer.from(p[4], 'base64'), want = Buffer.from(p[5], 'base64');
  const got = crypto.scryptSync(pw, salt, want.length, { N: +p[1], r: +p[2], p: +p[3] });
  return crypto.timingSafeEqual(got, want);
}
const DUMMY = hashPwd('dummy-password-for-timing');
function tempPwd() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  let s = ''; for (let i = 0; i < 12; i++) s += A[crypto.randomInt(A.length)];
  return s;
}
function pwdProblem(pw, email) {
  if (typeof pw !== 'string' || pw.length < 10) return 'Le mot de passe doit contenir au moins 10 caractères.';
  if (pw.length > 200) return 'Mot de passe trop long.';
  if (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) return 'Le mot de passe doit contenir au moins une lettre et un chiffre.';
  if (email && pw.toLowerCase() === String(email).toLowerCase()) return 'Le mot de passe ne peut pas être votre adresse e-mail.';
  return '';
}

/* ---------- e-mails (SMTP minimal, sans dépendance) ---------- */
const clean = s => String(s).replace(/[\r\n]+/g, ' ').trim();
function smtpSend(cfg, to, subject, text) {
  return new Promise((resolve, reject) => {
    let sock, buf = '', waiters = [], done = false;
    const fail = e => { if (!done) { done = true; try { sock && sock.destroy(); } catch (_) {} reject(e instanceof Error ? e : new Error(String(e))); } };
    const timer = setTimeout(() => fail(new Error('Délai dépassé (SMTP)')), 25000);
    const attach = s => {
      s.setEncoding('utf8');
      s.on('data', d => { buf += d; pump(); });
      s.on('error', fail);
      s.on('close', () => { if (!done) fail(new Error('Connexion SMTP fermée')); });
    };
    function pump() {
      const lines = buf.split('\r\n');
      for (let i = 0; i < lines.length - 1; i++) {
        if (/^\d{3} /.test(lines[i])) {
          const reply = lines.slice(0, i + 1);
          buf = lines.slice(i + 1).join('\r\n');
          const w = waiters.shift();
          if (w) w({ code: +reply[reply.length - 1].slice(0, 3), text: reply.join('\n') });
          return pump();
        }
      }
    }
    const read = () => new Promise(r => { waiters.push(r); pump(); });
    const cmd = async (line, ok) => {
      if (line !== null) sock.write(line + '\r\n');
      const r = await read();
      if (!ok.includes(r.code)) throw new Error('SMTP ' + r.text.slice(0, 160));
      return r;
    };
    (async () => {
      const secure = cfg.secure;
      sock = secure === 'ssl' ? tls.connect({ host: cfg.host, port: cfg.port, servername: cfg.host }) : net.connect({ host: cfg.host, port: cfg.port });
      attach(sock);
      await cmd(null, [220]);
      const host = 'myfittrack.local';
      let ehlo = await cmd('EHLO ' + host, [250]);
      if (secure === 'starttls') {
        await cmd('STARTTLS', [220]);
        sock.removeAllListeners('data'); sock.removeAllListeners('close'); sock.removeAllListeners('error');
        buf = '';
        sock = tls.connect({ socket: sock, servername: cfg.host });
        attach(sock);
        await new Promise((res, rej) => { sock.once('secureConnect', res); sock.once('error', rej); });
        ehlo = await cmd('EHLO ' + host, [250]);
      }
      if (cfg.user) {
        await cmd('AUTH LOGIN', [334]);
        await cmd(Buffer.from(cfg.user).toString('base64'), [334]);
        await cmd(Buffer.from(cfg.pass).toString('base64'), [235]);
      }
      const from = clean(cfg.from);
      await cmd(`MAIL FROM:<${from.replace(/^.*<|>.*$/g, '')}>`, [250]);
      await cmd(`RCPT TO:<${clean(to)}>`, [250, 251]);
      await cmd('DATA', [354]);
      const body = Buffer.from(text, 'utf8').toString('base64').replace(/(.{76})/g, '$1\r\n');
      const msg = [
        `From: ${from}`, `To: ${clean(to)}`,
        `Subject: =?UTF-8?B?${Buffer.from(clean(subject)).toString('base64')}?=`,
        `Date: ${new Date().toUTCString()}`, `Message-ID: <${crypto.randomBytes(12).toString('hex')}@myfittrack.local>`,
        'MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8', 'Content-Transfer-Encoding: base64', '', body, '.'
      ].join('\r\n');
      await cmd(msg, [250]);
      try { sock.write('QUIT\r\n'); } catch (_) {}
      done = true; clearTimeout(timer); sock.end(); resolve();
    })().catch(e => { clearTimeout(timer); fail(e); });
  });
}
/* Envoi : SMTP si configuré, sinon fichier dans outbox/ (développement). */
async function sendMail(to, subject, text, { requireSmtp = false } = {}) {
  if (CFG.smtp) { await smtpSend(CFG.smtp, to, subject, text); return { delivered: true }; }
  if (requireSmtp) { const e = new Error('smtp_not_configured'); e.code = 'smtp_not_configured'; throw e; }
  const dir = path.join(ROOT, 'outbox'); fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, `${new Date().toISOString().replace(/[:.]/g, '-')}-${crypto.randomBytes(3).toString('hex')}.txt`);
  fs.writeFileSync(f, `A: ${clean(to)}\nObjet: ${clean(subject)}\n\n${text}\n`, { mode: 0o600 });
  return { delivered: false, outbox: f };
}
const mailTemp = (first, pw, why) => `Bonjour ${first},\n\n${why}\n\nVotre mot de passe temporaire : ${pw}\n\nIl est valable ${CFG.tempHours} heures. À votre première connexion, vous devrez en choisir un nouveau.\n\nConnexion : ${CFG.appUrl}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez ce message.\n\nMyFitTrack`;

/* ---------- limitation de débit ---------- */
const hits = new Map();
function limited(key, max, windowMs) {
  const t = now(), a = (hits.get(key) || []).filter(x => t - x < windowMs);
  if (a.length >= max) { hits.set(key, a); return true; }
  a.push(t); hits.set(key, a); return false;
}
setInterval(() => { const t = now(); for (const [k, v] of hits) { const f = v.filter(x => t - x < 3600e3); f.length ? hits.set(k, f) : hits.delete(k); } }, 600e3).unref();

/* ---------- sessions ---------- */
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
function parseCookies(h) { const o = {}; String(h || '').split(';').forEach(p => { const i = p.indexOf('='); if (i > 0) o[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim()); }); return o; }
function startSession(res, userId) {
  const tok = crypto.randomBytes(32).toString('base64url');
  db.prepare('INSERT INTO auth_sessions VALUES (?,?,?,?)').run(sha(tok), userId, now(), now() + CFG.sessionHours * 3600e3);
  res.setHeader('Set-Cookie', `mft_sid=${tok}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${CFG.sessionHours * 3600}${CFG.cookieSecure ? '; Secure' : ''}`);
}
function endCookie(res) { res.setHeader('Set-Cookie', `mft_sid=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${CFG.cookieSecure ? '; Secure' : ''}`); }
function currentUser(req) {
  const tok = parseCookies(req.headers.cookie).mft_sid;
  if (!tok) return null;
  const s = db.prepare('SELECT * FROM auth_sessions WHERE token_hash = ?').get(sha(tok));
  if (!s) return null;
  if (s.expires_at < now()) { db.prepare('DELETE FROM auth_sessions WHERE token_hash = ?').run(s.token_hash); return null; }
  return { user: q.userById.get(s.user_id), tokenHash: s.token_hash };
}

/* ---------- droits d'accès aux données ---------- */
const isAdmin = u => u.role === 'admin';
const hasProfile = u => (u.role === 'coache' || u.role === 'observateur') && u.athlete_id;
const memberDoc = u => ({ id: u.id, role: u.role, athleteId: u.athlete_id, addedAt: u.added_at || u.created_at });
const requestDoc = u => ({ id: u.id, at: u.created_at, firstName: u.first_name, lastName: u.last_name, email: u.email });
function listDocs(u, col) {
  if (col === 'members') {
    const rows = isAdmin(u) ? db.prepare("SELECT * FROM users WHERE role IN ('coache','observateur')").all() : (hasProfile(u) ? [u] : []);
    return rows.map(memberDoc);
  }
  if (col === 'requests') {
    const rows = isAdmin(u) ? db.prepare("SELECT * FROM users WHERE role = 'pending'").all() : (u.role === 'pending' ? [u] : []);
    return rows.map(requestDoc);
  }
  let rows;
  if (isAdmin(u)) rows = db.prepare('SELECT id,data FROM docs WHERE col = ?').all(col);
  else if (col === 'mails' || !hasProfile(u)) rows = [];
  else if (col === 'athletes') rows = db.prepare('SELECT id,data FROM docs WHERE col = ? AND id = ?').all(col, u.athlete_id);
  else rows = db.prepare('SELECT id,data FROM docs WHERE col = ? AND athlete_id = ?').all(col, u.athlete_id);
  return rows.map(r => Object.assign(JSON.parse(r.data), { id: r.id }));
}
const SESSION_EDITABLE = new Set(['done', 'rpe', 'feedback', 'doneAt']);
function writeDoc(u, col, id, body) {
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) return [400, 'id invalide'];
  if (VIRTUAL.has(col)) {
    if (!isAdmin(u) || col !== 'members') return [403, 'Interdit'];
    const t = q.userById.get(id);
    if (!t || t.role === 'admin') return [404, 'Utilisateur introuvable'];
    const role = body.role === 'observateur' ? 'observateur' : 'coache';
    const ath = db.prepare("SELECT 1 FROM docs WHERE col='athletes' AND id = ?").get(String(body.athleteId || ''));
    if (!ath) return [400, 'Profil inconnu'];
    db.prepare('UPDATE users SET role = ?, athlete_id = ?, added_at = ? WHERE id = ?').run(role, String(body.athleteId), now(), id);
    audit(u.id, 'access_granted', `${id}:${role}:${body.athleteId}`);
    return [200];
  }
  if (!COLS.has(col)) return [404, 'Collection inconnue'];
  if (!body || typeof body !== 'object' || Array.isArray(body)) return [400, 'Document invalide'];
  const json = JSON.stringify(body);
  if (json.length > 200000) return [413, 'Document trop volumineux'];
  const athId = col === 'athletes' ? id : (typeof body.athleteId === 'string' ? body.athleteId : null);
  const old = db.prepare('SELECT data FROM docs WHERE col = ? AND id = ?').get(col, id);
  if (!isAdmin(u)) {
    if (u.role !== 'coache' || !u.athlete_id || col === 'mails') return [403, 'Interdit'];
    if (col === 'athletes') { if (id !== u.athlete_id) return [403, 'Interdit']; }
    else if (col === 'records') {
      if (athId !== u.athlete_id) return [403, 'Interdit'];
      if (old && JSON.parse(old.data).athleteId !== u.athlete_id) return [403, 'Interdit'];
    } else if (col === 'sessions') {
      if (!old) return [403, 'Interdit'];
      const o = JSON.parse(old.data);
      if (o.athleteId !== u.athlete_id) return [403, 'Interdit'];
      const keys = new Set([...Object.keys(o), ...Object.keys(body)]);
      for (const k of keys) if (!SESSION_EDITABLE.has(k) && JSON.stringify(o[k]) !== JSON.stringify(body[k])) return [403, 'Interdit'];
    }
  }
  db.prepare('INSERT INTO docs (col,id,athlete_id,data,updated_at) VALUES (?,?,?,?,?) ON CONFLICT(col,id) DO UPDATE SET athlete_id=excluded.athlete_id, data=excluded.data, updated_at=excluded.updated_at')
    .run(col, id, athId, json, now());
  return [200];
}
function deleteDoc(u, col, id) {
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) return [400, 'id invalide'];
  if (col === 'members') {
    if (!isAdmin(u)) return [403, 'Interdit'];
    const t = q.userById.get(id); if (!t || t.role === 'admin') return [404, 'Introuvable'];
    db.prepare("UPDATE users SET role = 'pending', athlete_id = NULL WHERE id = ?").run(id);
    audit(u.id, 'access_removed', id); return [200];
  }
  if (col === 'requests') {
    if (!isAdmin(u)) return [403, 'Interdit'];
    const t = q.userById.get(id); if (!t || t.role !== 'pending') return [404, 'Introuvable'];
    db.prepare('DELETE FROM users WHERE id = ?').run(id);
    audit(u.id, 'request_refused', id); return [200];
  }
  if (!COLS.has(col)) return [404, 'Collection inconnue'];
  const old = db.prepare('SELECT athlete_id, data FROM docs WHERE col = ? AND id = ?').get(col, id);
  if (!isAdmin(u)) {
    if (u.role !== 'coache' || col !== 'records' || !old || old.athlete_id !== u.athlete_id) return [403, 'Interdit'];
  }
  db.prepare('DELETE FROM docs WHERE col = ? AND id = ?').run(col, id);
  if (col === 'athletes') {
    db.prepare("DELETE FROM docs WHERE col IN ('sessions','records') AND athlete_id = ?").run(id);
    db.prepare("UPDATE users SET role='pending', athlete_id=NULL WHERE athlete_id = ?").run(id);
  }
  return [200];
}

/* ---------- HTTP ---------- */
const APP_FILE = path.join(ROOT, 'app', 'index.html');
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'";
function secHeaders(res) {
  res.setHeader('Content-Security-Policy', CSP); res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer'); res.setHeader('X-Frame-Options', 'DENY'); res.setHeader('Cache-Control', 'no-store');
  if (CFG.cookieSecure) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
}
function send(res, code, obj) { const b = JSON.stringify(obj); res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(b); }
function readBody(req) {
  return new Promise((resolve, reject) => {
    let n = 0; const ch = [];
    req.on('data', c => { n += c.length; if (n > 300000) { reject(Object.assign(new Error('too large'), { status: 413 })); req.destroy(); } else ch.push(c); });
    req.on('end', () => { try { const s = Buffer.concat(ch).toString('utf8'); resolve(s ? JSON.parse(s) : {}); } catch (_) { reject(Object.assign(new Error('bad json'), { status: 400 })); } });
    req.on('error', reject);
  });
}
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
/* Derrière un proxy inverse (Caddy), TRUST_PROXY=1 : on lit l'adresse client ajoutée par le proxy (dernière valeur de X-Forwarded-For). */
const ip = req => {
  if (CFG.trustProxy) { const x = String(req.headers['x-forwarded-for'] || '').split(',').pop().trim(); if (x) return x; }
  return req.socket.remoteAddress || '?';
};
const GENERIC = 'Si les informations sont valides, un e-mail avec un mot de passe temporaire vient d’être envoyé.';

async function handle(req, res) {
  secHeaders(res);
  const url = new URL(req.url, 'http://x'), p = url.pathname, method = req.method;
  if (method === 'GET' && (p === '/' || p === '/index.html')) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(fs.readFileSync(APP_FILE));
  }
  if (method === 'GET' && p === '/healthz') return send(res, 200, { ok: true });
  if (!p.startsWith('/api/')) return send(res, 404, { error: 'Introuvable' });

  if (method !== 'GET') {
    const o = req.headers.origin;
    if (o && new URL(o).host !== req.headers.host) return send(res, 403, { error: 'Origine refusée' });
    if (!String(req.headers['content-type'] || '').startsWith('application/json')) return send(res, 415, { error: 'JSON requis' });
  }
  let body = {};
  if (method === 'POST' || method === 'PUT') body = await readBody(req);

  /* --- routes publiques --- */
  if (method === 'POST' && p === '/api/signup') {
    if (limited('signup:' + ip(req), 5, 3600e3)) return send(res, 429, { error: 'Trop de tentatives. Réessayez plus tard.' });
    const first = clean(body.first || '').slice(0, 60), last = clean(body.last || '').slice(0, 60), email = clean(body.email || '').toLowerCase();
    if (!first || !last || !EMAIL_RE.test(email)) return send(res, 400, { error: 'Renseignez prénom, nom et une adresse e-mail valide.' });
    if (!q.userByEmail.get(email)) {
      const pw = tempPwd(), id = uid();
      db.prepare("INSERT INTO users (id,email,first_name,last_name,pwd_hash,must_change,temp_expires,role,created_at) VALUES (?,?,?,?,?,1,?,'pending',?)")
        .run(id, email, first, last, hashPwd(pw), now() + CFG.tempHours * 3600e3, now());
      audit(id, 'signup', null);
      try { await sendMail(email, 'Votre compte MyFitTrack', mailTemp(first, pw, 'Votre compte MyFitTrack a été créé.')); }
      catch (e) { audit(id, 'mail_failed', String(e.message).slice(0, 200)); console.error('E-mail non envoyé :', e.message); }
    }
    return send(res, 200, { ok: true, message: GENERIC });
  }
  if (method === 'POST' && p === '/api/forgot') {
    if (limited('forgot:' + ip(req), 5, 3600e3)) return send(res, 429, { error: 'Trop de tentatives. Réessayez plus tard.' });
    const email = clean(body.email || '').toLowerCase(), u = EMAIL_RE.test(email) ? q.userByEmail.get(email) : null;
    if (u) {
      const pw = tempPwd();
      db.prepare('UPDATE users SET pwd_hash = ?, must_change = 1, temp_expires = ?, failed = 0, locked_until = 0 WHERE id = ?').run(hashPwd(pw), now() + CFG.tempHours * 3600e3, u.id);
      db.prepare('DELETE FROM auth_sessions WHERE user_id = ?').run(u.id);
      audit(u.id, 'forgot', null);
      try { await sendMail(u.email, 'Réinitialisation de votre mot de passe MyFitTrack', mailTemp(u.first_name, pw, 'Vous avez demandé la réinitialisation de votre mot de passe.')); }
      catch (e) { audit(u.id, 'mail_failed', String(e.message).slice(0, 200)); console.error('E-mail non envoyé :', e.message); }
    }
    return send(res, 200, { ok: true, message: GENERIC });
  }
  if (method === 'POST' && p === '/api/login') {
    const email = clean(body.email || '').toLowerCase(), pw = typeof body.password === 'string' ? body.password : '';
    if (limited('login:' + ip(req), 20, 15 * 60e3)) return send(res, 429, { error: 'Trop de tentatives. Réessayez dans quelques minutes.' });
    const u = EMAIL_RE.test(email) ? q.userByEmail.get(email) : null;
    const BAD = { error: 'Adresse e-mail ou mot de passe incorrect.' };
    if (!u) { checkPwd(pw, DUMMY); return send(res, 401, BAD); }
    if (u.locked_until > now()) { checkPwd(pw, DUMMY); return send(res, 429, { error: 'Compte temporairement verrouillé après plusieurs échecs. Réessayez dans 15 minutes.' }); }
    if (!checkPwd(pw, u.pwd_hash)) {
      const f = u.failed + 1;
      db.prepare('UPDATE users SET failed = ?, locked_until = ? WHERE id = ?').run(f >= 5 ? 0 : f, f >= 5 ? now() + 15 * 60e3 : 0, u.id);
      audit(u.id, f >= 5 ? 'locked' : 'login_failed', ip(req));
      return send(res, 401, BAD);
    }
    if (u.must_change && u.temp_expires && u.temp_expires < now()) { audit(u.id, 'temp_expired', null); return send(res, 401, { error: 'Mot de passe temporaire expiré. Utilisez « Mot de passe oublié ».' }); }
    db.prepare('UPDATE users SET failed = 0, locked_until = 0 WHERE id = ?').run(u.id);
    startSession(res, u.id); audit(u.id, 'login', ip(req));
    return send(res, 200, { ok: true, mustChange: !!u.must_change });
  }

  /* --- routes authentifiées --- */
  const cur = currentUser(req);
  if (!cur) return send(res, 401, { error: 'Non connecté' });
  const u = cur.user;
  if (method === 'POST' && p === '/api/logout') {
    db.prepare('DELETE FROM auth_sessions WHERE token_hash = ?').run(cur.tokenHash); endCookie(res); return send(res, 200, { ok: true });
  }
  if (method === 'GET' && p === '/api/me') {
    return send(res, 200, { id: u.id, name: `${u.first_name} ${u.last_name}`.trim(), email: u.email, role: u.role, athleteId: u.athlete_id, mustChange: !!u.must_change });
  }
  if (method === 'POST' && p === '/api/password') {
    if (limited('pwd:' + u.id, 10, 15 * 60e3)) return send(res, 429, { error: 'Trop de tentatives.' });
    if (!checkPwd(String(body.current || ''), u.pwd_hash)) return send(res, 400, { error: 'Mot de passe actuel incorrect.' });
    const prob = pwdProblem(body.next, u.email); if (prob) return send(res, 400, { error: prob });
    if (checkPwd(body.next, u.pwd_hash)) return send(res, 400, { error: 'Le nouveau mot de passe doit être différent de l’actuel.' });
    db.prepare('UPDATE users SET pwd_hash = ?, must_change = 0, temp_expires = NULL WHERE id = ?').run(hashPwd(body.next), u.id);
    db.prepare('DELETE FROM auth_sessions WHERE user_id = ? AND token_hash <> ?').run(u.id, cur.tokenHash);
    audit(u.id, 'password_changed', null);
    return send(res, 200, { ok: true });
  }
  if (u.must_change) return send(res, 403, { error: 'Changement de mot de passe obligatoire.', mustChange: true });

  let m;
  if (method === 'GET' && (m = /^\/api\/c\/([a-z]+)$/.exec(p))) {
    if (!COLS.has(m[1]) && !VIRTUAL.has(m[1])) return send(res, 404, { error: 'Collection inconnue' });
    return send(res, 200, { docs: listDocs(u, m[1]) });
  }
  if ((method === 'PUT' || method === 'DELETE') && (m = /^\/api\/c\/([a-z]+)\/([^/]+)$/.exec(p))) {
    const r = method === 'PUT' ? writeDoc(u, m[1], m[2], body) : deleteDoc(u, m[1], m[2]);
    return send(res, r[0], r[0] === 200 ? { ok: true } : { error: r[1] });
  }
  if (method === 'GET' && p === '/api/users/search') {
    if (!isAdmin(u)) return send(res, 403, { error: 'Interdit' });
    const s = clean(url.searchParams.get('q') || '').toLowerCase();
    const rows = db.prepare("SELECT id,first_name,last_name FROM users WHERE role <> 'admin' ORDER BY last_name, first_name").all()
      .filter(r => !s || `${r.first_name} ${r.last_name}`.toLowerCase().includes(s)).slice(0, 10);
    return send(res, 200, { users: rows.map(r => ({ id: r.id, name: `${r.first_name} ${r.last_name}` })) });
  }
  if (method === 'POST' && p === '/api/profiles') {
    const ids = Array.isArray(body.ids) ? body.ids.slice(0, 64).map(String) : [], out = {};
    for (const id of ids) {
      const t = q.userById.get(id);
      if (t && (isAdmin(u) || t.id === u.id)) out[id] = { name: `${t.first_name} ${t.last_name}`.trim() };
    }
    return send(res, 200, { profiles: out });
  }
  if (method === 'GET' && p === '/api/mail/status') {
    if (!isAdmin(u)) return send(res, 403, { error: 'Interdit' });
    return send(res, 200, { configured: !!CFG.smtp });
  }
  if (method === 'POST' && p === '/api/mail/send') {
    if (!isAdmin(u)) return send(res, 403, { error: 'Interdit' });
    if (limited('mail:' + u.id, 30, 3600e3)) return send(res, 429, { error: 'Trop d’envois.', code: 'rate_limited' });
    const to = clean(body.to || ''), subject = clean(body.subject || '').slice(0, 200), text = String(body.body || '').slice(0, 20000);
    if (!EMAIL_RE.test(to) || !subject || !text) return send(res, 400, { error: 'Message invalide', code: 'bad_request' });
    try { await sendMail(to, subject, text, { requireSmtp: true }); audit(u.id, 'mail_sent', to); return send(res, 200, { ok: true }); }
    catch (e) {
      if (e.code === 'smtp_not_configured') return send(res, 503, { error: 'Serveur SMTP non configuré', code: 'not_configured' });
      audit(u.id, 'mail_failed', String(e.message).slice(0, 200)); return send(res, 502, { error: String(e.message).slice(0, 200), code: 'smtp_error' });
    }
  }
  return send(res, 404, { error: 'Introuvable' });
}

/* ---------- démarrage : import initial + administrateur ---------- */
function bootstrap() {
  const n = db.prepare('SELECT COUNT(*) c FROM docs').get().c;
  const dir = path.join(ROOT, 'db', 'export');
  if (n === 0 && fs.existsSync(dir)) {
    for (const col of COLS) {
      const f = path.join(dir, col + '.json'); if (!fs.existsSync(f)) continue;
      for (const d of JSON.parse(fs.readFileSync(f, 'utf8'))) {
        const { id, ...rest } = d; if (!id) continue;
        db.prepare('INSERT OR IGNORE INTO docs (col,id,athlete_id,data,updated_at) VALUES (?,?,?,?,?)').run(col, id, col === 'athletes' ? id : (rest.athleteId || null), JSON.stringify(rest), now());
      }
    }
    console.log('Données initiales importées depuis db/export.');
  }
  if (db.prepare("SELECT COUNT(*) c FROM users WHERE role = 'admin'").get().c === 0) {
    const email = clean(E.ADMIN_EMAIL || '').toLowerCase();
    if (!EMAIL_RE.test(email)) { console.error('\nAucun administrateur. Renseignez ADMIN_EMAIL (et ADMIN_FIRST, ADMIN_LAST) dans le fichier .env, puis relancez.\n'); process.exit(1); }
    const pw = tempPwd(), first = clean(E.ADMIN_FIRST || 'Admin'), last = clean(E.ADMIN_LAST || 'Coach');
    db.prepare("INSERT INTO users (id,email,first_name,last_name,pwd_hash,must_change,temp_expires,role,created_at) VALUES (?,?,?,?,?,1,?,'admin',?)")
      .run(uid(), email, first, last, hashPwd(pw), now() + CFG.tempHours * 3600e3, now());
    audit(null, 'admin_created', email);
    sendMail(email, 'Votre compte administrateur MyFitTrack', mailTemp(first, pw, 'Votre compte administrateur MyFitTrack a été créé.'))
      .then(r => console.log(r.delivered ? `Mot de passe temporaire envoyé à ${email}.` : `SMTP non configuré : mot de passe temporaire écrit dans ${r.outbox}`))
      .catch(e => console.error('E-mail administrateur non envoyé :', e.message));
  }
  db.prepare('DELETE FROM auth_sessions WHERE expires_at < ?').run(now());
}
bootstrap();
const server = http.createServer((req, res) => {
  handle(req, res).catch(e => {
    const st = e && e.status ? e.status : 500;
    if (st === 500) console.error(e);
    if (!res.headersSent) send(res, st, { error: st === 500 ? 'Erreur interne' : e.message });
  });
});
server.listen(CFG.port, CFG.host, () => {
  console.log(`MyFitTrack : ${CFG.appUrl}  (écoute sur ${CFG.host}:${CFG.port})`);
  console.log(`Base : ${CFG.db}`);
  console.log(CFG.smtp ? `SMTP : ${CFG.smtp.host}:${CFG.smtp.port} (${CFG.smtp.secure})` : 'SMTP non configuré : les e-mails sont écrits dans le dossier outbox (développement uniquement).');
  if (!CFG.cookieSecure) console.log('Attention : COOKIE_SECURE=0. En production, servez l’application en HTTPS et mettez COOKIE_SECURE=1.');
});
process.on('SIGINT', () => { server.close(); db.close(); process.exit(0); });
