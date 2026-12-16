// t4：pseudo-localization 伪本地化，测系统 UI 文本溢出（Chrome 实测宽度）
import { chromium } from 'playwright-core';
import { pseudoLocalizeString as localize } from 'pseudo-localization';
import fs from 'fs';
const ver = JSON.parse(fs.readFileSync(new URL('./node_modules/pseudo-localization/package.json', import.meta.url))).version;
// [位置, 宽度 px, 中文, 英文]
const S = [
 ['主菜单按钮', 200, '继续游戏', 'Continue'], ['主菜单按钮', 200, '新游戏', 'New Game'], ['主菜单按钮', 200, '设置', 'Settings'], ['主菜单按钮', 200, '制作人员', 'Credits'], ['主菜单按钮', 200, '退出到桌面', 'Quit to Desktop'],
 ['设置标签页', 96, '画面', 'Graphics'], ['设置标签页', 96, '音频', 'Audio'], ['设置标签页', 96, '操作', 'Controls'], ['设置标签页', 96, '辅助功能', 'Accessibility'],
 ['设置项名称', 180, '垂直同步', 'Vertical Sync'], ['设置项名称', 180, '动态模糊', 'Motion Blur'], ['设置项名称', 180, '字幕背景不透明度', 'Subtitle Background Opacity'], ['设置项名称', 180, '镜头晃动强度', 'Camera Shake Intensity'],
 ['背包按钮', 120, '使用', 'Use'], ['背包按钮', 120, '丢弃', 'Discard'], ['背包按钮', 120, '全部出售', 'Sell All'], ['背包按钮', 120, '装备对比', 'Compare Equipment'],
 ['商店按钮', 140, '购买', 'Purchase'], ['商店按钮', 140, '金币不足', 'Not Enough Gold'], ['商店按钮', 140, '确认购买', 'Confirm Purchase'],
 ['存档提示', 260, '存档失败，请重试', 'Save failed. Please try again.'], ['存档提示', 260, '存储空间不足', 'Not enough storage space'],
 ['按键提示', 110, 'Ⓐ 确认', 'Ⓐ Confirm'], ['按键提示', 110, 'Ⓑ 返回', 'Ⓑ Back'], ['按键提示', 110, 'Ⓨ 详情', 'Ⓨ Details']
];
const rows = S.map(([pos, w, zh, en]) => ({ pos, w, zh, en, pseudo: localize(en, { strategy: 'accented' }) }));
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage();
await p.setContent('<!doctype html><html><head><style>body{font:16px "Noto Sans SC","PingFang SC",sans-serif}.c{display:block;white-space:nowrap;overflow:hidden;padding:0 12px;box-sizing:border-box;border:1px solid #333;margin:2px;height:36px;line-height:34px}.two{white-space:normal;line-height:16px;height:36px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}</style></head><body></body></html>');
const res = await p.evaluate((rows) => {
  function meas(t, w, mode) { const d = document.createElement('div'); d.className = 'c' + (mode === 'two' ? ' two' : ''); d.style.width = w + 'px'; d.textContent = t; document.body.appendChild(d);
    let over; if (mode === 'two') over = d.scrollHeight > d.clientHeight + 1; else over = d.scrollWidth > d.clientWidth + 1;
    let fit = 1; if (mode === 'shrink' && over) { for (let f = 15; f >= 12; f--) { d.style.fontSize = f + 'px'; if (d.scrollWidth <= d.clientWidth + 1) { fit = f / 16; over = false; break; } } }
    const nat = d.scrollWidth; d.remove(); return { over, nat, fit }; }
  return rows.map(r => ({ ...r, zhM: meas(r.zh, r.w), enM: meas(r.en, r.w), psM: meas(r.pseudo, r.w), psTwo: meas(r.pseudo, r.w, 'two'), psShrink: meas(r.pseudo, r.w, 'shrink') }));
}, rows);
await b.close();
const cnt = k => res.filter(r => r[k].over).length;
const out = { pseudo_localization: ver, strings: res.length, overflow: { zh: cnt('zhM'), en: cnt('enM'), pseudo: cnt('psM'), pseudo_twoLines: cnt('psTwo'), pseudo_shrinkTo12px: cnt('psShrink') },
  expand_en_over_zh_width: +(res.reduce((a, r) => a + r.enM.nat / r.zhM.nat, 0) / res.length).toFixed(2),
  expand_pseudo_over_en_chars: +(res.reduce((a, r) => a + r.pseudo.length / r.en.length, 0) / res.length).toFixed(2),
  worst: res.filter(r => r.psTwo.over || r.psShrink.over).map(r => ({ pos: r.pos, w: r.w, en: r.en, pseudo: r.pseudo })),
  overflow_by_pos: Object.fromEntries([...new Set(res.map(r => r.pos))].map(pos => [pos, { n: res.filter(r => r.pos === pos).length, en: res.filter(r => r.pos === pos && r.enM.over).length, pseudo: res.filter(r => r.pos === pos && r.psM.over).length }])),
  sample: res.slice(0, 3).map(r => ({ en: r.en, pseudo: r.pseudo })), rows: res };
fs.writeFileSync(new URL('./t4_out.json', import.meta.url), JSON.stringify(out, null, 1));
console.log(JSON.stringify({ ...out, rows: undefined }, null, 0));
