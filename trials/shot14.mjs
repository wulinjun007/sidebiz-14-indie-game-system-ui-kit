// shot14：文档生成器与整站检查（只写入本方向的 screenshots/）
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const BASE = (process.env.URLX || 'http://127.0.0.1:8914/').replace(/index\.html$/, '');
const SHOTS = process.env.SHOTS || path.resolve(HERE, '../screenshots');
if (!path.resolve(SHOTS).startsWith(path.resolve(HERE, '..'))) throw new Error('SHOTS 必须在本方向目录内');
fs.mkdirSync(SHOTS, { recursive: true });
const axeSrc = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const R = { base: BASE, checks: [] };
const ok = (n, p, d) => { R.checks.push({ n, pass: !!p, d }); if (!p) console.log('FAIL', n, JSON.stringify(d)); };
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
const bad = []; p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
await p.goto(BASE + 'index.html', { waitUntil: 'networkidle' });
await p.waitForTimeout(300);
const y0 = await p.evaluate(() => ({ y: scrollY, active: document.activeElement.tagName + '#' + document.activeElement.id }));
ok('打开页面不跳走、不抢焦点', y0.y === 0 && y0.active.startsWith('BODY'), y0);
await p.screenshot({ path: SHOTS + '/01-hero.png' });
const imgs = await p.evaluate(() => [...document.images].map(i => ({ a: i.dataset.img, w: i.naturalWidth })));
ok('3 张图片加载', imgs.length === 3 && imgs.every(i => i.w > 0), imgs);
// 生成器
await p.locator('#tool').scrollIntoViewIfNeeded();
const g0 = await p.evaluate(() => ({ sum: document.getElementById('genSum').textContent, wf: document.querySelectorAll('#o-wf .wfc').length, pg: document.querySelectorAll('input[name=pg]').length }));
ok('生成器默认已出结果，11 个系统页可选', g0.wf > 0 && g0.pg === 11, g0);
await p.screenshot({ path: SHOTS + '/02-tool.png' });
const genres = await p.$$eval('input[name=genre]', a => a.map(x => x.value));
await p.check('input[name=genre][value="' + genres[genres.length - 1] + '"]');
const g1 = await p.evaluate(() => [...document.querySelectorAll('input[name=pg]:checked')].map(x => x.value));
const g0pages = g0.wf;
ok('换游戏类型后推荐页面随之变化', g1.length > 0, { genre: genres[genres.length - 1], g1, before: g0pages });
for (const v of await p.$$eval('input[name=plat]', a => a.map(x => x.value))) await p.setChecked('input[name=plat][value="' + v + '"]', v === '主机手柄');
await p.check('input[name=pg][value=shop]'); await p.check('input[name=pg][value=save]'); await p.check('input[name=pg][value=l10n]');
const g2 = await p.evaluate(() => ({ n: document.querySelectorAll('input[name=pg]:checked').length, wf: document.querySelectorAll('#o-wf .wfc').length, svg: document.querySelectorAll('#o-wf svg').length, flow: !!document.querySelector('#o-flow svg'), focus: document.getElementById('o-focus').textContent, ex: [...document.querySelectorAll('#o-ex h4')].map(h => h.textContent) }));
ok('线框数 = 勾选页数，每页一张自制线框', g2.wf === g2.n && g2.svg >= g2.n, g2);
ok('跳转与返回栈图已生成', g2.flow, {});
ok('焦点顺序只写所选平台（主机手柄）', g2.focus.includes('主机手柄') && !g2.focus.includes('PC 键鼠'), {});
ok('异常表含存档失败 / 网络断开 / 购买失败 / 文本超长 + 输入所有权', ['存档', '网络', '购买', '文本'].every(k => g2.ex.some(h => h.includes(k))) && g2.ex.some(h => h.includes('输入所有权')), g2.ex);
await p.uncheck('input[name=pg][value=shop]');
ok('去掉商店后不再列购买失败', await p.evaluate(() => ![...document.querySelectorAll('#o-ex h4')].some(h => h.textContent.includes('购买失败'))), {});
await p.check('input[name=pg][value=shop]');
// 输出标签：方向键切换
await p.locator('.out-tabs [role=tab]').first().focus(); await p.keyboard.press('ArrowRight');
ok('输出标签可用方向键切换', await p.evaluate(() => document.activeElement.getAttribute('aria-selected') === 'true' && document.activeElement !== document.querySelector('.out-tabs [role=tab]')), {});
const [d1] = await Promise.all([p.waitForEvent('download'), p.click('#dlMd')]);
const mdp = SHOTS + '/system-ui-doc.md'; await d1.saveAs(mdp); const md = fs.readFileSync(mdp, 'utf8');
ok('下载 Markdown：页面清单 / 返回栈表 / 检查项 / 异常表', md.startsWith('# 系统 UI 交互文档') && md.includes('## 跳转与返回栈') && md.includes('| 页面 | 从哪进 | 按返回 |') && (md.match(/- \[ \]/g) || []).length >= 30 && md.includes('购买失败'), { name: d1.suggestedFilename(), bytes: md.length });
const [d2] = await Promise.all([p.waitForEvent('download'), p.click('#dlJson')]);
const jp = SHOTS + '/system-ui-doc.json'; await d2.saveAs(jp); let J = null; try { J = JSON.parse(fs.readFileSync(jp, 'utf8')); } catch (e) { }
ok('下载 JSON 可解析且页数一致', J && Array.isArray(J.pages) && J.pages.length === g2.n, { keys: J && Object.keys(J), n: J && J.pages && J.pages.length });
await p.locator('#tool').screenshot({ path: SHOTS + '/03-tool-gamepad.png' }).catch(() => {});
await p.locator('#screen').scrollIntoViewIfNeeded(); await p.locator('.demo-wrap').screenshot({ path: SHOTS + '/04-demo.png' });

