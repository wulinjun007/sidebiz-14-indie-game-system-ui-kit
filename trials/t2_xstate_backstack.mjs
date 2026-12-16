// t2：用 XState v5 实现系统 UI 返回栈 + 存档 / 购买异常态，跑定向用例与随机模糊测试
import { setup, createActor, assign, stateIn, not, or } from 'xstate';
import fs from 'fs';
const ver = JSON.parse(fs.readFileSync(new URL('./node_modules/xstate/package.json', import.meta.url))).version;
const PAGES = ['title', 'game', 'pause', 'settings', 'inventory', 'shop', 'quests', 'save'];
const MODAL = or([stateIn({ save: 'saving' }), stateIn({ shop: 'confirm' }), stateIn({ shop: 'purchasing' }), stateIn({ shop: 'failed' }), stateIn({ shop: 'offline' }), stateIn({ shop: 'done' }), stateIn({ shop: 'insufficient' })]);
const OPEN_OK = ({ context, event }) => PAGES.includes(event.page) && context.stack.at(-1) !== event.page && !(event.page === 'pause' && context.stack.at(-1) !== 'game');
let MODAL_CHECK = () => false, NAV_IDLE = () => true;
const makeMachine = (lock) => setup({
  guards: {
    canBack: ({ context }) => context.stack.length > 1,
    affordable: ({ context }) => context.coins >= 30,
  },
  actions: {
    push: assign({ stack: ({ context, event }) => [...context.stack, event.page] }),
    pop: assign({ stack: ({ context }) => context.stack.slice(0, -1) }),
  }
}).createMachine({
  id: 'sysui', context: { stack: ['title'], coins: 100, items: 0, saves: 0, tab: 'audio', log: [] },
  type: 'parallel',
  states: {
    nav: {
      initial: 'idle',
      states: {
        idle: {
          on: {
            OPEN: { guard: lock ? (args) => !MODAL_CHECK(args) && OPEN_OK(args) : (args) => OPEN_OK(args), actions: 'push' },
                        BACK: lock ? [{ guard: MODAL, actions: [] }, { guard: ({ context }) => context.stack.at(-1) === 'title', target: 'quitConfirm' }, { guard: 'canBack', actions: 'pop' }] : [{ guard: ({ context }) => context.stack.at(-1) === 'title', target: 'quitConfirm' }, { guard: 'canBack', actions: 'pop' }],
            START: { guard: ({ context }) => context.stack.at(-1) === 'title' && !(lock && MODAL_CHECK()), actions: assign({ stack: () => ['title', 'game'] }) },
            TO_TITLE: { guard: ({ context }) => context.stack.includes('game') && !(lock && MODAL_CHECK()), target: 'titleConfirm' },
            TAB: { guard: ({ context }) => context.stack.at(-1) === 'settings', actions: assign({ tab: ({ event }) => event.tab }) },
          }
        },
        quitConfirm: { on: { BACK: 'idle', CONFIRM: 'exited', CANCEL: 'idle' } },
        titleConfirm: { on: { BACK: 'idle', CANCEL: 'idle', CONFIRM: { guard: () => !(lock && MODAL_CHECK()), target: 'idle', actions: assign({ stack: () => ['title'] }) } } },
        exited: { type: 'final' }
      }
    },
    save: {
      initial: 'ready',
      states: {
        ready: { on: { SAVE: { guard: ({ context }) => context.stack.at(-1) === 'save' && (!lock || NAV_IDLE()), target: 'saving' } } },
        saving: { on: { IO_OK: { target: 'saved', actions: assign({ saves: ({ context }) => context.saves + 1 }) }, IO_FAIL: 'failed', DISK_FULL: 'diskFull' } },
        saved: { on: { SAVE: { guard: ({ context }) => context.stack.at(-1) === 'save', target: 'saving' }, DISMISS: 'ready' } },
        failed: { on: { RETRY: 'saving', DISMISS: 'ready' } },
        diskFull: { on: { DISMISS: 'ready' } }
      }
    },
    shop: {
      initial: 'browsing',
      states: {
        browsing: { on: { BUY: { guard: ({ context }) => context.stack.at(-1) === 'shop' && (!lock || NAV_IDLE()), target: 'confirm' } } },
        confirm: { on: { CONFIRM: [{ guard: 'affordable', target: 'purchasing' }, { target: 'insufficient' }], CANCEL: 'browsing', BACK: 'browsing' } },
        purchasing: { on: { PAY_OK: { target: 'done', actions: assign({ coins: ({ context }) => context.coins - 30, items: ({ context }) => context.items + 1 }) }, PAY_FAIL: 'failed', NET_LOST: 'offline' } },
        done: { on: { DISMISS: 'browsing' } },
        failed: { on: { RETRY: 'purchasing', DISMISS: 'browsing' } },
        offline: { on: { NET_BACK: 'failed', DISMISS: 'browsing' } },
        insufficient: { on: { DISMISS: 'browsing' } }
      }
    }
  }
});
const out = { xstate: ver, cases: [], fuzz: {} };
let machine = makeMachine(false);
function run(name, events, expect) {
  const a = createActor(machine).start(); MODAL_CHECK = () => { const v = a.getSnapshot().value; return v.save === 'saving' || v.shop !== 'browsing'; }; NAV_IDLE = () => a.getSnapshot().value.nav === 'idle'; const trace = [];
  for (const e of events) { a.send(e); const s = a.getSnapshot(); trace.push({ e: e.type + (e.page ? ':' + e.page : ''), stack: s.context.stack.join('>'), nav: s.value.nav, save: s.value.save, shop: s.value.shop }); }
  const s = a.getSnapshot(); const res = expect(s);
  out.cases.push({ name, pass: res.pass, detail: res.detail, trace });
}
const O = p => ({ type: 'OPEN', page: p }), B = { type: 'BACK' };
function allCases(ver) {
run(ver + '｜设置从主菜单进入，返回回到主菜单', [O('settings'), { type: 'TAB', tab: 'controls' }, B], s => ({ pass: s.context.stack.join('>') === 'title', detail: s.context.stack }));
run(ver + '｜设置从暂停进入，返回回到暂停而不是主菜单', [{ type: 'START' }, O('pause'), O('settings'), B], s => ({ pass: s.context.stack.at(-1) === 'pause', detail: s.context.stack }));
run(ver + '｜再次进入设置，停在上次的标签页', [O('settings'), { type: 'TAB', tab: 'video' }, B, O('settings')], s => ({ pass: s.context.tab === 'video', detail: s.context.tab }));
run(ver + '｜主菜单按返回先弹确认，不直接退出', [B], s => ({ pass: s.value.nav === 'quitConfirm' && s.status !== 'done', detail: s.value.nav }));
run(ver + '｜暂停只能从游戏中打开', [O('pause')], s => ({ pass: s.context.stack.join('>') === 'title', detail: s.context.stack }));
run(ver + '｜存档写入中按返回：页面应留在存档页', [{ type: 'START' }, O('pause'), O('save'), { type: 'SAVE' }, B], s => ({ pass: s.value.save === 'saving' && s.context.stack.at(-1) === 'save', detail: { save: s.value.save, stack: s.context.stack } }));
run(ver + '｜存档失败后可重试并成功', [{ type: 'START' }, O('save'), { type: 'SAVE' }, { type: 'IO_FAIL' }, { type: 'RETRY' }, { type: 'IO_OK' }], s => ({ pass: s.value.save === 'saved' && s.context.saves === 1, detail: { save: s.value.save, saves: s.context.saves } }));
run(ver + '｜购买中断网：不扣币、不发货', [O('shop'), { type: 'BUY' }, { type: 'CONFIRM' }, { type: 'NET_LOST' }], s => ({ pass: s.value.shop === 'offline' && s.context.coins === 100 && s.context.items === 0, detail: { shop: s.value.shop, coins: s.context.coins, items: s.context.items } }));
run(ver + '｜余额不足进入专门状态', [O('shop'), { type: 'BUY' }, { type: 'CONFIRM' }, { type: 'PAY_OK' }, { type: 'DISMISS' }, { type: 'BUY' }, { type: 'CONFIRM' }, { type: 'PAY_OK' }, { type: 'DISMISS' }, { type: 'BUY' }, { type: 'CONFIRM' }, { type: 'PAY_OK' }, { type: 'DISMISS' }, { type: 'BUY' }, { type: 'CONFIRM' }], s => ({ pass: s.value.shop === 'insufficient' && s.context.coins === 10, detail: { shop: s.value.shop, coins: s.context.coins } }));
run(ver + '｜确认弹窗里按返回：只关闭弹窗，仍在商店页', [O('shop'), { type: 'BUY' }, B], s => ({ pass: s.value.shop === 'browsing' && s.context.stack.at(-1) === 'shop', detail: { shop: s.value.shop, stack: s.context.stack } }));
}
// 随机模糊
const EV = [O('settings'), O('inventory'), O('shop'), O('quests'), O('save'), O('pause'), B, { type: 'START' }, { type: 'TO_TITLE' }, { type: 'CONFIRM' }, { type: 'CANCEL' }, { type: 'SAVE' }, { type: 'IO_OK' }, { type: 'IO_FAIL' }, { type: 'DISK_FULL' }, { type: 'RETRY' }, { type: 'DISMISS' }, { type: 'BUY' }, { type: 'PAY_OK' }, { type: 'PAY_FAIL' }, { type: 'NET_LOST' }, { type: 'NET_BACK' }, { type: 'TAB', tab: 'audio' }];
function fuzz(ver) {
let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const t0 = performance.now(); let runs = 0, steps = 0, viol = { emptyStack: 0, negCoins: 0, pauseOutsideGame: 0, dupTop: 0, leftWhileSaving: 0, leftShopInModal: 0 }, prevTop = 'title', prevShopTop = false, exited = 0, maxDepth = 0;
for (let r = 0; r < 1000; r++) {
  const a = createActor(machine).start(); runs++; MODAL_CHECK = () => { const v = a.getSnapshot().value; return v.save === 'saving' || v.shop !== 'browsing'; }; NAV_IDLE = () => a.getSnapshot().value.nav === 'idle';
  let wasSaving = false;
  for (let i = 0; i < 50; i++) {
    if (a.getSnapshot().status === 'done') { exited++; break; }
    a.send(EV[Math.floor(rnd() * EV.length)]); steps++;
    const sn = a.getSnapshot(); const c = sn.context; const st = c.stack;
    if (sn.value.save === 'saving' && wasSaving && prevTop === 'save' && st.at(-1) !== 'save') viol.leftWhileSaving++;
    if (sn.value.shop !== 'browsing' && prevShopTop && st.at(-1) !== 'shop') viol.leftShopInModal++;
    wasSaving = sn.value.save === 'saving'; prevTop = st.at(-1); prevShopTop = sn.value.shop !== 'browsing' && st.at(-1) === 'shop';
    if (!st.length) viol.emptyStack++; if (c.coins < 0) viol.negCoins++;
    const pi = st.indexOf('pause'); if (pi >= 0 && st[pi - 1] !== 'game' && !st.slice(0, pi).includes('game')) viol.pauseOutsideGame++;
    for (let k = 1; k < st.length; k++) if (st[k] === st[k - 1]) viol.dupTop++;
    maxDepth = Math.max(maxDepth, st.length);
  }
}
out.fuzz[ver] = { runs, steps, ms: +(performance.now() - t0).toFixed(1), violations: viol, exited, maxDepth };
}
allCases('修复前'); fuzz('修复前');
machine = makeMachine(true);
allCases('修复后'); fuzz('修复后');
fs.writeFileSync(new URL('./t2_out.json', import.meta.url), JSON.stringify(out, null, 1));
for (const c of out.cases) console.log(c.pass ? 'PASS' : 'FAIL', c.name, JSON.stringify(c.detail));
console.log(JSON.stringify(out.fuzz));
