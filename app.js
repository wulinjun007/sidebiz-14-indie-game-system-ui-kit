/* System UI Kit — static app: SVG wireframes, view router, screen library, playable demo, doc generator, benchmarks, references, dossier */
(function () {
'use strict';

var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var S = window.SYS || {};
var D = window.SITE || {};
var PAGES = S.pages || [];
var PG = {};
PAGES.forEach(function (p) { PG[p.id] = p; });
var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
function reduced() { return !!(RM && RM.matches); }
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function fmtStars(n) {
  n = Number(n) || 0;
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  return String(n);
}
function fmtNum(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function li(arr) { return (arr || []).map(function (x) { return '<li>' + x + '</li>'; }).join(''); }

/* ============================================================
   WIREFRAME RENDERER · everything is drawn from code, no bitmaps
   ============================================================ */
var C = {
  bg: '#F5F5F7', white: '#FFFFFF', ink: '#1D1D1F', ink2: '#6E6E73', line: '#D9D9DE',
  soft: '#EAEAEE', accent: '#FF5A1F', accentInk: '#B83708', accentSoft: '#FFE9DF',
  green: '#248A3D', greenSoft: '#EAF6EE'
};
var wfSeq = 0;

function textW(s, fs) {
  var w = 0;
  String(s).split('').forEach(function (ch) {
    if (/[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF\u3000-\u303F]/.test(ch)) w += fs;
    else if (ch === ' ') w += fs * .32;
    else w += fs * .56;
  });
  return w;
}
function tx(x, y, s, o) {
  o = o || {};
  var fs = o.fs || 15, c = o.c || C.ink, w = o.w || 400, a = o.a || 'start';
  return '<text x="' + x + '" y="' + y + '" font-size="' + fs + '" font-weight="' + w + '" fill="' + c + '"' +
    (a !== 'start' ? ' text-anchor="' + a + '"' : '') +
    (o.mono ? ' font-family="ui-monospace,SFMono-Regular,Menlo,monospace"' : '') +
    (o.ls ? ' letter-spacing="' + o.ls + '"' : '') + '>' + esc(s) + '</text>';
}
function rr(x, y, w, h, o) {
  o = o || {};
  return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (o.r == null ? 10 : o.r) + '" fill="' + (o.fill || 'none') + '"' +
    (o.stroke ? ' stroke="' + o.stroke + '" stroke-width="' + (o.sw || 1.2) + '"' : '') +
    (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') +
    (o.op != null ? ' opacity="' + o.op + '"' : '') +
    (o.cls ? ' class="' + o.cls + '"' : '') + '/>';
}
function ring(x, y, w, h, r) { return rr(x - 4, y - 4, w + 8, h + 8, { r: (r || 10) + 4, stroke: C.accent, sw: 2.6, cls: 'wf-focus' }); }
function shadow(x, y, w, h, r) { return rr(x, y + 5, w, h, { r: r || 14, fill: '#000', op: .07 }); }
function pill(t, x, y, w, h, bg, fg, fs, stroke) {
  fs = fs || 11.5;
  return rr(x, y, w, h, { r: h / 2, fill: bg, stroke: stroke || '' }) + tx(x + w / 2, y + h / 2 + fs * .35, t, { fs: fs, c: fg, a: 'middle', w: 600 });
}
function starPath(cx, cy, ro, ri) {
  var p = '';
  for (var i = 0; i < 10; i++) {
    var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? ri : ro;
    p += (i ? 'L' : 'M') + (cx + Math.cos(a) * r).toFixed(1) + ' ' + (cy + Math.sin(a) * r).toFixed(1);
  }
  return p + 'Z';
}
function cleanPrompt(s) {
  return String(s).replace(/Ⓐ/g, 'A').replace(/Ⓑ/g, 'B').replace(/Ⓧ/g, 'X').replace(/Ⓨ/g, 'Y').replace(/✛/g, '＋').replace(/\s+/g, ' ').trim();
}
function hintBar(text) {
  var t = cleanPrompt(text);
  var w = Math.min(440, Math.ceil(textW(t, 11.5)) + 30), x = 640 - w - 16, y = 324;
  return rr(x, y, w, 24, { r: 12, fill: '#FFFFFF', stroke: '#E1E1E6', op: .95 }) + tx(x + w / 2, y + 16, t, { fs: 11.5, c: C.ink2, a: 'middle', w: 500 });
}
function wfButton(x, y, w, h, label, focus, fs) {
  fs = fs || (h <= 36 ? 18 : 19);
  var s = '';
  if (focus) s += ring(x, y, w, h, 9);
  s += rr(x, y, w, h, { r: 9, fill: focus ? C.ink : C.white, stroke: focus ? C.ink : C.line });
  s += tx(x + 14, y + h / 2 + fs * .35, label, { fs: fs, c: focus ? '#F5F5F7' : C.ink, w: focus ? 600 : 500 });
  if (focus) s += tx(x + w - 15, y + h / 2 + fs * .35, '›', { fs: fs + 2, c: C.accent, a: 'end', w: 700 });
  return s;
}
function itemGlyph(i, cx, cy, col) {
  var t = i % 5;
  if (t === 0) return '<path d="M' + (cx - 8) + ' ' + (cy + 8) + ' L' + (cx + 8) + ' ' + (cy - 8) + ' M' + (cx + 4) + ' ' + (cy - 8) + ' h4 v4 M' + (cx - 8) + ' ' + (cy + 8) + ' l-3 4 M' + (cx - 10) + ' ' + (cy + 6) + ' l4 4" stroke="' + col + '" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  if (t === 1) return '<path d="M' + (cx - 3) + ' ' + (cy - 9) + ' h6 v5 c4 2 7 6 7 10 a8 8 0 0 1 -20 0 c0 -4 3 -8 7 -10 Z" fill="none" stroke="' + col + '" stroke-width="2" stroke-linejoin="round"/><path d="M' + (cx - 5) + ' ' + (cy + 3) + ' h10" stroke="' + col + '" stroke-width="2"/>';
  if (t === 2) return '<path d="M' + cx + ' ' + (cy - 10) + ' l10 4 v7 c0 6 -5 9 -10 11 c-5 -2 -10 -5 -10 -11 v-7 Z" fill="none" stroke="' + col + '" stroke-width="2" stroke-linejoin="round"/><path d="M' + cx + ' ' + (cy - 4) + ' v8" stroke="' + col + '" stroke-width="2"/>';
  if (t === 3) return '<path d="M' + cx + ' ' + (cy - 10) + ' l9 10 l-9 10 l-9 -10 Z" fill="none" stroke="' + col + '" stroke-width="2" stroke-linejoin="round"/>';
  return '<circle cx="' + (cx - 3) + '" cy="' + (cy - 5) + '" r="5" fill="none" stroke="' + col + '" stroke-width="2"/><path d="M' + (cx + 1) + ' ' + (cy - 1) + ' l8 8 M' + (cx + 7) + ' ' + (cy + 5) + ' l2 2 M' + (cx + 9) + ' ' + (cy + 3) + ' l-2 2" stroke="' + col + '" stroke-width="2" stroke-linecap="round"/>';
}

function sceneArt(id, x, y, w, h) {
  var cp = id + '-clip', sky = id + '-sky';
  var s = '<defs><clipPath id="' + cp + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="14"/></clipPath>' +
    '<linearGradient id="' + sky + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ECEEF4"/><stop offset="1" stop-color="#FBF1EB"/></linearGradient></defs>';
  s += '<g clip-path="url(#' + cp + ')">';
  s += rr(x, y, w, h, { r: 0, fill: 'url(#' + sky + ')' });
  var cx = x + w * .72, cy = y + h * .27, r = w * .145;
  s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 1.55) + '" fill="none" stroke="#fff" stroke-opacity=".65"/>';
  s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#FFD6C3"/>';
  s += rr(x + w * .08, y + h * .17, w * .24, h * .045, { r: 6, fill: '#fff', op: .75 }) + rr(x + w * .49, y + h * .12, w * .16, h * .04, { r: 5, fill: '#fff', op: .6 });
  s += '<path d="M' + x + ' ' + (y + h * .72) + ' Q' + (x + w * .2) + ' ' + (y + h * .5) + ' ' + (x + w * .44) + ' ' + (y + h * .69) + ' T' + (x + w) + ' ' + (y + h * .62) + ' L' + (x + w) + ' ' + (y + h) + ' L' + x + ' ' + (y + h) + ' Z" fill="#D9DDE7"/>';
  s += '<path d="M' + x + ' ' + (y + h * .83) + ' Q' + (x + w * .28) + ' ' + (y + h * .67) + ' ' + (x + w * .55) + ' ' + (y + h * .81) + ' T' + (x + w) + ' ' + (y + h * .75) + ' L' + (x + w) + ' ' + (y + h) + ' L' + x + ' ' + (y + h) + ' Z" fill="#C5CAD6"/>';
  var lx = x + w * .27, base = y + h * .86, top = y + h * .36, hw = w * .046;
  s += '<path d="M' + (lx + 4) + ' ' + (top + 28) + ' L' + (lx + w * .42) + ' ' + (top - 4) + ' L' + (lx + w * .42) + ' ' + (top + 44) + ' Z" fill="#FFD6C3" opacity=".28"/>';
  s += '<path d="M' + (lx + 4) + ' ' + (top + 28) + ' L' + (lx - w * .42) + ' ' + (top - 4) + ' L' + (lx - w * .42) + ' ' + (top + 44) + ' Z" fill="#FFD6C3" opacity=".28"/>';
  s += '<path d="M' + (lx - hw) + ' ' + base + ' L' + (lx - hw * .72) + ' ' + (top + 10) + ' L' + (lx + hw * .72) + ' ' + (top + 10) + ' L' + (lx + hw) + ' ' + base + ' Z" fill="#fff" stroke="#1D1D1F" stroke-width="1.5"/>';
  s += rr(lx - hw * .9, base - h * .19, hw * 1.8, h * .085, { r: 1, fill: '#1D1D1F' });
  s += rr(lx - hw * .8, top + 30, hw * 1.6, h * .055, { r: 1, fill: '#1D1D1F' });
  s += '<rect x="' + (lx - 4) + '" y="' + (top + 15) + '" width="8" height="10" rx="2" fill="#FFD6C3" stroke="#1D1D1F" stroke-width="1.2"/>';
  s += rr(lx - hw - 3, top + 7, hw * 2 + 6, 6, { r: 2, fill: '#1D1D1F' });
  s += '<path d="M' + (lx - hw - 4) + ' ' + (top + 8) + ' L' + lx + ' ' + (top - 3) + ' L' + (lx + hw + 4) + ' ' + (top + 8) + ' Z" fill="' + C.accent + '" stroke="#1D1D1F" stroke-width="1.2" stroke-linejoin="round"/>';
  s += '<path d="M' + (x + w * .05) + ' ' + (y + h * .93) + ' q' + (w * .08) + ' -' + (h * .03) + ' ' + (w * .16) + ' 0 t' + (w * .16) + ' 0" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.4"/>';
  s += '</g>' + rr(x, y, w, h, { r: 14, stroke: '#E1E1E6' });
  return s;
}

function drawFocus() {
  var s = '';
  s += tx(40, 34, 'FOCUS NAVIGATION / 全局规则', { fs: 9.5, c: C.ink2, mono: true, ls: 1 });
  s += pill('1 个焦点', 536, 24, 80, 24, C.accentSoft, C.accentInk, 10.5);
  s += rr(40, 58, 170, 210, { r: 14, fill: '#fff', stroke: '#E1E1E6' });
  s += tx(56, 82, '列表区', { fs: 12, c: C.ink2, w: 600 });
  var items = [['继续游戏', 96], ['新游戏', 146], ['设置', 196]];
  items.forEach(function (it, i) {
    var label = it[0], y = it[1];
    if (i === 0) {
      s += ring(56, y, 138, 38, 9);
      s += rr(56, y, 138, 38, { r: 9, fill: C.ink, stroke: C.ink });
      s += tx(70, y + 19 + 18 * .35, label, { fs: 18, c: '#F5F5F7', w: 600 });
      s += tx(182, y + 19 + 18 * .35, '›', { fs: 20, c: C.accent, a: 'end', w: 700 });
    } else {
      s += rr(56, y, 138, 38, { r: 9, fill: '#fff', stroke: C.line });
      s += tx(70, y + 19 + 18 * .35, label, { fs: 18, c: C.ink, w: 500 });
    }
  });
  s += '<path d="M204 115 H222" stroke="' + C.accent + '" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M218 110 l5 5 l-5 5" stroke="' + C.accent + '" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  s += rr(228, 58, 176, 146, { r: 14, fill: '#fff', stroke: '#E1E1E6' });
  s += tx(244, 82, '详情', { fs: 12, c: C.ink2, w: 600 });
  s += rr(244, 96, 144, 56, { r: 9, fill: C.soft });
  s += '<path d="M270 140 L300 110 M294 110 h10 v10 M270 140 l-7 10 M262 138 l10 10" stroke="' + C.ink2 + '" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  s += rr(244, 166, 100, 7, { r: 3.5, fill: C.soft }) + rr(244, 180, 72, 7, { r: 3.5, fill: C.soft });
  s += rr(228, 218, 176, 52, { r: 12, fill: C.accentSoft, stroke: '#FFD2C0' });
  s += tx(244, 240, '焦点记忆', { fs: 14, c: C.accentInk, w: 600 }) + tx(244, 258, '回来仍落在这一项', { fs: 11, c: C.ink2 });
  var rules = [['01', '方向键 · 邻接', '按几何位置移动'], ['02', '越界 · 停住', '不循环、不跳走'], ['03', '返回 · 最上层', '弹窗 › 子页 › 页面']];
  rules.forEach(function (r, i) {
    var y = 58 + i * 66;
    s += rr(424, y, 192, 58, { r: 12, fill: '#fff', stroke: '#E1E1E6' });
    s += tx(438, y + 22, r[0], { fs: 9.5, c: C.accent, mono: true, w: 600 });
    s += tx(460, y + 22, r[1], { fs: 14.5, c: C.ink, w: 600 });
    s += tx(438, y + 42, r[2], { fs: 11.5, c: C.ink2 });
  });
  s += rr(424, 258, 192, 48, { r: 12, fill: C.ink, stroke: C.ink });
  s += tx(440, 278, '输入所有权', { fs: 13.5, c: '#F5F5F7', w: 600 }) + tx(440, 295, '一次返回只处理最上层', { fs: 10.5, c: '#B8B8BE' });
  s += hintBar('方向键移动 · Enter 确认 · Esc 返回');
  return s;
}

function drawL10n(id) {
  var s = '';
  s += tx(40, 34, 'L10N / PSEUDO-LOCALIZATION', { fs: 9.5, c: C.ink2, mono: true, ls: 1 });
  s += rr(40, 64, 248, 44, { r: 9, fill: '#fff', stroke: C.line }) + tx(56, 64 + 22 + 17 * .35, 'Continue', { fs: 17, c: C.ink, w: 500 });
  s += pill('适配', 224, 74, 50, 24, C.greenSoft, C.green, 10.5);
  s += ring(40, 120, 248, 44, 9) + rr(40, 120, 248, 44, { r: 9, fill: C.ink, stroke: C.ink });
  s += '<defs><clipPath id="' + id + '-pclip"><rect x="54" y="124" width="196" height="36"/></clipPath></defs>';
  s += '<g clip-path="url(#' + id + '-pclip)">' + tx(56, 120 + 22 + 17 * .35, 'Ƈǿǿƞŧīƞŭŭḗḗḗ Ḡḁḿḗḗḗ', { fs: 17, c: '#F5F5F7', w: 600 }) + '</g>';
  s += rr(40, 176, 248, 44, { r: 9, fill: '#fff', stroke: C.line }) + tx(56, 176 + 22 + 17 * .35, 'Confirm Purch…', { fs: 17, c: C.ink, w: 500 });
  s += pill('截断', 224, 186, 50, 24, C.accentSoft, C.accentInk, 10.5);
  s += tx(40, 248, '按中文宽度定死按钮 → 3 个里 2 个放不下', { fs: 11.5, c: C.ink2 });
  s += shadow(320, 54, 280, 232, 14) + rr(320, 54, 280, 232, { r: 14, fill: '#fff', stroke: '#E1E1E6' });
  s += tx(340, 82, '25 条系统 UI 文案', { fs: 14, c: C.ink, w: 600 }) + tx(340, 100, '溢出条数 · 越少越好', { fs: 10.5, c: C.ink2 });
  var rows = [['中文', 0, false], ['英文', 6, false], ['伪本地化', 13, true], ['允许两行', 2, false]];
  rows.forEach(function (r, i) {
    var y = 124 + i * 34, val = r[1], hot = r[2];
    s += tx(340, y + 4, r[0], { fs: 12.5, c: hot ? C.accentInk : C.ink, w: hot ? 600 : 500 });
    s += rr(414, y - 4, 112, 7, { r: 3.5, fill: C.soft });
    if (val > 0) s += rr(414, y - 4, 112 * (val / 25), 7, { r: 3.5, fill: hot ? C.accent : C.ink2 });
    s += tx(582, y + 5, String(val), { fs: 12, c: hot ? C.accentInk : C.ink, w: 600, a: 'end', mono: true });
  });
  s += tx(340, 264, '伪本地化字符数平均 ×1.28', { fs: 10.5, c: C.ink2 });
  s += hintBar('两行后 13 → 2 · 换行优先于缩字');
  return s;
}

function drawTutorial(id) {
  var s = '<defs><linearGradient id="' + id + '-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEF0F6"/><stop offset="1" stop-color="#FAF1EB"/></linearGradient></defs>';
  s += rr(0, 0, 640, 360, { r: 0, fill: 'url(#' + id + '-sky)' });
  s += rr(400, 54, 90, 16, { r: 8, fill: '#fff', op: .75 }) + rr(470, 74, 56, 12, { r: 6, fill: '#fff', op: .6 });
  s += '<path d="M0 228 Q90 168 190 214 T400 198 T640 208 L640 360 L0 360 Z" fill="#DDE1EA"/>';
  s += rr(0, 262, 236, 98, { r: 0, fill: '#C3C8D4' });
  s += rr(356, 252, 284, 108, { r: 0, fill: '#C3C8D4' });
  s += rr(236, 290, 120, 70, { r: 0, fill: '#AEB5C3', op: .35 });
  s += '<path d="M0 262 H228 L246 270 V360 H0 Z" fill="#C3C8D4"/><path d="M360 252 H640 V360 H344 Z" fill="#C3C8D4"/>';
  s += '<path d="M118 306 C 178 300, 196 276, 236 268" fill="none" stroke="' + C.accent + '" stroke-width="2.4" stroke-dasharray="2 8" stroke-linecap="round"/>';
  s += '<path d="M266 262 Q 330 150 428 238" fill="none" stroke="' + C.accent + '" stroke-width="2.6" stroke-dasharray="5 7" stroke-linecap="round"/>';
  s += '<circle cx="118" cy="292" r="11" fill="' + C.ink + '"/><circle cx="118" cy="276" r="7" fill="' + C.ink + '"/>';
  s += rr(420, 194, 130, 92, { r: 14, fill: 'rgba(255,90,31,.08)', stroke: C.accent, sw: 2.6, dash: '6 5', cls: 'wf-focus' });
  s += '<circle cx="485" cy="240" r="22" fill="#fff" stroke="#1D1D1F" stroke-width="1.6"/><path d="M485 228 l6 12 l-6 12 l-6 -12 Z" fill="' + C.accent + '"/>';
  s += tx(485, 274, '冲刺目标', { fs: 11.5, c: C.accentInk, a: 'middle', w: 600 });
  s += shadow(104, 82, 196, 64, 13) + rr(104, 82, 196, 64, { r: 13, fill: '#fff', stroke: '#E1E1E6' });
  s += tx(122, 110, '按 R 冲刺', { fs: 19, c: C.ink, w: 600 }) + tx(122, 131, '靠近断桥时按下', { fs: 11.5, c: C.ink2 });
  s += '<path d="M224 146 C 300 160, 360 190, 418 232" fill="none" stroke="#1D1D1F" stroke-opacity=".28" stroke-width="1.4" stroke-dasharray="3 5"/><circle cx="418" cy="232" r="3.5" fill="' + C.accent + '"/>';
  s += rr(24, 22, 132, 28, { r: 14, fill: '#fff', stroke: '#E1E1E6' }) + tx(90, 22 + 14 + 11.5 * .35, '新手引导 · 1 / 3', { fs: 11.5, c: C.ink2, a: 'middle', w: 600 });
  s += pill('可跳过', 538, 22, 78, 28, C.accentSoft, C.accentInk, 11.5);
  s += tx(24, 340, '跳过：B', { fs: 12.5, c: C.ink2, w: 500 });
  s += hintBar('做到即关闭 · 可回看');
  return s;
}

function wireframe(p) {
  var id = 'wf' + (++wfSeq);
  var body = '';
  if (p.id === 'focus') body = drawFocus();
  else if (p.id === 'l10n') body = drawL10n(id);
  else if (p.id === 'tutorial') body = drawTutorial(id);
  else {
    var prompt = '';
    (p.wf || []).forEach(function (w) {
      var k = w[0], i;
      if (k === 'logo') {
        var lx = w[1] * 2, ly = w[2] * 2;
        body += rr(lx, ly, 26, 26, { r: 7, fill: C.accent });
        body += '<path d="M' + (lx + 13) + ' ' + (ly + 6) + ' l7 7 l-7 7 l-7 -7 Z" fill="#fff"/>';
        body += tx(lx + 34, ly + 15, 'TIDELINE', { fs: 21, c: C.ink, w: 700, ls: 2.2 });
        body += tx(lx + 34, ly + 31, 'SYSTEM MENU / 01', { fs: 8.5, c: C.ink2, mono: true, ls: 1.4 });
      } else if (k === 'art') {
        body += sceneArt(id, w[1] * 2, w[2] * 2, w[3] * 2, w[4] * 2);
      } else if (k === 'btn') {
        var bh = w[4] * 2;
        body += wfButton(w[1] * 2, w[2] * 2, w[3] * 2, bh, w[5], !!w[6], bh <= 36 ? 18 : 20);
      } else if (k === 'prompt') {
        prompt = w[3];
      } else if (k === 'tabs') {
        var x0 = w[1] * 2, y0 = 20;
        var widths = w[3].map(function (t) { return Math.ceil(textW(t, 16)) + 26; });
        var total = widths.reduce(function (a, b) { return a + b; }, 0) + 4 * (w[3].length - 1) + 8;
        body += rr(x0, y0, total, 40, { r: 11, fill: C.soft });
        var cx0 = x0 + 4;
        w[3].forEach(function (t, idx) {
          var on = idx === w[4];
          if (on) body += rr(cx0, y0 + 4, widths[idx], 32, { r: 8, fill: C.ink, stroke: C.ink });
          body += tx(cx0 + widths[idx] / 2, y0 + 20 + 16 * .35, t, { fs: 16, c: on ? '#F5F5F7' : C.ink2, a: 'middle', w: on ? 600 : 500 });
          cx0 += widths[idx] + 4;
        });
      } else if (k === 'row') {
        var ry = w[2] * 2, val = w[4], on = !!w[5];
        if (on) body += ring(24, ry, 592, 42, 10);
        body += rr(24, ry, 592, 42, { r: 10, fill: '#fff', stroke: '#E1E1E6' });
        body += tx(40, ry + 21 + 17 * .35, w[3], { fs: 17, c: C.ink, w: on ? 600 : 500 });
        body += rr(344, ry + 18, 186, 6, { r: 3, fill: C.soft });
        body += rr(344, ry + 18, 186 * val, 6, { r: 3, fill: on ? C.accent : C.ink2 });
        body += '<circle cx="' + (344 + 186 * val) + '" cy="' + (ry + 21) + '" r="7" fill="#fff" stroke="' + (on ? C.accent : C.ink) + '" stroke-width="2.2"/>';
        body += tx(616, ry + 25, Math.round(val * 100) + '%', { fs: 11, c: C.ink2, a: 'end', mono: true });
      } else if (k === 'dim') {
        body += rr(0, 0, 640, 360, { r: 0, fill: '#0A0A0E', op: .48 });
      } else if (k === 'panel') {
        var px = w[1] * 2, py = w[2] * 2, pw = w[3] * 2, ph = w[4] * 2;
        if (p.id === 'quest') { px = 310; py = 80; pw = 306; ph = 184; }
        body += shadow(px, py, pw, ph, 14) + rr(px, py, pw, ph, { r: 14, fill: '#fff', stroke: '#E1E1E6' });
      } else if (k === 'text') {
        var t = w[3];
        if (p.id === 'shop' && t.indexOf('金币') >= 0) {
          body += rr(24, 36, 128, 32, { r: 16, fill: '#fff', stroke: '#E1E1E6' });
          body += '<circle cx="42" cy="52" r="7" fill="' + C.accent + '"/>' + tx(56, 52 + 12.5 * .35, t, { fs: 12.5, c: C.ink, w: 600 });
        } else if (p.id === 'pause') {
          body += tx(208, 286, t, { fs: 11.5, c: C.ink2 });
        } else if (p.id === 'inventory') {
          body += tx(408, 116, t, { fs: 17, c: C.ink, w: 600 });
        } else if (p.id === 'quest') {
          body += tx(326, 112, t, { fs: 15.5, c: C.ink, w: 600 });
        } else if (p.id === 'achieve') {
          body += tx(24, 48, t, { fs: 16, c: C.ink, w: 600 });
        } else {
          body += tx(w[1] * 2, w[2] * 2, t, { fs: 14.5, c: C.ink });
        }
      } else if (k === 'grid') {
        var gx, gy, gc, gr, cs, gp, gf;
        if (p.id === 'inventory') {
          gx = 24; gy = 80; gc = 5; gr = 3; cs = 52; gp = 8; gf = 7;
          for (var r0 = 0; r0 < gr; r0++) for (var c0 = 0; c0 < gc; c0++) {
            var ii = r0 * gc + c0, cx1 = gx + c0 * (cs + gp), cy1 = gy + r0 * (cs + gp), foc = ii === gf;
            if (foc) body += ring(cx1, cy1, cs, cs, 10);
            body += rr(cx1, cy1, cs, cs, { r: 10, fill: foc ? C.ink : '#fff', stroke: foc ? C.ink : '#E1E1E6' });
            body += itemGlyph(ii, cx1 + cs / 2, cy1 + cs / 2, foc ? '#FFB291' : C.ink2);
          }
        } else if (p.id === 'achieve') {
          gx = 132; gy = 80; gc = 6; gr = 3; cs = 56; gp = 8; gf = 4;
          for (var r1 = 0; r1 < gr; r1++) for (var c1 = 0; c1 < gc; c1++) {
            var jj = r1 * gc + c1, x1 = gx + c1 * (cs + gp), y1 = gy + r1 * (cs + gp), foc1 = jj === gf, unlocked = jj < 12;
            if (foc1) body += ring(x1, y1, cs, cs, 10);
            if (unlocked) {
              body += rr(x1, y1, cs, cs, { r: 10, fill: foc1 ? C.ink : '#E8E8ED', stroke: foc1 ? C.ink : 'none' });
              body += '<path d="' + starPath(x1 + cs / 2, y1 + cs / 2, 10, 4.4) + '" fill="' + (foc1 ? '#FF8A5C' : C.ink2) + '"/>';
            } else {
              body += rr(x1, y1, cs, cs, { r: 10, fill: '#F5F5F7', stroke: '#C9C9D0', dash: '4 4' });
              body += '<circle cx="' + (x1 + cs / 2) + '" cy="' + (y1 + cs / 2 - 2) + '" r="5" fill="none" stroke="#A5A5AC" stroke-width="2"/><path d="M' + (x1 + cs / 2 - 5) + ' ' + (y1 + cs / 2 + 9) + ' h10" stroke="#A5A5AC" stroke-width="2" stroke-linecap="round"/>';
            }
          }
        }
      } else if (k === 'lines') {
        var lx1 = w[1] * 2, ly1 = w[2] * 2, lw = w[3] * 2, ln = w[4];
        for (var j = 0; j < ln; j++) body += rr(lx1, ly1 + j * 17, lw * (j === ln - 1 ? .62 : 1), 8, { r: 4, fill: '#E7E7EC' });
      } else if (k === 'list') {
        var lx2 = w[1] * 2, ly2 = p.id === 'shop' ? 80 : w[2] * 2, rw = p.id === 'quest' ? 276 : 348;
        w[3].forEach(function (label, idx) {
          var yy = ly2 + idx * 46, on = idx === w[4];
          if (on) body += ring(lx2, yy, rw, 40, 10);
          body += rr(lx2, yy, rw, 40, { r: 10, fill: on ? C.ink : '#fff', stroke: on ? C.ink : C.line });
          body += tx(lx2 + 14, yy + 20 + 16.5 * .35, label, { fs: 16.5, c: on ? '#F5F5F7' : C.ink, w: on ? 600 : 500 });
          if (on) body += tx(lx2 + rw - 14, yy + 20 + 16.5 * .35, '›', { fs: 18, c: C.accent, a: 'end', w: 700 });
        });
      } else if (k === 'bar') {
        var bx = 208, by = 36, bw = 290, bv = w[4];
        body += rr(bx, by, bw, 10, { r: 5, fill: C.soft }) + rr(bx, by, bw * bv, 10, { r: 5, fill: C.accent });
      } else if (k === 'toast') {
        var tx0 = 350, ty0 = 282;
        body += shadow(tx0, ty0, 270, 56, 13) + rr(tx0, ty0, 270, 56, { r: 13, fill: '#fff', stroke: '#E1E1E6' });
        body += rr(tx0, ty0 + 12, 3, 32, { r: 1.5, fill: C.accent });
        body += '<circle cx="' + (tx0 + 32) + '" cy="' + (ty0 + 28) + '" r="14" fill="' + C.accentSoft + '"/><path d="' + starPath(tx0 + 32, ty0 + 28, 8, 3.5) + '" fill="' + C.accent + '"/>';
        body += tx(tx0 + 56, ty0 + 26, w[3], { fs: 13.5, c: C.ink, w: 600 }) + tx(tx0 + 56, ty0 + 43, '成就已解锁', { fs: 10.5, c: C.ink2 });
      } else if (k === 'slot') {
        var sx = w[1] * 2, sy = w[2] * 2, swd = 300, shd = 72, son = !!w[5];
        if (!w[4]) {
          body += rr(sx, sy, swd, shd, { r: 12, fill: '#fff', stroke: '#C9C9D0', dash: '5 5' });
          body += tx(sx + 26, sy + shd / 2 + 8, '＋', { fs: 20, c: C.ink2, a: 'middle', w: 500 });
          body += tx(sx + 50, sy + shd / 2 + 15 * .35, '空存档位', { fs: 16, c: C.ink2, w: 500 });
        } else {
          if (son) body += ring(sx, sy, swd, shd, 12);
          body += rr(sx, sy, swd, shd, { r: 12, fill: son ? C.ink : '#fff', stroke: son ? C.ink : C.line });
          body += rr(sx + 12, sy + 12, 46, 48, { r: 8, fill: son ? '#2A2A30' : C.soft });
          body += '<path d="M' + (sx + 18) + ' ' + (sy + 50) + ' l10 -14 l8 9 l6 -7 l8 12 Z" fill="' + (son ? '#FF9C78' : C.ink2) + '" opacity=".9"/>';
          body += tx(sx + 72, sy + 32, w[3], { fs: 16, c: son ? '#F5F5F7' : C.ink, w: 600 });
          body += tx(sx + 72, sy + 52, w[4], { fs: 11, c: son ? '#B8B8BE' : C.ink2 });
        }
      } else if (k === 'modal') {
        var mx = w[1] * 2, my = w[2] * 2, mw = w[3] * 2, mh = w[4] * 2;
        body += shadow(mx, my, mw, mh, 14) + rr(mx, my, mw, mh, { r: 14, fill: '#fff', stroke: '#E1E1E6' });
        body += '<circle cx="' + (mx + 28) + '" cy="' + (my + 30) + '" r="11" fill="' + C.accent + '"/>' + tx(mx + 28, my + 30 + 3.5, '!', { fs: 14, c: '#1B0D05', a: 'middle', w: 700, mono: true });
        body += tx(mx + 48, my + 36, w[5], { fs: 16.5, c: C.ink, w: 600 });
        body += tx(mx + 20, my + 68, w[6], { fs: 12.5, c: C.ink2 });
        var by = my + mh - 46;
        body += rr(mx + 20, by, 86, 32, { r: 8, fill: C.ink, stroke: C.ink }) + tx(mx + 63, by + 16 + 14 * .35, '重试', { fs: 14, c: '#F5F5F7', a: 'middle', w: 600 });
        body += ring(mx + 114, by, 76, 32, 8) + rr(mx + 114, by, 76, 32, { r: 8, fill: '#fff', stroke: C.line }) + tx(mx + 152, by + 16 + 14 * .35, '取消', { fs: 14, c: C.ink, a: 'middle', w: 500 });
      } else if (k === 'hl') {
        body += rr(w[1] * 2, w[2] * 2, w[3] * 2, w[4] * 2, { r: 12, stroke: C.accent, sw: 2.6, dash: '6 5', cls: 'wf-focus' });
      } else if (k === 'callout') {
        var cw = Math.ceil(textW(w[3], 15)) + 30;
        body += rr(w[1] * 2, w[2] * 2, cw, 34, { r: 10, fill: '#fff', stroke: '#E1E1E6' }) + tx(w[1] * 2 + 14, w[2] * 2 + 17 + 15 * .35, w[3], { fs: 15, c: C.ink, w: 600 });
      } else if (k === 'arrow') {
        var ax = w[1] * 2, ay = w[2] * 2;
        body += '<path d="M' + ax + ' ' + ay + ' h48 m-8 -7 l8 7 l-8 7" stroke="' + C.accent + '" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
      }
    });
    if (prompt) body += hintBar(prompt);
  }
  return '<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(p.name) + ' 线框（SVG 自绘）"><rect width="640" height="360" fill="' + C.bg + '"/>' + body + '</svg>';
}

/* ============================================================
   NAVIGATION / ROUTER
   ============================================================ */
var VIEWS = {
  overview: { index: '01', title: '总览', doc: 'System UI Kit — 独立游戏系统 UI 线框与交互规范' },
  screens: { index: '02', title: '界面库', doc: '界面库 · System UI Kit' },
  demo: { index: '03', title: '试玩 Demo', doc: '试玩 Demo · System UI Kit' },
  tool: { index: '04', title: '文档生成器', doc: '文档生成器 · System UI Kit' },
  benchmarks: { index: '05', title: '项目实测', doc: '项目实测 · System UI Kit' },
  references: { index: '06', title: '设计参考', doc: '设计参考 · System UI Kit' },
  dossier: { index: '07', title: '研究档案', doc: '研究档案 · System UI Kit' }
};
var LEGACY = {
  top: 'overview', overview: 'overview', screens: 'screens', library: 'screens', demo: 'demo',
  tool: 'tool', generator: 'tool', benchmarks: 'benchmarks', github: 'benchmarks',
  references: 'references', refs: 'references', dossier: 'dossier',
  brief: 'dossier', salary: 'dossier', principles: 'dossier', scale: 'dossier',
  risks: 'dossier', models: 'dossier', rounds: 'dossier', verify: 'dossier'
};
var DOSSIER_TABS = [
  { key: 'brief', label: '重写需求' }, { key: 'salary', label: '年薪四层' }, { key: 'principles', label: '第一性原理' },
  { key: 'scale', label: '100× 分析' }, { key: 'risks', label: '20 项风险' }, { key: 'models', label: '20 个模型' },
  { key: 'rounds', label: '5 轮迭代' }, { key: 'verify', label: '证据口径' }
];
var DOSSIER_KEYS = DOSSIER_TABS.map(function (t) { return t.key; });
var currentView = 'overview';
var currentDossierTab = 'brief';
var navIndicator = $('#navIndicator');
var sidebar = $('#sidebar');
var menuBtn = $('#menuBtn');
var sideScrim = $('#sideScrim');
var sideClose = $('#sideClose');
var mobileMQ = window.matchMedia('(max-width: 1020px)');
var navOpen = false;

function updateNavIndicator() {
  if (!navIndicator) return;
  var active = $('.nav-link.is-active');
  if (!active) return;
  navIndicator.style.transform = 'translateY(' + active.offsetTop + 'px)';
}
function closeNav(returnFocus) {
  if (!navOpen) return;
  navOpen = false;
  document.body.classList.remove('nav-open');
  menuBtn.setAttribute('aria-expanded', 'false');
  if (mobileMQ.matches) sidebar.inert = true;
  if (returnFocus && mobileMQ.matches) menuBtn.focus();
}
function openNav() {
  navOpen = true;
  document.body.classList.add('nav-open');
  menuBtn.setAttribute('aria-expanded', 'true');
  sidebar.inert = false;
  updateNavIndicator();
  sideClose.focus();
}
function syncSidebarInert() {
  sidebar.inert = mobileMQ.matches && !navOpen;
  if (!mobileMQ.matches) closeNav(false);
  updateNavIndicator();
}
function routeInfo(hash) {
  var raw = String(hash || '').replace(/^#\/?/, '').trim();
  if (!raw) return { view: 'overview', tab: null };
  var key = raw.split('?')[0];
  var view = LEGACY[key] || 'overview';
  var tab = view === 'dossier' && DOSSIER_KEYS.indexOf(key) >= 0 ? key : (view === 'dossier' ? currentDossierTab : null);
  return { view: view, tab: tab };
}
function applyRoute(hash, initial) {
  var info = routeInfo(hash);
  var target = info.view;
  var sameView = target === currentView;
  var isDossierTabOnly = target === 'dossier' && info.tab && sameView;
  if (info.tab) { currentDossierTab = info.tab; renderDossier(); }
  if (isDossierTabOnly) { return; }
  currentView = target;
  $$('.view').forEach(function (v) {
    var on = v.getAttribute('data-view') === target;
    v.hidden = !on;
    v.classList.toggle('is-active', on);
  });
  $$('.nav-link').forEach(function (a) {
    var on = a.getAttribute('data-route') === target;
    a.classList.toggle('is-active', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  var meta = VIEWS[target] || VIEWS.overview;
  var ci = $('#crumbIndex'), ct = $('#crumbTitle');
  if (ci) ci.textContent = meta.index;
  if (ct) ct.textContent = meta.title;
  document.title = meta.doc;
  updateNavIndicator();
  closeNav(false);
  if (!initial) {
    window.scrollTo(0, 0);
    var mainEl = $('#main');
    if (mainEl) { try { mainEl.focus({ preventScroll: true }); } catch (e) { mainEl.focus(); } }
  }
  if (target === 'references') updateRefLayout();
  if (reduced()) return;
}
window.addEventListener('hashchange', function () { applyRoute(location.hash, false); });
window.addEventListener('resize', function () { syncSidebarInert(); requestAnimationFrame(updateNavIndicator); });

menuBtn.addEventListener('click', function () { if (navOpen) closeNav(true); else openNav(); });
sideClose.addEventListener('click', function () { closeNav(true); });
sideScrim.addEventListener('click', function () { closeNav(true); });
$$('.nav-link, .kit-cover, .brand').forEach(function (a) { a.addEventListener('click', function () { closeNav(false); }); });
document.addEventListener('keydown', function (e) {
  if (!navOpen) return;
  if (e.key === 'Escape') { e.preventDefault(); closeNav(true); return; }
  if (e.key !== 'Tab') return;
  var items = $$('a[href], button', sidebar).filter(function (el) { return !el.disabled && el.offsetParent !== null; });
  if (!items.length) return;
  var first = items[0], last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});
if (mobileMQ.addEventListener) {
  mobileMQ.addEventListener('change', syncSidebarInert);
} else if (mobileMQ.addListener) {
  mobileMQ.addListener(syncSidebarInert);
}

/* ============================================================
   OVERVIEW · mount inline previews
   ============================================================ */
function mountStaticPreviews() {
  $$('[data-wf]').forEach(function (el) {
    var p = PG[el.getAttribute('data-wf')];
    if (p) el.innerHTML = wireframe(p);
  });
}

/* ============================================================
   SCREEN LIBRARY + DETAIL DIALOG
   ============================================================ */
var SCREEN_META = {
  title: { tagline: '有存档时，焦点先落在「继续游戏」。', tags: ['入口', '默认焦点', '退出确认'], wide: true },
  settings: { tagline: '返回到打开它的那一页，不是固定回主菜单。', tags: ['全局', '标签页', '按键重绑定'], wide: true },
  pause: { tagline: '返回键等于继续；回主菜单要写清丢多少进度。', tags: ['入口', '联机差异', '未存档提示'] },
  inventory: { tagline: '网格不换行，离页再回来仍落在原格子。', tags: ['进度', '网格焦点', '焦点记忆'] },
  shop: { tagline: '余额不足写差额；支付失败不扣币不发货。', tags: ['经济', '支付失败', '差额提示'] },
  quest: { tagline: '回答三件事：做什么、去哪、做完有什么。', tags: ['进度', '列表与详情', '地图返回'] },
  achieve: { tagline: '通知不抢焦点；隐藏成就不剧透。', tags: ['进度', '离线同步', '不剧透'] },
  save: { tagline: '写入中锁返回；失败不覆盖原存档。', tags: ['进度', '写入锁', '覆盖确认'] },
  tutorial: { tagline: '一次只教一个操作，做到就关闭。', tags: ['入口', '单步教学', '设备提示'] },
  focus: { tagline: '视觉焦点必须和真实焦点是同一个。', tags: ['全局', '输入所有权', '焦点记忆'] },
  l10n: { tagline: '按钮先允许两行，再考虑缩字号。', tags: ['全局', '伪本地化', '溢出策略'] }
};
var screenFilter = '全部';
var screenGrid = $('#screenGrid');
var screenFilters = $('#screenFilters');
var groupOrder = ['入口', '进度', '经济', '全局'];

function renderScreenFilters() {
  if (!screenFilters) return;
  var counts = { '全部': PAGES.length };
  PAGES.forEach(function (p) { counts[p.group] = (counts[p.group] || 0) + 1; });
  var groups = ['全部'].concat(groupOrder.filter(function (g) { return counts[g]; }));
  groups.forEach(function (g) { if (!counts[g]) return; });
  screenFilters.innerHTML = groups.map(function (g) {
    return '<button class="filter-chip" type="button" data-filter="' + esc(g) + '" aria-pressed="' + (g === screenFilter) + '">' + esc(g) + '<span class="count">' + counts[g] + '</span></button>';
  }).join('');
}
function pageNumber(id) {
  var i = PAGES.findIndex(function (p) { return p.id === id; });
  return String(i + 1).padStart(2, '0');
}
function renderScreenGrid() {
  if (!screenGrid) return;
  var list = PAGES.filter(function (p) { return screenFilter === '全部' || p.group === screenFilter; });
  screenGrid.innerHTML = list.map(function (p, i) {
    var meta = SCREEN_META[p.id] || { tagline: p.purpose, tags: [p.group], wide: false };
    var wide = screenFilter === '全部' && meta.wide;
    return '<article class="screen-card' + (wide ? ' is-wide' : '') + '" style="--i:' + i + '">' +
      '<div class="screen-thumb">' + wireframe(p) + '</div>' +
      '<div class="screen-info">' +
        '<div class="screen-meta"><span class="screen-group">' + esc(p.group) + '</span><span>' + pageNumber(p.id) + ' / ' + PAGES.length + '</span></div>' +
        '<h2>' + esc(p.name) + '</h2>' +
        '<p class="screen-purpose">' + esc(meta.tagline) + '</p>' +
        '<div class="screen-tags">' + meta.tags.map(function (t) { return '<span class="screen-tag">' + esc(t) + '</span>'; }).join('') + '</div>' +
      '</div>' +
      '<button class="card-hit" type="button" data-open-page="' + esc(p.id) + '" aria-label="打开「' + esc(p.name) + '」的规则"></button>' +
    '</article>';
  }).join('');
}
if (screenFilters) {
  screenFilters.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-filter]');
    if (!btn) return;
    screenFilter = btn.getAttribute('data-filter');
    renderScreenFilters();
    renderScreenGrid();
  });
}

var sheet = $('#screenDialog');
var sheetBody = $('#sheetBody');
var sheetTitle = $('#sheetTitle');
var sheetKicker = $('#sheetKicker');
var sheetIdx = 0;
var sheetReturnFocus = null;
function detailHTML(p) {
  var idx = PAGES.findIndex(function (x) { return x.id === p.id; });
  var back = p.back === '—' ? '全局规则，不涉及页面返回。' : p.back;
  return '<div class="detail-top">' +
      '<div class="detail-visual">' + wireframe(p) + '</div>' +
      '<div class="detail-side">' +
        '<div class="detail-purpose"><span class="label">目的 · PURPOSE</span><p>' + esc(p.purpose) + '</p></div>' +
        '<div class="detail-anti"><strong>常见错误 · ANTI-PATTERN</strong>' + esc(p.anti) + '</div>' +
      '</div>' +
    '</div>' +
    '<div class="detail-sections">' +
      '<div class="detail-block">' +
        '<h3><span class="num">01</span>流转规则</h3>' +
        '<dl class="kv"><dt>进入</dt><dd>' + p.enter.map(esc).join('、') + '</dd><dt>返回</dt><dd>' + esc(back) + '</dd></dl>' +
        '<h3 style="margin-top:16px"><span class="num">02</span>默认焦点与越界</h3>' +
        '<ul class="detail-list">' + p.focus.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
      '</div>' +
      '<div class="detail-block">' +
        '<h3><span class="num">03</span>三平台差异</h3>' +
        '<div class="platform-grid">' + (S.platforms || []).map(function (pl) {
          return '<div class="platform-card"><b>' + esc(pl) + '</b><p>' + esc(p.ctrl[pl] || '—') + '</p></div>';
        }).join('') + '</div>' +
        '<h3 style="margin-top:16px"><span class="num">04</span>异常态</h3>' +
        '<div class="state-list">' + p.states.map(function (st) {
          return '<div class="state-item"><b>' + esc(st[0]) + '</b><span>' + esc(st[1]) + '</span></div>';
        }).join('') + '</div>' +
      '</div>' +
      '<div class="detail-block">' +
        '<h3><span class="num">05</span>验收检查</h3>' +
        '<ul class="detail-list check">' + p.checks.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>' +
      '</div>' +
      '<div class="detail-block">' +
        '<h3><span class="num">06</span>HMI 迁移</h3>' +
        '<p style="font-size:12.5px;line-height:1.7;color:var(--ink-2);margin:0">' + esc(p.hmi) + '</p>' +
        '<p style="font-size:11px;color:var(--ink-2);margin:12px 0 0;font-family:var(--mono)">' + pageNumber(p.id) + ' / ' + PAGES.length + ' · ' + esc(p.group) + '</p>' +
      '</div>' +
    '</div>';
}
function fillSheet(idx) {
  sheetIdx = (idx + PAGES.length) % PAGES.length;
  var p = PAGES[sheetIdx];
  sheetTitle.textContent = p.name;
  sheetKicker.textContent = pageNumber(p.id) + ' / ' + PAGES.length + ' · ' + p.group;
  sheetBody.innerHTML = detailHTML(p);
  sheetBody.scrollTop = 0;
  if (!reduced() && sheetBody.animate) {
    try { sheetBody.animate([{ opacity: .45, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.22,1,.36,1)' }); } catch (e) {}
  }
}
function openScreen(id, invoker) {
  var idx = PAGES.findIndex(function (p) { return p.id === id; });
  if (idx < 0 || !sheet) return;
  sheetReturnFocus = invoker || document.activeElement;
  fillSheet(idx);
  if (typeof sheet.showModal === 'function') {
    if (!sheet.open) sheet.showModal();
  } else {
    sheet.setAttribute('open', '');
  }
  var closeBtn = $('#sheetClose');
  if (closeBtn) { try { closeBtn.focus({ preventScroll: true }); } catch (e) { closeBtn.focus(); } }
}
function closeSheet() {
  if (!sheet) return;
  if (typeof sheet.close === 'function' && sheet.open) sheet.close();
  else { sheet.removeAttribute('open'); if (sheetReturnFocus && document.contains(sheetReturnFocus)) sheetReturnFocus.focus(); }
}
if (sheet) {
  $('#sheetClose').addEventListener('click', closeSheet);
  $('#sheetPrev').addEventListener('click', function () { fillSheet(sheetIdx - 1); });
  $('#sheetNext').addEventListener('click', function () { fillSheet(sheetIdx + 1); });
  sheet.addEventListener('click', function (e) {
    if (e.target === sheet) closeSheet();
  });
  sheet.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); fillSheet(sheetIdx - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); fillSheet(sheetIdx + 1); }
  });
  sheet.addEventListener('close', function () {
    if (sheetReturnFocus && document.contains(sheetReturnFocus)) {
      try { sheetReturnFocus.focus({ preventScroll: true }); } catch (e2) { sheetReturnFocus.focus(); }
    }
  });
}
document.addEventListener('click', function (e) {
  var openBtn = e.target.closest('[data-open-page]');
  if (openBtn) {
    e.preventDefault();
    openScreen(openBtn.getAttribute('data-open-page'), openBtn);
  }
});

/* ============================================================
   BENCHMARKS
   ============================================================ */
function renderBenchmarks() {
  var trialGrid = $('#trialGrid'), rankList = $('#rankList');
  if (!trialGrid || !D.trials) return;
  trialGrid.innerHTML = D.trials.map(function (t) {
    return '<article class="trial-card">' +
      '<div class="trial-head"><span class="trial-rank">#0' + t.rank + ' · 实测通过</span><span>★ ' + fmtStars(t.stars) + ' · ' + esc(t.license) + '</span></div>' +
      '<div class="trial-metric">' + esc(t.metric) + '</div>' +
      '<div class="trial-metric-label">' + esc(t.metricLabel) + '</div>' +
      '<h2>' + esc(t.headline) + '</h2>' +
      '<p>' + esc(t.body) + '</p>' +
      '<div class="trial-borrow"><b>可以借：</b>' + esc(t.borrow) + '</div>' +
      '<div class="trial-foot"><a class="trial-repo" href="' + esc(t.url) + '" target="_blank" rel="noopener" title="' + esc(t.repo) + '">' + esc(t.repo) + ' ↗</a><span class="trial-cmd" title="' + esc(t.cmd) + '">' + esc(t.cmd) + '</span></div>' +
    '</article>';
  }).join('');

  if (!rankList || !D.benchmarks) return;
  rankList.innerHTML = D.benchmarks.map(function (b) {
    var tested = b.status === '实测通过';
    return '<details class="rank-row' + (tested ? ' is-tested' : '') + '">' +
      '<summary>' +
        '<span class="rank-pos">' + String(b.rank).padStart(2, '0') + '</span>' +
        '<span class="rank-name"><b>' + esc(b.name) + '</b><span>' + esc(b.sha) + ' · ' + esc(b.date) + ' · ★ ' + fmtStars(b.stars) + ' · ' + esc(b.lic) + '</span></span>' +
        '<span class="rank-bar" aria-hidden="true"><i style="width:' + Math.max(0, Math.min(100, b.score)) + '%"></i></span>' +
        '<span class="rank-score">' + b.score + '</span>' +
        '<span class="rank-status">' + esc(b.status) + '</span>' +
        '<span class="rank-plus" aria-hidden="true">+</span>' +
      '</summary>' +
      '<div class="rank-body">' +
        '<div><b>核心机制</b>' + esc(b.mech) + '<br><b style="margin-top:8px">可以借</b>' + esc(b.borrow) + '</div>' +
        '<div><b>证据 / 限制</b>' + esc(b.ev) + '<br><a href="https://github.com/' + esc(b.name) + '" target="_blank" rel="noopener">打开仓库 ↗</a><br><code>' + esc(b.cmd) + '</code></div>' +
      '</div>' +
    '</details>';
  }).join('');
}

/* ============================================================
   REFERENCES
   ============================================================ */
var refCat = '全部';
var refQuery = '';
var refFiltersEl = $('#refFilters');
var refGridEl = $('#refGrid');
var refCountEl = $('#refCount');
var refSearchEl = $('#refSearch');
var REF_CATS = ['设计系统', '组件原语', '样式基础', '动效与版式', '可访问性与验证', '图标与字体'];
var REF_NAMES = {
  'shadcn-ui/ui': 'shadcn/ui', 'ant-design/ant-design': 'Ant Design', 'microsoft/fluentui': 'Fluent UI',
  'carbon-design-system/carbon': 'Carbon', 'adobe/react-spectrum': 'React Spectrum', 'material-components/material-web': 'Material Web',
  'primer/react': 'Primer React', 'alphagov/govuk-frontend': 'GOV.UK Frontend', 'uswds/uswds': 'USWDS',
  'DouyinFE/semi-design': 'Semi Design', 'Tencent/tdesign': 'TDesign', 'arco-design/arco-design': 'Arco Design',
  'chakra-ui/chakra-ui': 'Chakra UI', 'heroui-inc/heroui': 'HeroUI', 'radix-ui/primitives': 'Radix Primitives',
  'mui/base-ui': 'Base UI', 'ariakit/ariakit': 'Ariakit', 'tailwindlabs/headlessui': 'Headless UI',
  'chakra-ui/park-ui': 'Park UI', 'mantinedev/mantine': 'Mantine', 'vuetifyjs/vuetify': 'Vuetify',
  'ionic-team/ionic-framework': 'Ionic Framework', 'framework7io/framework7': 'Framework7', 'konstaui/konsta': 'Konsta UI',
  'saadeghi/daisyui': 'daisyUI', 'element-plus/element-plus': 'Element Plus', 'tusen-ai/naive-ui': 'Naive UI',
  'primefaces/primereact': 'PrimeReact', 'tailwindlabs/tailwindcss': 'Tailwind CSS', 'argyleink/open-props': 'Open Props',
  'style-dictionary/style-dictionary': 'Style Dictionary', 'design-tokens/community-group': 'DTCG Tokens',
  'patternfly/patternfly': 'PatternFly', 'vaadin/web-components': 'Vaadin', 'motiondivision/motion': 'Motion',
  'greensock/GSAP': 'GSAP', 'juliangarnier/anime': 'Anime.js', 'darkroomengineering/lenis': 'Lenis',
  'hubeiqiao/apple-bento-grid': 'Apple Bento Grid', 'dequelabs/axe-core': 'axe-core', 'storybookjs/storybook': 'Storybook',
  'testing-library/react-testing-library': 'React Testing Library', 'microsoft/playwright': 'Playwright', 'w3c/wcag': 'WCAG',
  'lucide-icons/lucide': 'Lucide', 'tabler/tabler-icons': 'Tabler Icons', 'tailwindlabs/heroicons': 'Heroicons',
  'phosphor-icons/web': 'Phosphor Icons', 'rsms/inter': 'Inter', 'lxgw/LxgwWenKai': 'LXGW WenKai'
};
function licenseLabel(l) {
  if (!l || l === 'NONE') return '未声明 SPDX';
  if (l === 'NOASSERTION') return '许可见仓库';
  return l;
}
function renderGlobals() {
  var gg = $('#globalGrid'), ex = $('#extraRefs');
  if (!gg || !D.globalRefs) return;
  gg.innerHTML = D.globalRefs.map(function (g) {
    return '<a class="global-card" href="' + esc(g.url) + '" target="_blank" rel="noopener">' +
      '<span class="global-tag">' + esc(g.tag) + '</span>' +
      '<h3>' + esc(g.title) + '</h3>' +
      '<p class="global-sub">' + esc(g.sub) + '</p>' +
      '<p>' + esc(g.desc) + '</p>' +
      '<span class="global-host"><span>' + esc(g.host) + '</span><span>访问 ↗</span></span>' +
    '</a>';
  }).join('');
  if (ex && D.extraRefs) {
    ex.innerHTML = D.extraRefs.map(function (r) {
      return '<a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.title) + ' ↗</a>';
    }).join('');
  }
}
function renderRefFilters() {
  if (!refFiltersEl || !D.designRefs) return;
  var counts = { '全部': D.designRefs.length };
  D.designRefs.forEach(function (r) { counts[r.category] = (counts[r.category] || 0) + 1; });
  var cats = ['全部'].concat(REF_CATS.filter(function (c) { return counts[c]; }));
  refFiltersEl.innerHTML = cats.map(function (c) {
    return '<button class="filter-chip" type="button" data-ref-cat="' + esc(c) + '" aria-pressed="' + (c === refCat) + '">' + esc(c) + '<span class="count">' + counts[c] + '</span></button>';
  }).join('');
}
function renderRefGrid() {
  if (!refGridEl || !D.designRefs) return;
  var q = refQuery.trim().toLowerCase();
  var list = D.designRefs.filter(function (r) {
    if (refCat !== '全部' && r.category !== refCat) return false;
    if (!q) return true;
    return (r.repo + ' ' + r.note + ' ' + r.category + ' ' + r.license).toLowerCase().indexOf(q) >= 0;
  });
  if (refCountEl) refCountEl.textContent = '显示 ' + list.length + ' / ' + D.designRefs.length + ' 个参考' + (refCat !== '全部' ? ' · ' + refCat : '') + (q ? ' · 搜索「' + refQuery.trim() + '」' : '');
  if (!list.length) {
    refGridEl.innerHTML = '<div class="empty-state">没有匹配的参考。换个关键词，或选择「全部」。</div>';
    return;
  }
  refGridEl.innerHTML = list.map(function (r, i) {
    return '<a class="ref-card" data-cat="' + esc(r.category) + '" style="--i:' + Math.min(i, 14) + '" href="' + esc(r.url) + '" target="_blank" rel="noopener">' +
      '<div class="ref-top"><span class="ref-cat">' + esc(r.category) + '</span><span class="ref-stars">★ ' + fmtStars(r.stars) + '</span></div>' +
      '<h3>' + esc(REF_NAMES[r.repo] || r.name) + '</h3>' +
      '<p class="ref-repo">' + esc(r.repo) + '</p>' +
      '<p>' + esc(r.note) + '</p>' +
      '<div class="ref-foot"><span>' + esc(licenseLabel(r.license)) + '</span><span>GitHub ↗</span></div>' +
    '</a>';
  }).join('');
}
function updateRefLayout() { /* placeholder for future responsive tweaks */ }
if (refFiltersEl) {
  refFiltersEl.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-ref-cat]');
    if (!btn) return;
    refCat = btn.getAttribute('data-ref-cat');
    renderRefFilters();
    renderRefGrid();
  });
}
if (refSearchEl) {
  var searchTimer = null;
  refSearchEl.addEventListener('input', function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () { refQuery = refSearchEl.value || ''; renderRefGrid(); }, 70);
  });
}

