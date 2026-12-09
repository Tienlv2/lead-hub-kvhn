#!/usr/bin/env node
/* Kiểm thử giao diện Thăng Long Hub v4 trên bản demo (dữ liệu giả lập, không cần server).
   Duyệt mọi trang trong NAV ở 3 cỡ màn hình, với 2 vai trò: u1 (Chỉ huy) và u2 (Sale).
   Danh sách trang lấy từ menu (nút data-go) nên đúng quyền từng vai trò. Báo lỗi JS và trang bị tràn ngang. Thoát mã 1 nếu có lỗi.
   Cách chạy (từ gốc repo):  node .claude/skills/hub-phat-trien/scripts/kiem_thu_giao_dien.js [index_4.html] [--anh thu_muc]
*/
'use strict';
const path = require('path'), fs = require('fs');
const { chromium, devices } = require('playwright');
const args = process.argv.slice(2);
const file = path.resolve(args.find(a => a.endsWith('.html')) || 'index_4.html');
const shotDir = args.includes('--anh') ? path.resolve(args[args.indexOf('--anh') + 1]) : null;
if (!fs.existsSync(file)) { console.error('Không thấy ' + file + '. Chạy node hub4/build.js trước.'); process.exit(2); }
const SIZES = [['iphone13', devices['iPhone 13']], ['820px', { viewport: { width: 820, height: 1180 } }], ['1440px', { viewport: { width: 1440, height: 900 } }]];
const ROLES = ['u1', 'u2'];
(async () => {
  const b = await chromium.launch(); let bad = 0, n = 0;
  if (shotDir) fs.mkdirSync(shotDir, { recursive: true });
  for (const [sz, opt] of SIZES) for (const uid of ROLES) {
    const ctx = await b.newContext(opt); const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await ctx.addInitScript(u => { try { sessionStorage.setItem('tlh4_uid', u); sessionStorage.setItem('tlh4_hi', '1'); } catch (e) {} }, uid);
    await p.goto('file://' + file + '#tong-quan'); await p.waitForTimeout(1500);
    const pages = await p.evaluate(() => Array.from(document.querySelectorAll('[data-go]')).map(a => a.getAttribute('data-go')).filter((v, i, s) => v && s.indexOf(v) === i));
    const list = pages.length ? pages : ['tong-quan'];
    for (const v of list) {
      errs.length = 0;
      await p.evaluate(v => { location.hash = v; }, v); await p.waitForTimeout(500);
      const ov = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      n++;
      if (errs.length || ov > 2) { bad++; console.log(`✗ ${sz} ${uid} #${v}` + (ov > 2 ? ` tràn ngang ${ov}px` : '') + (errs.length ? ' lỗi JS: ' + errs.slice(0, 2).join(' | ') : '')); }
      if (shotDir) await p.screenshot({ path: path.join(shotDir, `${sz}_${uid}_${v}.png`) });
    }
    await ctx.close();
  }
  await b.close();
  console.log(`${n} lượt trang, ${bad} lỗi.`); process.exit(bad ? 1 : 0);
})();
