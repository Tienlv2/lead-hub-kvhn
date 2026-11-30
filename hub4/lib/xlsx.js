/* Đọc .xlsx / .csv không cần thư viện ngoài (chỉ dùng zlib có sẵn của Node). */
'use strict';
const zlib = require('zlib');
const { isLeadHeader } = require('./core.js');
/* dòng tiêu đề: có CUS_ID (khách BTC) hoặc có cột Phone/Số điện thoại (lead mới) */
const isCus = v => String(v == null ? '' : v).trim().toUpperCase() === 'CUS_ID';
const headKind = r => !r ? null : r.some(isCus) ? 'cus' : r.some(v => v != null && isLeadHeader(v)) ? 'lead' : null;

function unzip(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 70000); i--) if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('Không phải file .xlsx hợp lệ');
  const n = buf.readUInt16LE(eocd + 10), off = buf.readUInt32LE(eocd + 16), files = {};
  let p = off;
  for (let i = 0; i < n; i++) {
    const method = buf.readUInt16LE(p + 10), csize = buf.readUInt32LE(p + 20), nl = buf.readUInt16LE(p + 28), el = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32), lo = buf.readUInt32LE(p + 42);
    const name = buf.slice(p + 46, p + 46 + nl).toString('utf8');
    const lnl = buf.readUInt16LE(lo + 26), lel = buf.readUInt16LE(lo + 28), start = lo + 30 + lnl + lel;
    const raw = buf.slice(start, start + csize);
    files[name] = () => method === 0 ? raw : zlib.inflateRawSync(raw);
    p += 46 + nl + el + cl;
  }
  return files;
}
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
function dec(s) { return s.replace(/&(#x?[0-9a-fA-F]+|\w+);/g, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : (ENT[e] || m)); }
function colIdx(ref) { const l = ref.replace(/\d+/g, ''); let n = 0; for (const ch of l) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; }

function readXlsx(buf, prefer, opt) {
  opt = opt || {}; const keep = opt.keep || (() => true);
  const f = unzip(buf), txt = k => f[k] ? f[k]().toString('utf8') : '';
  const ss = [];
  const sst = txt('xl/sharedStrings.xml');
  (sst.match(/<si>[\s\S]*?<\/si>/g) || []).forEach(si => { ss.push(dec((si.match(/<t[^>]*>([\s\S]*?)<\/t>/g) || []).map(t => t.replace(/<t[^>]*>|<\/t>/g, '')).join(''))); });
  const wb = txt('xl/workbook.xml'), rels = txt('xl/_rels/workbook.xml.rels');
  const sheets = [...wb.matchAll(/<sheet[^>]*name="([^"]+)"[^>]*r:id="([^"]+)"/g)].map(m => {
    const rel = new RegExp('Id="' + m[2] + '"[^>]*Target="([^"]+)"').exec(rels) || new RegExp('Target="([^"]+)"[^>]*Id="' + m[2] + '"').exec(rels);
    return { name: dec(m[1]), path: rel ? 'xl/' + rel[1].replace(/^\/?xl\//, '') : null };
  });
  const parse = path => {
    const x = txt(path), rows = [];
    (x.match(/<row[\s\S]*?<\/row>/g) || []).forEach(r => {
      const row = [];
      (r.match(/<c [^>]*?(\/>|>[\s\S]*?<\/c>)/g) || []).forEach(c => {
        const ref = (/r="([A-Z]+\d+)"/.exec(c) || [])[1], t = (/ t="(\w+)"/.exec(c) || [])[1];
        let v = (/<v>([\s\S]*?)<\/v>/.exec(c) || [])[1];
        if (t === 's') v = ss[+v]; else if (t === 'inlineStr') v = dec(((/<t[^>]*>([\s\S]*?)<\/t>/.exec(c) || [])[1] || '')); else if (v != null) v = dec(v);
        if (ref) row[colIdx(ref)] = v;
      });
      rows.push(row);
    });
    return rows;
  };
  let best = null;
  for (const sh of sheets) {
    if (!sh.path) continue;
    const rows = parse(sh.path); let hi;
    if (opt.isHead) hi = rows.findIndex(r => r && opt.isHead(r));
    else { hi = rows.findIndex(r => headKind(r) === 'cus'); if (hi < 0) hi = rows.findIndex(r => headKind(r) === 'lead'); }
    if (hi < 0) continue;
    const cand = { sheet: sh.name, rows, hi, lead: headKind(rows[hi]) === 'lead' };
    if (prefer && sh.name === prefer) { best = cand; break; }
    if (!best || (best.lead && !cand.lead) || (best.lead === cand.lead && rows.length - hi > best.rows.length - best.hi)) best = cand;
  }
  if (!best) throw new Error(opt.what ? 'Không tìm thấy sheet có ' + opt.what : 'Không tìm thấy sheet có cột CUS_ID (khách BTC) hoặc cột Phone/Số điện thoại (lead mới)');
  const head = best.rows[best.hi].map(h => String(h == null ? '' : h).trim()), pk = opt.isHead ? null : best.lead ? head.find(h => isLeadHeader(h)) : 'CUS_ID';
  const out = [];
  for (let i = best.hi + 1; i < best.rows.length; i++) {
    const r = best.rows[i]; if (!r) continue; const o = {}; let any = false;
    head.forEach((h, j) => { if (!h) return; const v = r[j]; o[h] = v == null ? '' : v; if (v != null && v !== '') any = true; });
    if (any && (opt.isHead ? keep(o) : String(o[pk] || '').trim())) out.push(o);
  }
  return { sheet: best.sheet, rows: out, lead: best.lead };
}

function readCsv(text, opt) {
  opt = opt || {}; const keep = opt.keep || (() => true);
  const first = (text.split(/\r?\n/).find(l => l.trim()) || ''), sep = (first.match(/\t/g) || []).length > (first.match(/,/g) || []).length ? '\t' : (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : ',';
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
    else if (ch === '"') q = true; else if (ch === sep) { row.push(cur); cur = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; } else cur += ch;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  if (opt.isHead) {
    const hi = rows.findIndex(r => opt.isHead(r));
    if (hi < 0) throw new Error(opt.what ? 'File không có ' + opt.what : 'CSV không có cột CUS_ID');
    const head = rows[hi].map(h => h.trim());
    return { sheet: 'csv', rows: rows.slice(hi + 1).filter(r => r.some(v => String(v).trim())).map(r => { const o = {}; head.forEach((h, j) => { if (h) o[h] = r[j] == null ? '' : r[j]; }); return o; }).filter(keep) };
  }
  let hi = rows.findIndex(r => headKind(r) === 'cus'); if (hi < 0) hi = rows.findIndex(r => headKind(r) === 'lead');
  if (hi < 0) throw new Error('CSV không có cột CUS_ID (khách BTC) hoặc cột Phone/Số điện thoại (lead mới)');
  const head = rows[hi].map(h => h.trim()), lead = headKind(rows[hi]) === 'lead', pk = lead ? head.find(h => isLeadHeader(h)) : 'CUS_ID';
  return { sheet: 'csv', lead, rows: rows.slice(hi + 1).filter(r => r.length > 1).map(r => { const o = {}; head.forEach((h, j) => { if (h) o[h] = r[j] == null ? '' : r[j]; }); return o; }).filter(o => String(o[pk] || '').trim()) };
}

/* opt: { isHead(row), keep(obj), what } để đọc file không theo mẫu BTC (lead ngoài, đơn hàng) */
function readAny(buf, name, opt) {
  if (/\.(csv|tsv|txt)$/i.test(name || '') || buf.slice(0, 2).toString() !== 'PK') {
    /* Facebook Lead Ads hay xuất CSV dạng UTF-16 (BOM FF FE) phân cách tab */
    const text = buf[0] === 0xFF && buf[1] === 0xFE ? buf.slice(2).toString('utf16le') : buf.toString('utf8').replace(/^\uFEFF/, '');
    return readCsv(text, opt);
  }
  return readXlsx(buf, 'sample_data', opt);
}
module.exports = { readXlsx, readCsv, readAny };