/* ============================================================
   DOSSIER
   ============================================================ */
var dossierTabsEl = $('#dossierTabs');
var dossierPanelsEl = $('#dossierPanels');
function statusChip(ok, text) { return '<span class="status-chip ' + (ok ? 'ok' : 'todo') + '">' + esc(text) + '</span>'; }
function renderDossierTabs() {
  if (!dossierTabsEl) return;
  if (dossierTabsEl.children.length !== DOSSIER_TABS.length) {
    dossierTabsEl.innerHTML = DOSSIER_TABS.map(function (t) {
      return '<button class="dossier-tab" type="button" role="tab" id="dt-' + t.key + '" aria-controls="dossier-panel" data-dtab="' + t.key + '">' + esc(t.label) + '</button>';
    }).join('');
  }
  $$('.dossier-tab', dossierTabsEl).forEach(function (btn) {
    var on = btn.getAttribute('data-dtab') === currentDossierTab;
    btn.setAttribute('aria-selected', String(on));
    btn.tabIndex = on ? 0 : -1;
  });
}
function panelBrief(d) {
  return '<p class="d-lead">先回答专家四问，再把原始需求改写成可检验的版本，最后按受众、定价、7 天验证与边界给出方案。</p>' +
    '<div class="dossier-grid">' +
      '<div class="d-card span-2"><h2>专家会做，但原需求没写的事</h2><div class="d-grid-3">' + d.experts.map(function (e) {
        return '<div class="d-mini"><span class="eyebrow">' + esc(e.n) + '</span><h3>' + esc(e.title) + '</h3><p>' + esc(e.body) + '</p></div>';
      }).join('') + '</div></div>' +
      '<div class="d-card"><h2>谁会付钱</h2><table class="d-table"><thead><tr><th>买家 / 阶段</th><th>具体困难</th><th>付费触发点</th></tr></thead><tbody>' + d.audience.map(function (a) {
        return '<tr><td data-label="买家 / 阶段">' + esc(a.who) + '<br><span style="font-weight:400;color:var(--text-3)">' + esc(a.stage) + '</span></td><td data-label="具体困难">' + esc(a.pain) + '</td><td data-label="付费触发点">' + esc(a.trigger) + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="d-card"><h2>定价阶梯 <span class="status-chip">建议值</span></h2><table class="d-table"><thead><tr><th>档位</th><th>内容</th><th>价格</th></tr></thead><tbody>' + d.pricing.map(function (p) {
        return '<tr><td data-label="档位">' + esc(p.tier) + '</td><td data-label="内容">' + esc(p.content) + '<br><span style="color:var(--text-3)">' + esc(p.support) + '</span></td><td class="price" data-label="价格">' + esc(p.price) + '</td></tr>';
      }).join('') + '</tbody></table><p class="quote">' + esc(d.pricingNote) + '</p></div>' +
      '<div class="d-card light span-2"><h2>7 天验证 <span class="status-chip">待执行</span></h2><div class="week-list">' + d.week.map(function (w) {
        return '<div class="week-day"><b>' + esc(w.day) + '</b><p>' + esc(w.action) + '</p><span>记录：' + esc(w.record) + '</span></div>';
      }).join('') + '</div><div class="thresholds"><div class="threshold go"><b>成功线 · 建议值</b><p>' + esc(d.success) + '</p></div><div class="threshold stop"><b>止损线 · 建议值</b><p>' + esc(d.stop) + '</p></div></div></div>' +
      '<div class="d-card"><h2>MVP 交付清单</h2><ul class="d-list">' + d.mvp.map(function (m, i) {
        return '<li><span class="idx">0' + (i + 1) + '</span><div><b>' + esc(m.name) + '</b><p>' + esc(m.content) + '</p><span style="font:500 9.5px var(--mono);color:var(--text-3)">' + esc(m.format) + '</span></div></li>';
      }).join('') + '</ul></div>' +
      '<div class="d-card"><h2>上架标题草稿</h2><ol class="d-list">' + d.titles.map(function (t, i) {
        return '<li><span class="idx">0' + (i + 1) + '</span><div>' + esc(t) + '</div></li>';
      }).join('') + '</ol><h3 style="margin-top:16px">明确不做</h3><div class="pill-row">' + d.bounds.map(function (b) { return '<span class="pill">' + esc(b) + '</span>'; }).join('') + '</div></div>' +
    '</div>';
}
function panelSalary(d, wf) {
  return '<p class="d-lead">区别不在会不会让 AI 画界面，而在谁定义「返回键按下去应该发生什么」，以及谁能把它变成程序可以验收的规则。</p>' +
    '<div class="dossier-grid">' +
      '<div class="d-card span-2"><table class="d-table"><thead><tr><th>年薪带</th><th>AI 角色</th><th>人做什么</th><th>方向 14 的工作流</th><th>别人抄不走</th></tr></thead><tbody>' + d.map(function (r) {
        return '<tr><td style="white-space:nowrap" data-label="年薪带">' + esc(r.band) + '</td><td data-label="AI 角色">' + esc(r.role) + '</td><td data-label="人做什么">' + esc(r.human) + '</td><td data-label="方向 14 的工作流">' + esc(r.workflow) + '</td><td data-label="别人抄不走">' + esc(r.moat) + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="d-card light span-2"><h2>现在就能跑的工作流 <span class="status-chip">零额外资源</span></h2><ol class="d-list two-col">' + wf.map(function (x, i) {
        return '<li><span class="idx">0' + (i + 1) + '</span><div>' + esc(x) + '</div></li>';
      }).join('') + '</ol><p class="quote">对 HMI 转型的直接迁移：焦点导航、多层返回规则、断网与同步失败，都可以把游戏系统 UI 的经验原样讲进座舱作品集。</p></div>' +
    '</div>';
}
function panelPrinciples(list) {
  return '<p class="d-lead">引擎自带控件、免费素材很多，AI 也能出图，为什么还会为一份线框和交互文档付钱？</p>' +
    '<div class="dossier-grid">' + list.map(function (p, i) {
      var last = i === list.length - 1;
      return '<div class="d-card' + (last ? ' span-2' : '') + '"' + (last ? ' style="border-color:rgba(255,90,31,.35);background:linear-gradient(180deg,rgba(255,90,31,.08),rgba(255,90,31,.02))"' : '') + '>' +
        '<h2><span class="num">' + esc(p.n) + '</span>' + esc(p.q) + '</h2><p>' + esc(p.a) + '</p></div>';
    }).join('') + '</div>';
}
function panelScale(s) {
  return '<p class="d-lead">对象：从「要做一套系统 UI」到「文档可以交给程序」的链路。目标能力：同样时间里能交付的合格页面文档数量。</p>' +
    '<div class="dossier-grid">' +
      '<div class="d-card span-2"><h2>真实运行数据</h2><table class="d-table"><thead><tr><th>环节</th><th>实测 / 估算</th><th>来源</th></tr></thead><tbody>' + s.metrics.map(function (m) {
        return '<tr><td data-label="环节">' + esc(m.step) + '</td><td data-label="实测 / 估算">' + esc(m.value) + '</td><td data-label="来源">' + esc(m.source) + '</td></tr>';
      }).join('') + '</tbody></table></div>' + s.levers.map(function (l) {
        return '<div class="d-card"><h2><span class="num">' + esc(l.key) + '</span>' + esc(l.name) + '</h2><p>' + esc(l.basis) + '</p><p><b style="color:var(--text)">' + esc(l.gain) + '</b></p><p style="font:500 10px var(--mono);color:var(--text-3)">验证：' + esc(l.check) + '</p></div>';
      }).join('') +
      '<div class="d-card light span-2"><h2>结论</h2><p style="font-size:15px;line-height:1.65;font-weight:500;color:var(--ink)">' + esc(s.verdict) + '</p><p class="quote">没有改动任何代码；以上方案待本人确认后再实施。</p></div>' +
    '</div>';
}
function panelRisks(risks) {
  return '<p class="d-lead">20 项风险，每项给出做法与检测信号。风险不是用来吓自己的，是用来决定什么时候停。</p>' +
    '<div class="risk-grid">' + risks.map(function (r, i) {
      return '<div class="risk-item"><h2><span>' + String(i + 1).padStart(2, '0') + '</span>' + esc(r[0]) + '</h2><p>' + esc(r[1]) + '</p><small>信号：' + esc(r[2]) + '</small></div>';
    }).join('') + '</div>';
}
function panelModels(models, supplements) {
  return '<p class="d-lead">不是装饰性的名词表：每个模型都指向页面里的一个具体判断或验证动作。</p>' +
    '<div class="model-grid">' + models.map(function (m, i) {
      return '<div class="model-item"><span class="idx">' + String(i + 1).padStart(2, '0') + '</span><div><b>' + esc(m[0]) + '</b><p>' + esc(m[1]) + '</p><span>' + esc(m[2]) + '</span></div></div>';
    }).join('') + '</div>' +
    '<div class="d-card" style="margin-top:18px"><h2>补充模型 <span class="status-chip">直接用在 Demo 与生成器里</span></h2><div class="d-grid-3">' + supplements.map(function (s) {
      return '<div class="d-mini"><h3>' + esc(s[0]) + '</h3><p>' + esc(s[1]) + '</p></div>';
    }).join('') + '</div></div>';
}
function panelRounds(rounds) {
  return '<p class="d-lead">五轮迭代记录：每一轮都写清原问题、改法和可复跑的检查结果。</p>' +
    '<div class="d-card"><div class="timeline">' + rounds.map(function (r) {
      return '<div class="timeline-item"><span class="timeline-r">' + esc(r.r) + '</span><div><h2>' + esc(r.title) + '</h2><p>' + esc(r.body) + '</p><div class="timeline-check">检查：' + esc(r.check) + '</div></div></div>';
    }).join('') + '</div></div>';
}
function panelVerify(d) {
  return '<p class="d-lead">哪些已经实测，哪些还没开始，分开写。当前状态：规则层已实测；真机 / 引擎实现与付费验证尚未开始。</p>' +
    '<div class="dossier-grid">' +
      '<div class="d-card span-2"><h2>有效性怎么验证</h2><table class="d-table"><thead><tr><th>要验证什么</th><th>指标</th><th>数据来源</th><th>状态</th></tr></thead><tbody>' + d.verify.map(function (v) {
        return '<tr><td data-label="要验证什么">' + esc(v.what) + '</td><td data-label="指标">' + esc(v.metric) + '</td><td data-label="数据来源">' + esc(v.source) + '</td><td data-label="状态">' + statusChip(v.ok, v.status) + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="d-card"><h2>数据、版权与隐私</h2><ul class="d-list">' + d.dataNotes.map(function (n, i) {
        return '<li><span class="idx">0' + (i + 1) + '</span><div>' + esc(n) + '</div></li>';
      }).join('') + '</ul></div>' +
      '<div class="d-card"><h2>证据口径</h2><ul class="d-list">' + d.evidence.map(function (n, i) {
        return '<li><span class="idx">0' + (i + 1) + '</span><div>' + esc(n) + '</div></li>';
      }).join('') + '</ul></div>' +
      '<div class="d-card light span-2"><h2>这个网站的价值</h2><div class="d-grid-3"><div class="d-mini"><h3>把需求写清楚</h3><p>把「卖游戏 UI 线框」改写成「交给程序就能验收的交互文档包」，并给出 7 天验证与止损线。</p></div><div class="d-mini"><h3>给能用的工具</h3><p>生成器按类型、平台与页面输出线框清单、返回栈图、焦点顺序与异常检查表，可下载 Markdown / JSON。</p></div><div class="d-mini"><h3>给可操作的证据</h3><p>键盘与手柄可操作的线框 Demo，逐页 HMI 迁移说明，4 次本机试跑保留失败与限制。</p></div></div></div>' +
    '</div>';
}
function renderDossier() {
  renderDossierTabs();
  if (!dossierPanelsEl || !D.dossier) return;
  var d = D.dossier, html = '';
  if (currentDossierTab === 'brief') html = panelBrief(d.brief);
  else if (currentDossierTab === 'salary') html = panelSalary(d.salary, d.workflow);
  else if (currentDossierTab === 'principles') html = panelPrinciples(d.principles);
  else if (currentDossierTab === 'scale') html = panelScale(d.scale);
  else if (currentDossierTab === 'risks') html = panelRisks(d.risks);
  else if (currentDossierTab === 'models') html = panelModels(d.models, d.supplements);
  else if (currentDossierTab === 'rounds') html = panelRounds(d.rounds);
  else if (currentDossierTab === 'verify') html = panelVerify(d);
  dossierPanelsEl.innerHTML = '<div class="dossier-panel" id="dossier-panel" role="tabpanel" aria-labelledby="dt-' + currentDossierTab + '" tabindex="0">' + html + '</div>';
}
function selectDossierTab(key, focusTab, updateHash) {
  if (DOSSIER_KEYS.indexOf(key) < 0) key = 'brief';
  currentDossierTab = key;
  renderDossier();
  if (focusTab) { var t = $('#dt-' + key); if (t) t.focus(); }
  if (updateHash && currentView === 'dossier') {
    try { history.replaceState(null, '', '#' + key); } catch (e) { }
  }
}
if (dossierTabsEl) {
  dossierTabsEl.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-dtab]');
    if (!btn) return;
    selectDossierTab(btn.getAttribute('data-dtab'), false, true);
  });
  dossierTabsEl.addEventListener('keydown', function (e) {
    var keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (keys.indexOf(e.key) < 0) return;
    e.preventDefault();
    var i = DOSSIER_KEYS.indexOf(currentDossierTab), n = DOSSIER_KEYS.length;
    if (e.key === 'ArrowLeft') i = (i - 1 + n) % n;
    else if (e.key === 'ArrowRight') i = (i + 1) % n;
    else if (e.key === 'Home') i = 0;
    else if (e.key === 'End') i = n - 1;
    selectDossierTab(DOSSIER_KEYS[i], true, true);
  });
}