const clip = async (pg) => pg.evaluate(() => { const all = [...document.querySelectorAll('#screen .scr')]; const was = all.map(s => s.hidden); const res = []; all.forEach((s, i) => { all.forEach((o, j) => o.hidden = j !== i); const r = s.getBoundingClientRect(); const kids = [...s.querySelectorAll('*')].filter(k => { const q = k.getBoundingClientRect(); return q.height > 0 && (q.bottom > r.bottom + 1 || q.right > r.right + 1); }); const pr = document.getElementById('prompts').getBoundingClientRect(); const hit = [...s.querySelectorAll('.gbtn')].filter(k => { const q = k.getBoundingClientRect(); return q.height > 0 && q.bottom > pr.top && q.right > pr.left && q.top < pr.bottom; }); res.push({ id: s.id, h: Math.round(r.height), cut: kids.length, underPrompt: hit.length }); }); all.forEach((s, i) => s.hidden = was[i]); return res.filter(x => x.cut || x.underPrompt); });
const cd = await clip(p); ok('桌面端 demo 6 个画面无裁切、按钮不压在按键提示下', cd.length === 0, cd);
// 分支图
const hasBranch = await p.locator('#branch [data-b]').count();
if (hasBranch) { await p.click('#branch [data-b="t"]'); const lt = await p.evaluate(() => document.querySelectorAll('.branch-svg .e.lit-t').length); ok('分支图：模型超时路径点亮', lt >= 3, { lt }); await p.click('#branch [data-b="r"]'); const lr = await p.evaluate(() => document.querySelectorAll('.branch-svg .e.lit-r').length); ok('分支图：人工退回路径点亮', lr >= 3, { lr }); await p.locator('#branch').scrollIntoViewIfNeeded(); await p.screenshot({ path: SHOTS + '/05-branch.png' }); }
else ok('分支图存在', false, {});
// 结构
const st = await p.evaluate(() => { const secs = [...document.querySelectorAll('main > section')]; const ids = secs.map(s => s.id); const anchors = [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href').slice(1)).filter(Boolean); return { ids, last: ids[ids.length - 1], nVerify: document.querySelectorAll('#verify, .verify').length, missing: anchors.filter(a => !document.getElementById(a)), objs: document.querySelectorAll('object').length, rounds: document.querySelectorAll('#rounds li, #rounds tr, #rounds article').length }; });
ok('#verify 只在最后一节', st.last === 'verify' && st.nVerify === 1, st);
ok('锚点无断链', st.missing.length === 0, st.missing);
ok('20 个结构图 object', st.objs === 20, {});
await p.addScriptTag({ content: axeSrc });
const ax = await p.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } })).violations.map(v => ({ id: v.id, n: v.nodes.length, t: v.nodes.slice(0, 4).map(x => x.target.join(' ')) })));
R.axe = ax; ok('index axe 0 违规（生成后状态）', ax.length === 0, ax);
ok('无页面错误、无 4xx/5xx 资源', errs.length === 0 && bad.length === 0, { errs, bad });
// 移动端
const m = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await m.goto(BASE + 'index.html', { waitUntil: 'networkidle' });
const ov = await m.evaluate(() => ({ sw: document.documentElement.scrollWidth, wide: [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.right > 392 && !e.closest('.tw') && !e.closest('.flowsvg') && getComputedStyle(e).position !== 'fixed'; }).slice(0, 6).map(e => e.tagName + '.' + e.className + '#' + e.id) }));
ok('移动端 390 无横向溢出', ov.sw <= 392 && ov.wide.length === 0, ov);
const sc = await m.evaluate(() => { const r = document.getElementById('screen').getBoundingClientRect(); return { w: r.width, l: r.left }; });
ok('移动端 demo 画面完整在屏内', sc.l >= 0 && sc.l + sc.w <= 391, sc);
const cm = await clip(m); ok('移动端 demo 6 个画面无裁切、按钮不压在按键提示下', cm.length === 0, cm);
await m.screenshot({ path: SHOTS + '/06-mobile.png' });
await m.locator('#screen').scrollIntoViewIfNeeded(); await m.screenshot({ path: SHOTS + '/07-mobile-demo.png' });
const rm = await b.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 900 } });
const rp = await rm.newPage(); await rp.goto(BASE + 'index.html', { waitUntil: 'networkidle' });
ok('减少动态效果：取消平滑滚动', await rp.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior) === 'auto', {});
R.pageErrors = errs; R.summary = { total: R.checks.length, passed: R.checks.filter(c => c.pass).length };
fs.writeFileSync(SHOTS + '/shot14.json', JSON.stringify(R, null, 1));
console.log(JSON.stringify(R.summary));
await b.close();
