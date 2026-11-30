/*
 * Thăng Long Hub v4 · gửi email qua SMTP (Gmail: smtp.gmail.com:465, App Password). Chỉ chạy ở server.js.
 * Không cần thư viện: dùng tls/net của Node. Nội dung text UTF-8, mã hóa base64.
 *   const M = require('./mailer.js'); await M.send(cfg, { to, subject, text })  -> { ok, id, err }
 * cfg: { host, port, secure (true = TLS ngay từ đầu, cổng 465), user, pass, from, fromName, timeoutMs }
 */
'use strict';
const tls = require('tls');
const net = require('net');
const crypto = require('crypto');

const b64 = s => Buffer.from(String(s), 'utf8').toString('base64');
/* bỏ CR/LF để chống chèn header */
const clean = s => String(s == null ? '' : s).replace(/[\r\n]+/g, ' ').trim();
const encWord = s => /^[\x20-\x7e]*$/.test(s) ? s : '=?UTF-8?B?' + b64(s) + '?=';
const EMAIL_RE = /^[^@\s<>"',;]+@[^@\s<>"',;]+\.[^@\s<>"',;]+$/;

function buildMessage(cfg, m, id) {
  const body = b64(String(m.text || '').replace(/\r?\n/g, '\r\n')).replace(/.{1,76}/g, '$&\r\n');
  const from = cfg.fromName ? encWord(clean(cfg.fromName)) + ' <' + cfg.from + '>' : cfg.from;
  return [
    'From: ' + from,
    'To: <' + m.to + '>',
    'Subject: ' + encWord(clean(m.subject)),
    'Date: ' + new Date().toUTCString().replace('GMT', '+0000'),
    'Message-ID: <' + id + '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    body
  ].join('\r\n');
}

/* Đọc phản hồi SMTP: chờ tới dòng "NNN " (mã 3 số + dấu cách) */
function reader(sock) {
  let buf = '', wait = null;
  const tryFlush = () => {
    if (!wait) return;
    const lines = buf.split('\r\n'); lines.pop();
    for (let i = 0; i < lines.length; i++) {
      if (/^\d{3} /.test(lines[i]) || /^\d{3}$/.test(lines[i])) {
        const text = lines.slice(0, i + 1).join('\n'); buf = buf.split('\r\n').slice(i + 1).join('\r\n');
        const w = wait; wait = null; w.ok({ code: +lines[i].slice(0, 3), text }); return;
      }
    }
  };
  sock.on('data', d => { buf += d.toString('utf8'); tryFlush(); });
  return {
    next: () => new Promise((ok, bad) => { wait = { ok, bad }; tryFlush(); }),
    fail: e => { if (wait) { const w = wait; wait = null; w.bad(e); } }
  };
}

function connect(cfg, plain) {
  return new Promise((ok, bad) => {
    const opt = { host: cfg.host, port: cfg.port, servername: cfg.host };
    const s = plain ? net.connect(opt) : tls.connect(opt);
    s.once(plain ? 'connect' : 'secureConnect', () => ok(s));
    s.once('error', bad);
  });
}

async function send(cfg, m) {
  cfg = cfg || {};
  if (!cfg.host || !cfg.user || !cfg.pass || !cfg.from) return { ok: false, err: 'Chưa cấu hình SMTP_USER, SMTP_PASS trong hub4/.env' };
  const to = clean(m && m.to).toLowerCase();
  if (!EMAIL_RE.test(to)) return { ok: false, err: 'Email nhận không hợp lệ: ' + to };
  if (!EMAIL_RE.test(cfg.from)) return { ok: false, err: 'MAIL_FROM không hợp lệ' };
  const id = crypto.randomBytes(12).toString('hex') + '@thanglonghub.local';
  let sock = null, rd = null, timer = null;
  const step = async (cmd, expect, label) => {
    if (cmd != null) sock.write(cmd + '\r\n');
    const r = await rd.next();
    if (expect.indexOf(r.code) < 0) throw new Error((label || cmd || 'SMTP') + ' → ' + r.text.slice(0, 200));
    return r;
  };
  try {
    sock = await connect(cfg, !cfg.secure && !cfg.starttls);
    rd = reader(sock);
    timer = setTimeout(() => { rd.fail(new Error('Hết thời gian chờ SMTP')); sock.destroy(); }, cfg.timeoutMs || 30000);
    sock.on('error', e => rd.fail(e));
    sock.on('close', () => rd.fail(new Error('Máy chủ SMTP đóng kết nối')));
    await step(null, [220], 'Chào máy chủ');
    await step('EHLO thanglonghub.local', [250]);
    if (cfg.starttls) {
      await step('STARTTLS', [220]);
      sock.removeAllListeners('data');
      sock = await new Promise((ok, bad) => { const t = tls.connect({ socket: sock, servername: cfg.host }, () => ok(t)); t.once('error', bad); });
      rd = reader(sock); sock.on('error', e => rd.fail(e));
      await step('EHLO thanglonghub.local', [250]);
    }
    await step('AUTH LOGIN', [334]);
    await step(b64(cfg.user), [334], 'AUTH user');
    await step(b64(cfg.pass), [235], 'AUTH (sai SMTP_USER hoặc App Password)');
    await step('MAIL FROM:<' + cfg.from + '>', [250]);
    await step('RCPT TO:<' + to + '>', [250, 251]);
    await step('DATA', [354]);
    await step(buildMessage(cfg, Object.assign({}, m, { to }), id) + '\r\n.', [250], 'Gửi nội dung');
    sock.write('QUIT\r\n');
    return { ok: true, id };
  } catch (e) {
    return { ok: false, err: e.message };
  } finally {
    clearTimeout(timer);
    if (sock) setTimeout(() => { try { sock.destroy(); } catch (e) {} }, 200);
  }
}

module.exports = { send, buildMessage, EMAIL_RE };