/* ============================================================
   DOCUMENT GENERATOR
   ============================================================ */
var EDGES = [['title', 'game'], ['title', 'settings'], ['title', 'achieve'], ['title', 'save'], ['game', 'pause'], ['game', 'inventory'], ['game', 'quest'], ['game', 'shop'], ['game', 'tutorial'], ['pause', 'settings'], ['pause', 'save'], ['pause', 'inventory'], ['pause', 'quest'], ['pause', 'achieve'], ['pause', 'title']];
var POS = {
  title: [24, 160], game: [224, 160], pause: [424, 160], tutorial: [224, 294], shop: [424, 294],
  settings: [632, 28], save: [632, 94], achieve: [632, 160], inventory: [632, 226], quest: [632, 292]
};
var genForm = $('#genForm');
function genState() {
  if (!genForm) return null;
  var g = genForm.querySelector('input[name=genre]:checked').value;
  var pl = $$('input[name=plat]:checked', genForm).map(function (x) { return x.value; });
  var pg = $$('input[name=pg]:checked', genForm).map(function (x) { return x.value; });
  return { genre: g, platforms: pl, pages: pg };
}
function genRec() {
  if (!genForm) return;
  var g = genForm.querySelector('input[name=genre]:checked').value, d = S.genre_default[g] || [];
  $$('input[name=pg]', genForm).forEach(function (x) { x.checked = d.indexOf(x.value) >= 0; });
}
function flowSvg(sel) {
  var nodes = ['game'].concat(sel.filter(function (id) { return POS[id]; }));
  if (sel.indexOf('title') < 0) nodes.unshift('title');
  function has(id) { return nodes.indexOf(id) >= 0; }
  function center(p) { return [p[0] + 66, p[1] + 19]; }
  var o = '<svg viewBox="0 0 800 392" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="页面跳转与返回栈图"><defs><marker id="ah" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#6E6E73"/></marker><marker id="ah2" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#B83708"/></marker></defs>';
  o += '<rect width="800" height="392" fill="#FBFBFC"/>';
  EDGES.forEach(function (e) {
    if (!has(e[0]) || !has(e[1])) return;
    if (e[1] === 'title') {
      var a0 = POS[e[0]], b0 = POS[e[1]];
      o += '<path d="M' + (a0[0] + 66) + ' ' + (a0[1] + 2) + ' C' + (a0[0] - 20) + ' -40, ' + (b0[0] + 30) + ' -40, ' + (b0[0] + 44) + ' ' + (b0[1] + 2) + '" fill="none" stroke="#B83708" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#ah2)" opacity=".7"/>';
      o += tx(300, 26, '确认后清空返回栈', { fs: 10, c: C.accentInk, a: 'middle', w: 600 });
      return;
    }
    var a = POS[e[0]], b = POS[e[1]];
    var x1 = a[0] + 132, y1 = a[1] + 19, x2 = b[0], y2 = b[1] + 19;
    if (b[0] === a[0] + 200) {
      o += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + (x2 - 2) + '" y2="' + y2 + '" stroke="#6E6E73" stroke-width="1.25" opacity=".38" marker-end="url(#ah)"/>';
    } else {
      var mx = (x1 + x2) / 2;
      o += '<path d="M' + x1 + ' ' + y1 + ' C' + mx + ' ' + y1 + ', ' + mx + ' ' + y2 + ', ' + (x2 - 2) + ' ' + y2 + '" fill="none" stroke="#6E6E73" stroke-width="1.25" opacity=".3" marker-end="url(#ah)"/>';
    }
  });
  nodes.forEach(function (id) {
    var p = POS[id], nm = id === 'game' ? '游戏中' : PG[id].name;
    var fill = id === 'game' ? C.ink : (id === 'title' || id === 'pause' ? '#FFE9DF' : '#fff');
    var stroke = id === 'game' ? C.ink : (id === 'title' || id === 'pause' ? '#FFC4AC' : '#D9D9DE');
    var col = id === 'game' ? '#F5F5F7' : (id === 'title' || id === 'pause' ? '#7A2A0C' : C.ink);
    o += '<rect x="' + p[0] + '" y="' + p[1] + '" width="132" height="38" rx="10" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.2"/>';
    o += tx(p[0] + 66, p[1] + 19 + 12.5 * .35, nm, { fs: 12.5, c: col, a: 'middle', w: 600 });
  });
  o += '<rect x="24" y="368" width="10" height="10" rx="3" fill="#FFE9DF" stroke="#FFC4AC"/><text x="40" y="377" font-size="10.5" fill="#6E6E73">返回栈底（主菜单 / 暂停）</text>';
  o += '<line x1="200" y1="373" x2="230" y2="373" stroke="#6E6E73" stroke-width="1.25" opacity=".5"/><text x="238" y="377" font-size="10.5" fill="#6E6E73">实线 / 曲线：前进（压栈）</text>';
  o += '<line x1="410" y1="373" x2="440" y2="373" stroke="#B83708" stroke-width="1.5" stroke-dasharray="5 4"/><text x="448" y="377" font-size="10.5" fill="#6E6E73">虚线：清空返回栈回主菜单</text>';
  o += '</svg>';
  return o;
}
function exceptionGroups(st) {
  var items = [];
  (S.global_ex || []).forEach(function (g) {
    if (g[0] === '购买失败' && st.pages.indexOf('shop') < 0) return;
    items.push({ cat: '全局 · ' + g[0], list: g[1] });
  });
  st.pages.forEach(function (id) {
    var p = PG[id];
    items.push({ cat: '页面 · ' + p.name, list: p.states.map(function (s) { return s[0] + '：' + s[1]; }) });
  });
  st.platforms.forEach(function (pl) { items.push({ cat: '平台 · ' + pl, list: S.platform_ex[pl] || [] }); });
  items.push({ cat: '输入所有权（t2）', list: ['返回键只关闭最上层：弹窗 > 写入中 > 子页 > 页面', '弹窗打开或存档写入中，页面栈不响应返回 / 打开 / 回主菜单', '同一次按键不被两层同时处理'] });
  return items;
}
function genMd() {
  var st = genState();
  var L = ['# 系统 UI 交互文档 · ' + st.genre, '', '平台：' + (st.platforms.join('、') || '—') + ' · 生成：System UI Kit 文档生成器（https://wulinjun007.github.io/sidebiz-14-indie-game-system-ui-kit/）', '', '> 模板来自公开指南与个人整理，不代表任何平台的认证要求。', ''];
  L.push('## 页面清单', '');
  st.pages.forEach(function (id, i) { var p = PG[id]; L.push((i + 1) + '. ' + p.name + '（' + p.group + '）：' + p.purpose); });
  L.push('', '## 跳转与返回栈', '', '| 页面 | 从哪进 | 按返回 |', '|---|---|---|');
  st.pages.forEach(function (id) { var p = PG[id]; L.push('| ' + p.name + ' | ' + p.enter.join('、') + ' | ' + p.back.replace(/\|/g, '/') + ' |'); });
  L.push('', '## 焦点与操作', '');
  st.pages.forEach(function (id) {
    var p = PG[id];
    L.push('### ' + p.name, '');
    p.focus.forEach(function (f) { L.push('- ' + f); });
    st.platforms.forEach(function (pl) { L.push('- **' + pl + '**：' + p.ctrl[pl]); });
    L.push('', '常见错误：' + p.anti, '', '检查项：');
    p.checks.forEach(function (c) { L.push('- [ ] ' + c); });
    L.push('', 'HMI 迁移：' + p.hmi, '');
  });
  L.push('## 异常态检查表', '');
  exceptionGroups(st).forEach(function (g) {
    L.push('### ' + g.cat, '');
    g.list.forEach(function (x) { L.push('- [ ] ' + x); });
    L.push('');
  });
  return L.join('\n');
}
function genJson() {
  var st = genState();
  return JSON.stringify({
    generator: 'sidebiz-14', genre: st.genre, platforms: st.platforms,
    pages: st.pages.map(function (id) {
      var p = PG[id];
      return { id: p.id, name: p.name, group: p.group, purpose: p.purpose, enter: p.enter, back: p.back, focus: p.focus, controls: st.platforms.reduce(function (a, pl) { a[pl] = p.ctrl[pl]; return a; }, {}), states: p.states, checks: p.checks, antiPattern: p.anti, hmi: p.hmi };
    }),
    edges: EDGES.filter(function (e) { return (st.pages.indexOf(e[0]) >= 0 || e[0] === 'game') && (st.pages.indexOf(e[1]) >= 0 || e[1] === 'game'); }).map(function (e) { return { from: e[0], to: e[1] }; }),
    exceptions: exceptionGroups(st)
  }, null, 2);
}
function todayStr() { return new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10); }
function download(name, text, type) {
  var b = new Blob([text], { type: type }), u = URL.createObjectURL(b), a = document.createElement('a');
  a.href = u; a.download = name; document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 600);
}
function genRender() {
  if (!genForm) return;
  var st = genState(), sel = st.pages;
  var sum = $('#genSum');
  if (sum) sum.textContent = st.genre + ' · ' + (st.platforms.join(' + ') || '未选平台') + ' · ' + sel.length + ' 个页面';
  var owf = $('#o-wf'), oflow = $('#o-flow'), ofocus = $('#o-focus'), oex = $('#o-ex');
  if (owf) {
    owf.innerHTML = sel.length ? '<div class="wfgrid">' + sel.map(function (id, i) {
      var p = PG[id];
      return '<div class="wfc"><h2><span class="cn">' + String(i + 1).padStart(2, '0') + '</span>' + esc(p.name) + '</h2>' + wireframe(p) +
        '<p><b>目的</b>：' + esc(p.purpose) + '</p><p><b>进入</b>：' + esc(p.enter.join('、')) + '</p></div>';
    }).join('') + '</div>' : '<p>请至少勾选一个系统页面。</p>';
  }
  if (oflow) {
    oflow.innerHTML = '<div class="flowsvg">' + flowSvg(sel) + '</div><div style="overflow-x:auto"><table class="ledger-table"><thead><tr><th>页面</th><th>从哪进</th><th>按返回</th></tr></thead><tbody>' +
      (sel.map(function (id) { var p = PG[id]; return '<tr><td>' + esc(p.name) + '</td><td>' + esc(p.enter.join('、')) + '</td><td>' + esc(p.back) + '</td></tr>'; }).join('') || '<tr><td colspan="3">请至少勾选一个系统页面。</td></tr>') + '</tbody></table></div>';
  }
  if (ofocus) {
    ofocus.innerHTML = sel.length ? sel.map(function (id) {
      var p = PG[id];
      return '<h2>' + esc(p.name) + '</h2><ol>' + p.focus.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ol><ul>' +
        (st.platforms.map(function (pl) { return '<li><b>' + esc(pl) + '</b>：' + esc(p.ctrl[pl]) + '</li>'; }).join('')) + '</ul>';
    }).join('') : '<p>请至少勾选一个系统页面。</p>';
  }
  if (oex) {
    oex.innerHTML = exceptionGroups(st).map(function (g, gi) {
      return '<h2>' + esc(g.cat) + '</h2><ul class="chk">' + g.list.map(function (x, i) {
        var id = 'ex' + gi + '_' + i;
        return '<li><label for="' + id + '"><input type="checkbox" id="' + id + '"><span>' + esc(x) + '</span></label></li>';
      }).join('') + '</ul>';
    }).join('');
  }
}
if (genForm) {
  genForm.addEventListener('change', function (e) {
    if (e.target.name === 'genre') genRec();
    genRender();
  });
  var recBtn = $('#recBtn');
  if (recBtn) recBtn.addEventListener('click', function () { genRec(); genRender(); });
  var dlMd = $('#dlMd'), dlJson = $('#dlJson');
  if (dlMd) dlMd.addEventListener('click', function () { download('system-ui-doc-' + todayStr() + '.md', genMd(), 'text/markdown;charset=utf-8'); });
  if (dlJson) dlJson.addEventListener('click', function () { download('system-ui-doc-' + todayStr() + '.json', genJson(), 'application/json'); });
  var genTabs = $$('.out-tabs [role=tab]');
  function selectGenTab(tab) {
    genTabs.forEach(function (x) {
      var on = x === tab;
      x.setAttribute('aria-selected', String(on));
      x.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(x.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
  }
  genTabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectGenTab(t); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var n = genTabs[(i + d + genTabs.length) % genTabs.length];
      selectGenTab(n); n.focus();
    });
  });
  genRec();
  genRender();
  window.SYS14 = { md: genMd, json: genJson, gen: genRender };
}

