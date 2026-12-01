#!/usr/bin/env node
/* Ghép web/app.html + css + lib/*.js thành 1 file ../index_4.html (chạy được trên GitHub Pages và qua server.js) */
'use strict';
const fs = require('fs'), path = require('path'), D = __dirname;
const r = f => fs.readFileSync(path.join(D, f), 'utf8');
const safe = s => s.replace(/<\/script/gi, '<\\/script');
let html = r('web/app.html')
  .replace('/*__CSS__*/', () => r('web/app.css'))
  .replace('/*__CORE__*/', () => safe(r('lib/core.js')))
  .replace('/*__KB__*/', () => safe(r('lib/kb.js')))
  .replace('/*__ENGINE__*/', () => safe(r('lib/engine.js')))
  .replace('/*__MOCK__*/', () => safe(r('lib/mock.js')))
  .replace('/*__VISUAL__*/', () => safe(r('../assets_v4/dw-visual.js')))
  .replace('/*__SVISUAL__*/', () => safe(r('../assets_v4/slide-visual.js')))
  .replace('/*__APP__*/', () => safe(r('web/app.js')));
fs.writeFileSync(path.join(D, '..', 'index_4.html'), html);
console.log('index_4.html: ' + (html.length / 1024).toFixed(0) + ' KB');
