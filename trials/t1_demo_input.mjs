// t1：线框 demo 的键盘 / 模拟手柄 / 返回栈 / 存档失败 / 文本溢出检查 + axe（含反向对照）
import { chromium } from 'playwright-core';
import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const axeSrc = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const URL0 = process.env.URLX || 'http://127.0.0.1:8914/index.html';
const out = { url: URL0, axe_version: require('axe-core/package.json').version, checks: [], axe: {} };
const ok = (name, pass, detail) => { out.checks.push({ name, pass: !!pass, detail }); if (!pass) console.log('FAIL', name, JSON.stringify(detail)); };
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
await ctx.addInitScript(() => {
  const mk = () => ({ id: 'Simulated Standard Gamepad', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })) });
  window.__pad = null;
  navigator.getGamepads = () => [window.__pad];
  window.__connect = () => { window.__pad = mk(); const e = new Event('gamepadconnected'); Object.defineProperty(e, 'gamepad', { value: window.__pad }); window.dispatchEvent(e); };
});
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto(URL0, { waitUntil: 'networkidle' });
const st = () => p.evaluate(() => ({ stack: DEMO14.stack().join('>'), modal: DEMO14.modal(), saving: DEMO14.saving(), dev: DEMO14.dev(), focus: document.activeElement.getAttribute('data-l') || document.activeElement.id, prompts: document.getElementById('prompts').textContent }));
const key = async (k, n = 1) => { for (let i = 0; i < n; i++) { await p.keyboard.press(k); await p.waitForTimeout(40); } };
async function axe(label) { await p.addScriptTag({ content: axeSrc }); const r = await p.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } })).violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, target: v.nodes.slice(0, 3).map(n => n.target.join(' ')) }))); out.axe[label] = r; return r; }
await axe('index-initial');
// 键盘
await p.click('#s-title [data-go=settings]');
let s = await st(); ok('主菜单 → 设置：压栈并聚焦第一个滑块', s.stack === 'title>settings' && s.focus === '主音量', s);
await key('ArrowRight'); s = await p.evaluate(() => document.querySelector('[data-slider=vol]').getAttribute('data-v'));
ok('滑块上按 → 调值而不是移动焦点', s === '80', { v: s });
await key('e'); ok('E 切到下一个设置标签', await p.evaluate(() => document.querySelector('[data-tab="1"]').getAttribute('aria-selected')) === 'true', {});
await key('Escape'); s = await st(); ok('设置按 Esc 回主菜单，焦点回到「设置」（焦点记忆）', s.stack === 'title' && s.focus === '设置', s);
await key('ArrowUp'); s = await st(); ok('无存档时「继续游戏」不可选，焦点跳到新游戏', s.focus === '新游戏', s);
await key('Enter'); await key('p'); s = await st(); ok('游戏中按 P 打开暂停，默认焦点「继续」', s.stack === 'title>game>pause' && s.focus === '继续', s);
await key('ArrowDown'); await key('Enter'); await key('Escape'); s = await st();
ok('从暂停进入设置，返回回到暂停（不是主菜单）', s.stack === 'title>game>pause' && s.focus === '设置', s);
await key('ArrowDown'); await key('Enter'); s = await st(); ok('进入存档页', s.stack.endsWith('save'), s);
await p.check('#failSave'); await p.focus('#s-save [data-slot="1"]'); await key('Enter'); await p.waitForTimeout(200); await key('Escape');
s = await st(); ok('写入中按 Esc 被拦截（仍在存档页）', s.saving && s.stack.endsWith('save'), s);
await p.waitForTimeout(1300); s = await st(); ok('存档失败弹窗出现，默认焦点「重试」', s.modal && s.focus === '重试', s);
await key('Escape'); s = await st(); ok('弹窗里按 Esc 只关闭弹窗，页面仍是存档，焦点回到存档位', !s.modal && s.stack.endsWith('save') && s.focus.startsWith('存档 1'), s);
await p.uncheck('#failSave'); await p.focus('#s-save [data-slot="1"]'); await key('Enter'); await p.waitForTimeout(1400);
ok('存档成功后主菜单「继续游戏」可用', await p.evaluate(() => !document.getElementById('b-cont').disabled), {});
await key('Escape'); await key('Escape'); s = await st(); ok('暂停按 Esc = 继续游戏', s.stack === 'title>game', s);
await key('Escape'); await p.focus('#b-totitle'); await key('Enter'); s = await st(); ok('返回主菜单需确认，默认焦点「取消」', s.modal && s.focus === '取消', s);
await key('ArrowDown'); await key('Enter'); s = await st(); ok('确认后清空返回栈，有存档时默认焦点「继续游戏」', s.stack === 'title' && s.focus === '继续游戏', s);
await key('Enter'); await p.focus('#s-game [data-go=inv]'); await key('Enter'); s = await st(); ok('背包默认焦点第 1 格', s.focus === '格1', s);
await key('ArrowDown'); await key('ArrowRight'); s = await st(); ok('背包内方向键按位置移动（↓→ 到格7）', s.focus === '格7', s);
await key('ArrowLeft'); await key('ArrowLeft'); s = await st(); ok('左越界进入分类栏', ['全部', '武器', '消耗品'].includes(s.focus), s);
await key('ArrowRight'); s = await st(); ok('从分类栏回来落在记忆的格子（格6）', s.focus === '格6', s);
await key('ArrowRight', 6); s = await st(); ok('行尾不换行，焦点停住', s.focus === '格10', s);
await axe('inventory');
// 手柄（Xbox 布局）
await p.reload({ waitUntil: 'networkidle' });
await p.evaluate(() => window.__connect()); await p.waitForTimeout(150);
const pad = async (i, ms = 90) => { await p.evaluate(i => { window.__pad.buttons[i].pressed = true; window.__pad.buttons[i].value = 1; }, i); await p.waitForTimeout(ms); await p.evaluate(i => { window.__pad.buttons[i].pressed = false; window.__pad.buttons[i].value = 0; }, i); await p.waitForTimeout(ms); };
await pad(13); s = await st(); ok('手柄输入后提示切到 Xbox 图标，焦点进入画面', s.dev === 'xbox' && s.prompts.includes('Ⓐ') && !!s.focus, s);
await p.focus('#s-title [data-go=settings]'); await pad(0); s = await st(); ok('Ⓐ（按钮 0）确认进入设置', s.stack === 'title>settings', s);
await pad(5); ok('RB 切设置标签', await p.evaluate(() => document.querySelector('[data-tab="1"]').getAttribute('aria-selected')) === 'true', {});
await pad(1); s = await st(); ok('Ⓑ（按钮 1）返回主菜单', s.stack === 'title', s);
// 左摇杆
await p.evaluate(() => { window.__pad.axes[1] = 0.9; }); await p.waitForTimeout(100); await p.evaluate(() => { window.__pad.axes[1] = 0; }); await p.waitForTimeout(100);
s = await st(); ok('左摇杆向下移动焦点（带死区 0.5）', s.focus === '退出到桌面', s);
// 任天堂布局
await p.check('input[name=dev][value=nin]'); await p.focus('#s-title [data-go=settings]');
await pad(1); s = await st(); ok('任天堂布局：按钮 1（右）= 确认', s.stack === 'title>settings' && s.prompts.includes('右'), s);
await pad(0); s = await st(); ok('任天堂布局：按钮 0（下）= 返回', s.stack === 'title', s);
// 文本溢出
await p.check('#pseudo'); await p.click('#s-title [data-go=settings]');
const c1 = await p.textContent('#ovfCount'); await p.selectOption('#ovf', 'two'); const c2 = await p.textContent('#ovfCount');
const n1 = +c1.match(/截断 (\d+)/)[1], n2 = +c2.match(/截断 (\d+)/)[1];
ok('伪本地化后有截断，允许两行后减少', n1 > 0 && n2 < n1, { c1, c2 });
ok('截断按钮带 title 全文', await p.evaluate(() => [...document.querySelectorAll('#s-settings .gbtn')].every(b => b.title && b.title.length > 0)), {});
await axe('pseudo-two-lines');
// 反向对照
await p.evaluate(() => { const x = document.createElement('button'); x.id = 'neg'; document.querySelector('main').appendChild(x); });
const neg = await axe('negative-control'); ok('反向对照：无名称按钮被 axe 检出', neg.some(v => v.id === 'button-name'), { ids: neg.map(v => v.id) });
ok('无页面错误', errs.length === 0, errs);
out.pageErrors = errs;
out.summary = { checks: out.checks.length, passed: out.checks.filter(c => c.pass).length, axe_violations: Object.fromEntries(Object.entries(out.axe).map(([k, v]) => [k, v.length])) };
fs.writeFileSync(new URL('./t1_out.json', import.meta.url), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out.summary));
for (const [k, v] of Object.entries(out.axe)) for (const x of v) console.log('AXE', k, x.id, x.impact, x.nodes, x.target.join(' | '));
await b.close();