/* ============================================================
   PLAYABLE DEMO
   ============================================================ */
(function initDemo() {
  var scr = $('#screen');
  if (!scr) return;
  var stack = ['title'], mem = {}, hasSave = false, saving = false, modalOpen = false, dev = 'kbm', vals = { vol: 70, sub: 50 }, tab = 0, modalReturn = null;
  var grid = $('#invGrid');
  for (var i = 0; i < 15; i++) {
    var b = document.createElement('button');
    b.className = 'gbtn'; b.id = 'it' + i; b.setAttribute('data-g', 'grid'); b.setAttribute('data-l', '格' + (i + 1));
    b.textContent = '格' + (i + 1); b.setAttribute('aria-label', '物品格 ' + (i + 1));
    grid.appendChild(b);
  }
  function log(s) {
    var l = $('#log'); var d = document.createElement('div'); d.textContent = s; l.appendChild(d); l.scrollTop = l.scrollHeight;
  }
  function toast(s, ms) {
    var t = $('#toast'); t.textContent = s; t.hidden = false; clearTimeout(toast.t);
    t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
    toast.t = setTimeout(function () { t.hidden = true; }, ms || 1400);
  }
  function top() { return stack[stack.length - 1]; }
  function scrEl(id) { return $('#s-' + id); }
  function layer() { return modalOpen ? $('#dm') : scrEl(top()); }
  function cands() {
    return $$('button', layer()).filter(function (b) { return !b.disabled && b.offsetParent !== null; });
  }
  function defFocus(id) {
    if (mem[id] && document.getElementById(mem[id]) && !document.getElementById(mem[id]).disabled) return document.getElementById(mem[id]);
    if (id === 'title') return hasSave ? $('#b-cont') : scrEl('title').querySelector('[data-go=game]');
    var c = scrEl(id).querySelectorAll('button:not([disabled])');
    if (id === 'inv') return $('#it0');
    if (id === 'settings') return scrEl('settings').querySelector('[data-slider]');
    return c[0];
  }
  function showTop(restore) {
    ['title', 'settings', 'game', 'pause', 'inv', 'save'].forEach(function (id) { scrEl(id).hidden = id !== top(); });
    $('#stack').textContent = stack.map(function (id) { return scrEl(id).getAttribute('data-title'); }).join(' › ');
    var f = defFocus(top());
    if (f && restore !== 'init') f.focus();
    prompts(); applyText();
  }
  function go(id) {
    if (saving) { toast('正在存档，请稍候'); log('拦截：存档写入中不能打开 ' + id); return; }
    var cur = top();
    if (document.activeElement && scr.contains(document.activeElement)) mem[cur] = document.activeElement.id || '';
    stack.push(id); log('打开 ' + scrEl(id).getAttribute('data-title')); showTop();
  }
  function back() {
    if (modalOpen) { closeModal('返回：只关闭弹窗'); return; }
    if (saving) { toast('正在存档，请勿返回'); log('拦截：写入中按返回无效'); return; }
    var cur = top();
    if (cur === 'title') { confirmQuit(); return; }
    if (cur === 'game') { go('pause'); return; }
    if (document.activeElement && scr.contains(document.activeElement)) mem[cur] = document.activeElement.id || '';
    stack.pop(); log('返回到 ' + scrEl(top()).getAttribute('data-title')); showTop(true);
  }
  scr.querySelectorAll('button').forEach(function (bb, idx) { if (!bb.id) bb.id = 'gb' + idx; });
  function modal(title, p, btns, defIdx) {
    modalReturn = document.activeElement; modalOpen = true;
    $('#dmT').textContent = title; $('#dmP').textContent = p;
    var B = $('#dmB'); B.innerHTML = '';
    btns.forEach(function (x, idx) {
      var bb = document.createElement('button'); bb.className = 'gbtn'; bb.id = 'dmb' + idx; bb.textContent = x[0]; bb.setAttribute('data-l', x[0]);
      bb.onclick = function () { x[1](); }; B.appendChild(bb);
    });
    $('#dm').hidden = false;
    scr.querySelectorAll('.scr').forEach(function (s) { s.setAttribute('inert', ''); });
    B.children[defIdx || 0].focus(); prompts(); applyText();
  }
  function closeModal(msg) {
    modalOpen = false; $('#dm').hidden = true;
    scr.querySelectorAll('.scr').forEach(function (s) { s.removeAttribute('inert'); });
    if (msg) log(msg);
    if (modalReturn && document.body.contains(modalReturn) && !modalReturn.closest('[hidden]')) modalReturn.focus();
    else { var f = defFocus(top()); if (f) f.focus(); }
    prompts(); applyText();
  }
  function confirmQuit() { modal('退出游戏？', '未保存的设置会丢失。', [['取消', function () { closeModal('取消退出'); }], ['退出', function () { closeModal('（演示）已退出'); }]], 0); }
  $('#b-quit').onclick = confirmQuit;
  $('#b-cont').onclick = function () { stack = ['title', 'game']; log('继续游戏'); showTop(); };
  $('#b-resume').onclick = function () { back(); };
  $('#b-totitle').onclick = function () {
    modal('返回主菜单？', hasSave ? '上次存档：刚刚。之后的进度会丢失。' : '还没有存档，返回后本局进度会丢失。', [['取消', function () { closeModal('取消返回主菜单'); }], ['返回主菜单', function () { closeModal(); stack = ['title']; mem = {}; log('清空返回栈，回到主菜单'); showTop(); }]], 0);
  };
  scr.querySelectorAll('[data-go]').forEach(function (btn) { btn.onclick = function () { go(btn.getAttribute('data-go')); }; });
  scr.querySelectorAll('[data-tab]').forEach(function (btn) { btn.onclick = function () { setTab(+btn.getAttribute('data-tab')); }; });
  function setTab(n) {
    tab = (n + 3) % 3;
    scr.querySelectorAll('[data-tab]').forEach(function (bb) { bb.setAttribute('aria-selected', String(+bb.getAttribute('data-tab') === tab)); });
    log('设置标签：' + ['画面', '音频', '辅助功能'][tab]);
  }
  $('#b-reset').onclick = function () {
    modal('恢复默认设置？', '当前分类的设置会恢复为默认值。', [['取消', function () { closeModal('取消恢复默认'); }], ['恢复默认', function () { vals = { vol: 70, sub: 50 }; sliders(); closeModal('已恢复默认'); }]], 0);
  };
  function label(bb) { return document.body.classList.contains('pseudo') ? pseudo(bb.getAttribute('data-l')) : bb.getAttribute('data-l'); }
  function sliders() {
    scr.querySelectorAll('[data-slider]').forEach(function (bb) {
      var k = bb.getAttribute('data-slider');
      bb.setAttribute('data-v', vals[k]);
      bb.textContent = label(bb) + ' ' + vals[k];
      bb.setAttribute('role', 'slider'); bb.setAttribute('aria-label', label(bb));
      bb.setAttribute('aria-valuemin', '0'); bb.setAttribute('aria-valuemax', '100'); bb.setAttribute('aria-valuenow', vals[k]);
    });
  }
  grid.querySelectorAll('button').forEach(function (bb) { bb.onclick = function () { toast('使用 ' + bb.textContent); log('使用 ' + bb.textContent); }; });
  function doSave(bb) {
    if (saving) return;
    saving = true; log('开始写入 ' + bb.getAttribute('data-l')); toast('正在存档，请勿关闭…', 1200); bb.setAttribute('aria-busy', 'true');
    setTimeout(function () {
      saving = false; bb.removeAttribute('aria-busy');
      if ($('#failSave').checked) {
        log('存档失败：存储空间不足（模拟），原存档保留');
        modal('存档失败', '存储空间不足（模拟）。原来的存档没有被覆盖。', [['重试', function () { closeModal('重试存档'); doSave(bb); }], ['取消', function () { closeModal('放弃这次存档'); }]], 0);
      } else {
        hasSave = true; $('#b-cont').disabled = false; mem.title = 'b-cont'; log('存档成功'); toast('存档成功');
      }
    }, 1200);
  }
  scr.querySelectorAll('[data-slot]').forEach(function (bb) { bb.onclick = function () { doSave(bb); }; });
  function move(dir) {
    var c = cands(), a = document.activeElement;
    if (!scr.contains(a) || c.indexOf(a) < 0) { var f = modalOpen ? c[0] : defFocus(top()); if (f) f.focus(); return; }
    if (a.hasAttribute('data-slider') && (dir === 'left' || dir === 'right')) {
      var k = a.getAttribute('data-slider');
      vals[k] = Math.max(0, Math.min(100, vals[k] + (dir === 'right' ? 10 : -10)));
      sliders(); log(label(a) + ' → ' + vals[k]); return;
    }
    var r = a.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, best = null, bd = 1e9;
    c.forEach(function (bb) {
      if (bb === a) return;
      var q = bb.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, dx = x - cx, dy = y - cy, ok = false, main = 0, cross = 0;
      if (dir === 'right') { ok = q.left >= r.right - 2; main = dx; cross = dy; }
      else if (dir === 'left') { ok = q.right <= r.left + 2; main = -dx; cross = dy; }
      else if (dir === 'down') { ok = q.top >= r.bottom - 2; main = dy; cross = dx; }
      else { ok = q.bottom <= r.top + 2; main = -dy; cross = dx; }
      if (!ok) return;
      var d = main + Math.abs(cross) * 2; if (d < bd) { bd = d; best = bb; }
    });
    if (!best) { log('边界：' + dir + ' 方向没有可移动的项，焦点停住'); return; }
    var g = best.getAttribute('data-g');
    if (g && g !== a.getAttribute('data-g') && mem['g:' + g]) { var m = document.getElementById(mem['g:' + g]); if (m && c.indexOf(m) >= 0) best = m; }
    if (a.getAttribute('data-g')) mem['g:' + a.getAttribute('data-g')] = a.id;
    best.focus();
  }
  function setDev(d, src) {
    if (dev === d) return;
    dev = d;
    document.querySelectorAll('input[name=dev]').forEach(function (x) { x.checked = x.value === d; });
    log('输入设备：' + { kbm: '键鼠', xbox: '手柄（Xbox 布局）', nin: '手柄（任天堂布局）' }[d] + (src ? '（' + src + '）' : ''));
    prompts();
  }
  document.querySelectorAll('input[name=dev]').forEach(function (x) { x.onchange = function () { setDev(x.value, '手动选择'); padLayout = x.value === 'nin' ? 'nin' : 'xbox'; }; });
  var padLayout = 'xbox';
  function prompts() {
    var p = $('#prompts'); var t = { kbm: 'Enter 确认 · Esc 返回', xbox: 'A 确认 · B 返回', nin: 'A 确认（右）· B 返回（下）' }[dev];
    if (top() === 'settings' && !modalOpen) t = (dev === 'kbm' ? 'Q/E 切页 · ' : 'LB/RB 切页 · ') + t;
    p.textContent = t;
  }
  scr.addEventListener('keydown', function (e) {
    var k = e.key, map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
    if (map[k]) { e.preventDefault(); setDev('kbm'); move(map[k]); }
    else if (k === 'Escape' || k === 'Backspace') { e.preventDefault(); setDev('kbm'); back(); }
    else if ((k === 'p' || k === 'P') && top() === 'game' && !modalOpen) { setDev('kbm'); go('pause'); }
    else if ((k === 'q' || k === 'e' || k === 'Q' || k === 'E') && top() === 'settings' && !modalOpen) { setDev('kbm'); setTab(tab + (k.toLowerCase() === 'e' ? 1 : -1)); }
    else if (k === 'Enter' || k === ' ') { setDev('kbm'); }
  });
  var prev = [], rep = {}, raf = null;
  function poll() {
    var gps = navigator.getGamepads ? navigator.getGamepads() : [], gp = null;
    for (var j = 0; j < gps.length; j++) if (gps[j]) { gp = gps[j]; break; }
    if (gp) {
      var now = performance.now(), btn = function (n) { return gp.buttons[n] && gp.buttons[n].pressed; };
      var dirs = { up: btn(12) || gp.axes[1] < -0.5, down: btn(13) || gp.axes[1] > 0.5, left: btn(14) || gp.axes[0] < -0.5, right: btn(15) || gp.axes[0] > 0.5 };
      Object.keys(dirs).forEach(function (d) {
        if (dirs[d]) { if (!rep[d]) { rep[d] = now + 300; padAct(); move(d); } else if (now > rep[d]) { rep[d] = now + 120; move(d); } } else rep[d] = 0;
      });
      var ok = padLayout === 'nin' ? 1 : 0, bk = padLayout === 'nin' ? 0 : 1;
      if (btn(ok) && !prev[ok]) { padAct(); var a = document.activeElement; if (scr.contains(a)) a.click(); else { var f = defFocus(top()); if (f) f.focus(); } }
      if (btn(bk) && !prev[bk]) { padAct(); back(); }
      if (btn(9) && !prev[9]) { padAct(); if (top() === 'game' && !modalOpen) go('pause'); else if (top() === 'pause' && !modalOpen) back(); }
      if (btn(4) && !prev[4] && top() === 'settings') { padAct(); setTab(tab - 1); }
      if (btn(5) && !prev[5] && top() === 'settings') { padAct(); setTab(tab + 1); }
      prev = gp.buttons.map(function (bb) { return bb.pressed; });
    }
    raf = requestAnimationFrame(poll);
  }
  function padAct() { setDev(padLayout === 'nin' ? 'nin' : 'xbox', '手柄输入'); if (!scr.contains(document.activeElement)) { var f = modalOpen ? cands()[0] : defFocus(top()); if (f) f.focus(); } }
  window.addEventListener('gamepadconnected', function (e) { log('手柄已连接：' + e.gamepad.id.slice(0, 40)); if (!raf) poll(); });
  window.addEventListener('gamepaddisconnected', function () { log('手柄断开'); if (top() === 'game') go('pause'); toast('手柄已断开，请重新连接'); });
  if (navigator.getGamepads && [].slice.call(navigator.getGamepads()).some(Boolean)) poll();
  var AC = { a: 'ȧ', b: 'ƀ', c: 'ƈ', d: 'ḓ', e: 'ḗ', f: 'ƒ', g: 'ɠ', h: 'ħ', i: 'ī', k: 'ķ', l: 'ŀ', m: 'ḿ', n: 'ƞ', o: 'ǿ', p: 'ƥ', r: 'ř', s: 'ş', t: 'ŧ', u: 'ŭ', w: 'ẇ', y: 'ẏ', z: 'ẑ' };
  var EN = { '继续游戏': 'Continue', '新游戏': 'New Game', '设置': 'Settings', '退出到桌面': 'Quit to Desktop', '画面': 'Graphics', '音频': 'Audio', '辅助功能': 'Accessibility', '主音量': 'Master Volume', '字幕背景不透明度': 'Subtitle Background Opacity', '恢复默认': 'Restore Defaults', '打开背包': 'Open Inventory', '继续': 'Resume', '存档': 'Save Game', '背包': 'Inventory', '返回主菜单': 'Return to Main Menu', '全部': 'All', '武器': 'Weapons', '消耗品': 'Consumables', '存档 1 · 灯塔': 'Slot 1 · Lighthouse', '存档 2 · 码头': 'Slot 2 · Harbour', '空存档位': 'Empty Slot', '取消': 'Cancel', '退出': 'Quit', '重试': 'Retry' };
  function pseudo(s) {
    var en = EN[s] || (s.indexOf('格') === 0 ? 'Slot ' + s.slice(1) : s);
    return '[' + en.replace(/[aeiou]/g, function (v) { return (AC[v] || v) + (AC[v] || v); }).replace(/[a-z]/g, function (c) { return AC[c] || c; }) + ']';
  }
  function applyText() {
    var ps = $('#pseudo').checked, two = $('#ovf').value === 'two';
    document.body.classList.toggle('pseudo', ps);
    scr.querySelectorAll('.gbtn').forEach(function (bb) {
      var l = bb.getAttribute('data-l'); if (!l) return;
      var t = ps ? pseudo(l) : l;
      if (bb.hasAttribute('data-slider')) t += ' ' + vals[bb.getAttribute('data-slider')];
      bb.textContent = t; bb.title = t;
      bb.classList.toggle('wrap2', two); bb.classList.remove('fit');
      if (two && bb.offsetParent !== null && (bb.scrollHeight > bb.clientHeight + 1 || bb.scrollWidth > bb.clientWidth + 1)) bb.classList.add('fit');
    });
    var n = 0, tot = 0;
    scr.querySelectorAll('.gbtn').forEach(function (bb) {
      if (bb.offsetParent === null) return;
      tot++;
      if (bb.scrollWidth > bb.clientWidth + 1 || bb.scrollHeight > bb.clientHeight + 1) n++;
    });
    $('#ovfCount').textContent = '当前画面 ' + tot + ' 个按钮，被截断 ' + n + ' 个（' + (two ? '允许两行，仍放不下缩到 12px' : '省略号') + '；悬停 / 焦点时 title 显示全文）';
  }
  $('#pseudo').onchange = function () { applyText(); log($('#pseudo').checked ? '切到伪本地化文本' : '切回中文'); };
  $('#ovf').onchange = function () { applyText(); log('溢出处理：' + ($('#ovf').value === 'two' ? '允许两行' : '省略号')); };
  sliders(); showTop('init');
  window.DEMO14 = { stack: function () { return stack.slice(); }, saving: function () { return saving; }, modal: function () { return modalOpen; }, dev: function () { return dev; } };
})();

/* ============================================================
   BOOT
   ============================================================ */
mountStaticPreviews();
renderScreenFilters();
renderScreenGrid();
renderBenchmarks();
renderGlobals();
renderRefFilters();
renderRefGrid();
renderDossier();
syncSidebarInert();
applyRoute(location.hash, true);
requestAnimationFrame(function () {
  updateNavIndicator();
  setTimeout(updateNavIndicator, 120);
});

})();
