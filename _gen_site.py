# -*- coding: utf-8 -*-
import json, html, base64, sys, re
from pathlib import Path
ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
from _content import REPOS, EXCLUDED
from _sections import S, RISKS, MODELS, EXTRA
import _pages as PG
E = html.escape
BT = chr(96)
C = dict(paper="#fbf1cf", paper2="#f1e3b4", ink="#1b1a17", teal="#f05a14", teal2="#a33805", red="#a3271b", muted="#4a453d", rule="#b9a46a", ok="#1f6a32", tealL="#fbd7bd")
MONO = "IBM Plex Mono,DejaVu Sans Mono,Courier New,ui-monospace,monospace"

repos = []
for r in REPOS:
    name, sha, date, stars, lic, fit, collab, track, maint, status, mech, borrow, where, ev, cmd, ctrl = r
    repos.append(dict(name=name, sha=sha, date=date, stars=stars, lic=lic, fit=fit, collab=collab, track=track, maint=maint,
                      score=fit+collab+track+maint, status=status, mech=mech, borrow=borrow, where=where, ev=ev, cmd=cmd, ctrl=ctrl))
repos.sort(key=lambda x: (-x["score"], -x["stars"]))
for i, r in enumerate(repos, 1): r["rank"] = i
(ROOT/"samples"/"ranked-repos.json").write_text(json.dumps(repos, ensure_ascii=False, indent=1), encoding="utf-8")

def wrap(t, n):
    toks = re.findall(r'[A-Za-z0-9_.\-/+:()=]+ ?|.', t)
    out, cur, w = [], "", 0.0
    for tk in toks:
        tw = sum(0.56 if ord(c) < 128 else 1 for c in tk)
        if w + tw > n and cur:
            out.append(cur.rstrip()); cur, w = "", 0.0
        cur += tk; w += tw
    if cur: out.append(cur.rstrip())
    return out

def repo_svg(r):
    lanes = [x.split("：", 1)[-1] for x in r["where"].split(" / ")]
    heads = ["输入", "焦点", "状态", "文本"]
    st_col = C["ok"] if r["status"] == "实测通过" else (C["red"] if r["status"] == "实测受限" else C["muted"])
    g = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 300" role="img" aria-label="{E(r["name"])} 结构图" font-family="PingFang SC,Noto Sans SC,Microsoft YaHei,sans-serif">',
         f'<rect width="720" height="300" fill="{C["paper"]}"/>',
         f'<rect x="0" y="0" width="720" height="44" fill="{C["ink"]}"/>',
         f'<rect x="560" y="0" width="160" height="44" fill="{C["teal"]}"/>',
         f'<text x="18" y="28" fill="{C["paper"]}" font-size="15" font-weight="600" font-family="{MONO}">#{r["rank"]:02d}  {E(r["name"])}</text>',
         f'<text x="702" y="28" fill="{C["ink"]}" font-size="12" text-anchor="end" font-family="{MONO}">{r["sha"]} · {r["date"]}</text>']
    for k in range(4):
        x = 18 + k * 176
        g.append(f'<rect x="{x}" y="62" width="156" height="104" fill="#fffdf7" stroke="{C["rule"]}"/>')
        g.append(f'<rect x="{x+8}" y="56" width="44" height="12" fill="{C["teal"]}"/>')
        g.append(f'<text x="{x+30}" y="66" fill="{C["ink"]}" font-size="10" text-anchor="middle" font-weight="700">{heads[k]}</text>')
        for j, ln in enumerate(wrap(lanes[k] if k < len(lanes) else "—", 11)[:4]):
            g.append(f'<text x="{x+10}" y="{92+j*17}" fill="{C["ink"]}" font-size="12">{E(ln)}</text>')
        if k < 3:
            g.append(f'<path d="M{x+158} 114 l14 0 m-5 -5 l5 5 l-5 5" stroke="{C["ink"]}" fill="none" stroke-width="1.4"/>')
    cx = 18
    for c in r["ctrl"]:
        w = 14 + len(c) * 7.4
        g.append(f'<rect x="{cx}" y="182" width="{w:.0f}" height="22" fill="none" stroke="{C["teal2"]}"/>')
        g.append(f'<text x="{cx+7}" y="197" fill="{C["teal2"]}" font-size="12" font-family="{MONO}">{E(c)}</text>')
        cx += w + 8
    bx = 18
    for lab, v, mx in [("适配", r["fit"], 40), ("协同", r["collab"], 30), ("追踪", r["track"], 20), ("维护", r["maint"], 10)]:
        g.append(f'<text x="{bx}" y="232" fill="{C["muted"]}" font-size="11">{lab} {v}/{mx}</text>')
        g.append(f'<rect x="{bx}" y="240" width="120" height="8" fill="{C["paper2"]}"/><rect x="{bx}" y="240" width="{120*v/mx:.0f}" height="8" fill="{C["teal"]}"/>')
        bx += 140
    g.append(f'<text x="590" y="250" fill="{C["ink"]}" font-size="26" font-weight="700" font-family="{MONO}">{r["score"]}</text>')
    g.append(f'<rect x="560" y="262" width="142" height="26" fill="none" stroke="{st_col}" stroke-width="2" transform="rotate(-3 631 275)"/>')
    g.append(f'<text x="631" y="280" fill="{st_col}" font-size="13" font-weight="700" text-anchor="middle" transform="rotate(-3 631 275)">{E(r["status"])}</text>')
    g.append(f'<text x="18" y="282" fill="{C["muted"]}" font-size="11">★{r["stars"]} · {E(r["lic"])}</text>')
    g.append('</svg>')
    return "\n".join(g)
for r in repos:
    (ROOT/"diagrams"/f"repo-{r['rank']:02d}.svg").write_text(repo_svg(r), encoding="utf-8")

NODES = {"in":(20,150,"类型 + 平台|勾选页面"),"gen":(170,150,"remote LLM|补异常态"),"human":(320,150,"人定规则|焦点 · 返回"),
         "chk":(500,150,"自动检查|状态机 · 伪本地化"),"gate":(660,150,"interrupt|人工评审"),"out":(820,150,"导出|MD + JSON"),
         "local":(170,40,"fallback|本地四类异常模板"),"regen":(500,270,"只重写|被退回的页")}
EDGES = [("in","gen","n r"),("gen","human","n r"),("human","chk","n t r"),("chk","gate","n t r"),("gate","out","n t r"),
         ("in","local","t"),("local","human","t"),("gate","regen","r"),("regen","chk","r")]
def branch_svg():
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 340" role="img" aria-label="正常执行 / 模型超时 / 人工退回 三分支总图" class="branch-svg" font-family="PingFang SC,Noto Sans SC,sans-serif">',
         f'<rect width="960" height="340" fill="{C["paper"]}"/>']
    for a, b, cls in EDGES:
        x1, y1, _ = NODES[a]; x2, y2, _ = NODES[b]
        if y1 == y2: X1, Y1, X2, Y2 = x1+120, y1+20, x2, y2+20
        elif y2 < y1: X1, Y1, X2, Y2 = x1+60, y1, x2+60 if x2 == x1 else x2, y2+40 if x2 == x1 else y2+20
        else:
            if x2 > x1 or x2 == x1: X1, Y1, X2, Y2 = x1+60, y1+40, x2+60, y2
            else: X1, Y1, X2, Y2 = x1, y1+20, x2+120, y2+20
        if a == "local": X1, Y1, X2, Y2 = x1+120, y1+20, x2+60, y2
        if a == "regen": X1, Y1, X2, Y2 = x1+60, y1, x2+60, y2+40
        if a == "gate" and b == "regen": X1, Y1, X2, Y2 = x1+60, y1+40, x2+120, y2+20
        o.append(f'<line class="e {cls}" data-a="{a}" data-b="{b}" x1="{X1}" y1="{Y1}" x2="{X2}" y2="{Y2}" stroke="{C["rule"]}" stroke-width="2"/>')
    for k, (x, y, t) in NODES.items():
        o.append(f'<g class="nd" data-n="{k}"><rect x="{x}" y="{y}" width="120" height="40" fill="#fffdf7" stroke="{C["rule"]}" stroke-width="1.6"/>')
        for j, ln in enumerate(t.split("|")[:2]):
            o.append(f'<text x="{x+60}" y="{y+17+j*15}" text-anchor="middle" font-size="12" fill="{C["ink"]}">{E(ln)}</text>')
        o.append('</g>')
    o.append(f'<text x="20" y="325" font-size="12" fill="{C["muted"]}">黑＝正常 · 橙＝模型超时 · 虚线＝人工退回 ｜ 自动检查为本机实测（t1–t4）；模型只用来补异常态，规则由人定</text></svg>')
    return "\n".join(o)
(ROOT/"diagrams"/"branch-flows.svg").write_text(branch_svg(), encoding="utf-8")

def score_chart():
    h = 26 * len(repos) + 30
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 {h}" role="img" aria-label="20 个项目加权得分" font-family="PingFang SC,Noto Sans SC,sans-serif">']
    cols = [C["ink"], C["teal"], "#8a8172", "#e9c58a"]
    for i, r in enumerate(repos):
        y = 10 + i * 26
        o.append(f'<text x="250" y="{y+14}" text-anchor="end" font-size="12" fill="{C["ink"]}" font-family="{MONO}">{r["rank"]:02d} {E(r["name"])}</text>')
        x = 260
        for v, col in zip([r["fit"], r["collab"], r["track"], r["maint"]], cols):
            w = v * 5.6
            o.append(f'<rect x="{x:.1f}" y="{y+2}" width="{w:.1f}" height="16" fill="{col}"/>'); x += w
        o.append(f'<text x="{x+8:.1f}" y="{y+15}" font-size="12" fill="{C["ink"]}" font-weight="700">{r["score"]}</text>')
        sc = C["red"] if r["status"]=="实测受限" else (C["ok"] if r["status"]=="实测通过" else C["muted"])
        o.append(f'<text x="890" y="{y+15}" text-anchor="end" font-size="11" fill="{sc}">{E(r["status"])}</text>')
    y = 10 + len(repos) * 26
    for j, (lab, col) in enumerate(zip(["业务适配", "本地远程协同", "运行追踪恢复", "维护许可"], cols)):
        o.append(f'<rect x="{260+j*120}" y="{y+4}" width="10" height="10" fill="{col}"/><text x="{274+j*120}" y="{y+13}" font-size="11" fill="{C["muted"]}">{lab}</text>')
    o.append('</svg>')
    return "\n".join(o)

def render_blocks(blocks, md=False):
    out = []
    for b in blocks:
        t = b[0]
        if t == "h3": out.append(f"### {b[1]}" if md else f"<h3>{E(b[1])}</h3>")
        elif t == "p": out.append(b[1] if md else f"<p>{E(b[1])}</p>")
        elif t == "note": out.append(f"> {b[1]}" if md else f'<p class="note">{E(b[1])}</p>')
        elif t in ("ul", "ol"):
            if md: out.append("\n".join((f"{i+1}. " if t == "ol" else "- ") + x for i, x in enumerate(b[1])))
            else: out.append(f"<{t}>" + "".join(f"<li>{E(x)}</li>" for x in b[1]) + f"</{t}>")
        elif t == "table":
            hd, rows = b[1], b[2]
            if md:
                out.append("| " + " | ".join(hd) + " |\n|" + "---|" * len(hd) + "\n" + "\n".join("| " + " | ".join(str(c).replace("|", "/") for c in r) + " |" for r in rows))
            else:
                out.append('<div class="tw"><table class="ledger"><thead><tr><th class="n">#</th>' + "".join(f"<th>{E(h)}</th>" for h in hd) + "</tr></thead><tbody>" +
                           "".join(f'<tr><td class="n">{i+1:02d}</td>' + "".join(f"<td>{E(str(c))}</td>" for c in r) + "</tr>" for i, r in enumerate(rows)) + "</tbody></table></div>")
        md and out.append("")
    return "\n".join(out)

for key, fn in [("hero", "hero-manual-sm.jpg"), ("desk", "dev-desk-sm.jpg"), ("hmi", "cockpit-knob-sm.jpg")]:
    b = base64.b64encode((ROOT/"assets"/fn).read_bytes()).decode()
    (ROOT/f"assets-data-{key}.js").write_text("window.IMG=window.IMG||{};window.IMG['" + key + "']='data:image/jpeg;base64," + b + "';", encoding="utf-8")

FULL = json.loads((ROOT/"samples"/"full-shas.json").read_text(encoding="utf-8"))
TR = {k: json.loads((ROOT/"trials"/f"{k}_out.json").read_text(encoding="utf-8")) for k in ["t1","t2","t3","t4","t5"]}
T1, T2, T3, T4, T5 = (TR[k] for k in ["t1","t2","t3","t4","t5"])
PAGES = PG.P
NP = len(PAGES)
DATA = dict(genres=PG.GENRES, platforms=PG.PLATFORMS, genre_default=PG.GENRE_DEFAULT, pages=PAGES, global_ex=PG.GLOBAL_EX, platform_ex=PG.PLATFORM_EX)
(ROOT/"pages-data.js").write_text("window.SYS=" + json.dumps(DATA, ensure_ascii=False, separators=(",", ":")) + ";", encoding="utf-8")
(ROOT/"samples"/"pages.json").write_text(json.dumps(DATA, ensure_ascii=False, indent=1), encoding="utf-8")
T1S = T1["summary"]
c2a = [c for c in T2["cases"] if c["name"].startswith("修复前")]; c2b = [c for c in T2["cases"] if c["name"].startswith("修复后")]
F2a, F2b = T2["fuzz"]["修复前"], T2["fuzz"]["修复后"]
T3S = T3["summary"]; T4O = T4["overflow"]

UNIFIED = dict(
  task="输入：一个 2D 动作 RPG（PC 键鼠 + 主机手柄），需要主菜单、设置、暂停、背包、商店、存档 6 个系统页面。处理：写每页的进入来源与返回目标 → 默认焦点与方向键越界 → 三平台差异 → 四类异常态（存档失败 / 网络断开 / 购买失败 / 文本超长）→ 用状态机跑返回栈 → 伪本地化查溢出 → 导出 Markdown + JSON 交给程序。用 20 个项目各自的机制去完成其中一段，看它们能借给这条流程什么。",
  deliver=[f"{NP} 页系统 UI 规则卡（线框 + 进入 / 返回 + 焦点 + 平台差异 + 异常 + 检查项）", "交互文档生成器（Markdown / JSON 下载）", "可用方向键 / 手柄操作的线框 demo", "验证脚本 t1–t5"],
  passc=[f"返回栈定向用例全过、随机测试 0 越界（当前 {sum(1 for c in c2b if c['pass'])}/{len(c2b)}，越界 {sum(F2b['violations'].values())}）", f"demo 键盘 / 手柄 / 返回栈检查 {T1S['passed']}/{T1S['checks']}，axe 0 违规", "每页四类异常态都有处理写法", "零 IP：无商业游戏截图、角色、图标"])

rounds_path = ROOT/"iterations"/"rounds.json"
ROUNDS = json.loads(rounds_path.read_text(encoding="utf-8")) if rounds_path.exists() else []

VERIFY = [
 ("h3","这个网站的价值"),
 ("ul",[ "把方向 14 从「卖游戏 UI 线框」改写成「交给程序就能验收的系统 UI 交互文档包」，并给出 7 天验证方法和止损线。",
        f"提供一个可用的文档生成器：选游戏类型和平台，勾选系统页面，自动生成线框清单、页面跳转与返回栈图、焦点顺序和异常态检查表，可下载 Markdown / JSON。",
        "页面里有一个能用方向键、Enter / Esc 或手柄操作的线框 demo，演示返回栈、焦点记忆、存档失败和文本溢出。",
        "每页附 HMI 迁移说明：焦点导航、返回规则、异常态都能直接讲进座舱作品集。"]),
 ("h3","有效性怎么验证"),
 ("table",["要验证什么","指标","数据从哪里来","当前状态"],[
  ["返回规则不出错",f"修复前定向用例 {sum(1 for c in c2a if c['pass'])}/{len(c2a)}、随机越界 {sum(F2a['violations'].values())}；修复后 {sum(1 for c in c2b if c['pass'])}/{len(c2b)}、越界 {sum(F2b['violations'].values())}","trials/t2_out.json","已实测"],
  ["焦点导航可用",f"背包空间导航 {T3S['passed']}/{T3S['steps']}；demo 键盘与模拟手柄 {T1S['passed']}/{T1S['checks']}","t3 / t1","已实测"],
  ["文本溢出可控",f"伪本地化溢出 {T4O['pseudo']}/{T4['strings']}，允许两行后 {T4O['pseudo_twoLines']}","t4","已实测"],
  ["按键提示依据",f"{T5['mappings']:,} 条手柄映射，guide 键覆盖 {T5['key_coverage']['guide']*100:.1f}%","t5","已实测"],
  ["真机 / 引擎","在 Godot / Unity 中按文档实现一遍并计时","待测","未开始"],
  ["有人愿意付费","7 天咨询 / 购买意向","平台后台（本人查看）","未上架"]]),
 ("h3","必要性怎么判断"),
 ("ul",["已知证据（需求原文，邻近外推，第三方榜单「累计已售」口径）：技术 / 游戏行业求职笔记类 9 个商品累计已售 15,189，中位 199 元；GAMEOFFER-莱瓦汀「游戏策划运营求职课包」199 元，累计 874。",
        "反例（需求原文）：官方 IP 的 UI 图标素材有版权风险，本方向只做抽象线框。",
        "未知：独立游戏作者是否愿意为线框和文档模板付钱、价格接受度。成功线与止损线见 01 ④，都是建议值。"]),
 ("h3","数据、版权与隐私"),
 ("ul",["所有线框都是自己用 SVG / HTML 画的方块和占位文字，没有使用任何商业游戏截图、角色、图标或字体。",
        "3 张示意图为 AI 生成，已标注；首图第一版里的手柄外形接近某品牌（带触控板），已重新生成为通用造型（见第 09 节）。",
        "生成器和 demo 在浏览器本地运行，勾选结果不上传。",
        "手柄映射统计只读取 SDL_GameControllerDB 的公开文本文件，不再分发该文件。"]),
 ("h3","证据口径"),
 ("ul",["GitHub 数据取自 2026-12-17 06:27–06:29（上海时间）的查询，Stars 会变化。",
        "试跑耗时为本机单次运行；无头 Chrome 的结果在不同机器上会有差异。手柄在 t1 中是模拟的 Gamepad API，不是真手柄。",
        "定价、倍数和耗时估算都是建议值或推断，已在原处标注。"])
]

def H(s):
    return f'<header class="sh"><span class="no">{s["no"]}</span><div><h2>{E(s["title"])}</h2><p class="lead">{E(s["lead"])}</p></div></header>'
def stcls(s): return {"实测通过": "ok", "实测受限": "lim"}.get(s, "doc")
def pg(inner, n): return f'<div class="pg" data-pg="— P.{n} —">{inner}</div>'

def page():
    sec = {s["id"]: s for s in S}
    gh = sec["github"]
    rows = "".join(f'<tr class="{"hot" if r["rank"]<=3 else ""}"><td class="n">{r["rank"]:02d}</td><td><a href="#r{r["rank"]:02d}">{E(r["name"])}</a><br><span class="small">★{r["stars"]} · {E(r["lic"])}</span></td><td class="mono">{r["sha"]}<br><span class="small">{r["date"]}</span></td><td class="mono"><b>{r["score"]}</b></td><td><span class="st st-{stcls(r["status"])}">{E(r["status"])}</span></td><td>{E(r["mech"])}</td></tr>' for r in repos)
    cards = "".join(f'<article class="card" id="r{r["rank"]:02d}"><object data="diagrams/repo-{r["rank"]:02d}.svg" type="image/svg+xml" aria-label="{E(r["name"])} 结构图"></object><dl><dt>仓库</dt><dd><a href="https://github.com/{r["name"]}">github.com/{E(r["name"])}</a> · <a href="https://github.com/{r["name"]}/commit/{FULL.get(r["name"], r["sha"])}">commit {r["sha"]}</a></dd><dt>核心机制</dt><dd>{E(r["mech"])}</dd><dt>能借给本包什么</dt><dd>{E(r["borrow"])}</dd><dt>证据</dt><dd>{E(r["ev"])}</dd><dt>试跑指令</dt><dd><code>{E(r["cmd"])}</code></dd></dl></article>' for r in repos)
    fails = [c["name"].split("｜")[1] for c in c2a if not c["pass"]]
    gh_html = H(gh) + f'''
<div class="unified"><h3>统一样题</h3><p>{E(UNIFIED["task"])}</p>
<div class="two"><div><h4>交付物</h4><ul>{"".join(f"<li>{E(x)}</li>" for x in UNIFIED["deliver"])}</ul></div>
<div><h4>通过标准</h4><ol>{"".join(f"<li>{E(x)}</li>" for x in UNIFIED["passc"])}</ol></div></div>
<ul class="small"><li>查询方式：按状态机、空间导航、伪本地化 / 国际化、手柄输入与映射、游戏引擎 UI、游戏 UI 库、开源游戏示例七类列候选，再用 repo: 精确核验 Stars、许可证和归档状态，并用 listCommits 取最新 commit。</li><li>候选 26 个，实纳 20 个。排除 6 个：<ul>{"".join(f"<li>{E(k)}：{E(v)}</li>" for k, v in EXCLUDED.items())}</ul></li><li>评分：业务适配 40 + 本地远程协同 30 + 运行追踪恢复 20 + 维护许可 10；Stars 只在同分时排序。「协同」在本方向指：设计文档里的写法能不能直接对应到引擎 / 代码里的属性；「追踪恢复」指：有没有明确的状态、返回和错误处理。</li></ul></div>
<h3>加权得分</h3><div class="chart">{score_chart()}</div>
<h3>排名总表</h3>
<div class="tw"><table class="ledger dense"><thead><tr><th class="n">#</th><th>项目</th><th>commit</th><th>得分</th><th>状态</th><th>核心机制</th></tr></thead><tbody>{rows}</tbody></table></div>
<h3>三分支总图：写一页系统 UI 文档</h3>
<div class="branch" id="branch"><div class="tabs" role="tablist" aria-label="分支">
<button class="on" data-b="n" role="tab" aria-selected="true">正常执行</button><button data-b="t" role="tab" aria-selected="false">模型超时</button><button data-b="r" role="tab" aria-selected="false">人工退回</button></div>
<div class="tabs"><button class="step" id="stepBtn" type="button">逐步播放 ▸</button></div>
<div class="svgwrap">{branch_svg()}</div>
<p id="branchNote" class="note" aria-live="polite"></p></div>
<h3>Top 3 试跑结果（另补测 1 个 + 自制 demo）</h3>
<div class="tw"><table class="ledger"><thead><tr><th class="n">#</th><th>项目</th><th>做了什么</th><th>结果</th></tr></thead><tbody>
<tr><td class="n">01</td><td>statelyai/xstate {E(T2["xstate"])}</td><td>把返回栈、存档、商店写成三个并行区域的状态机；10 条定向用例 + 1000 局 × 50 步随机事件，检查返回栈为空、余额为负、写入中被返回、弹窗中退出商店等越界</td><td><span class="st st-ok">实测通过</span> 修复前 {sum(1 for c in c2a if c["pass"])}/{len(c2a)}：{E("；".join(fails))}。原因：并行区域里同一个「返回」事件被页面栈和弹窗同时处理。加「输入所有权」守卫（弹窗 / 写入中时页面栈不响应返回、打开、回主菜单）后 {sum(1 for c in c2b if c["pass"])}/{len(c2b)}；随机测试写入中被返回 {F2a["violations"]["leftWhileSaving"]} → {F2b["violations"]["leftWhileSaving"]}，弹窗中离开商店 {F2a["violations"]["leftShopInModal"]} → {F2b["violations"]["leftShopInModal"]}。守卫改了 3 版才归零（第一版只拦返回，仍剩 1 + 4 次）。</td></tr>
<tr><td class="n">02</td><td>NoriginMedia/Norigin-Spatial-Navigation {E(T3["norigin"])}</td><td>React 搭一个背包：左侧 3 个分类标签、5×4 格子、底部 2 个按钮；Playwright 按方向键记录焦点路径</td><td><span class="st st-ok">实测通过</span> {T3S["passed"]}/{T3S["steps"]} 步符合预期：行尾不换行，越界进分类栏，回到格子时落在记忆的格子（it-5），按钮区向上回到 it-15。注意：进入分类栏落在第一个标签而不是几何上最近的标签（分组记忆优先）；document.activeElement 始终是 {E(T3["domFocus"]["active"])}、页面 {T3["domFocus"]["tabbable"]} 个 tabindex，焦点是虚拟的。</td></tr>
<tr><td class="n">03</td><td>tryggvigy/pseudo-localization {E(T4["pseudo_localization"])}</td><td>25 条系统 UI 文案（主菜单、设置、背包、商店、存档、按键提示）按中文宽度排版，在 Chrome 里量中文、英文、伪本地化三种文本是否溢出，再试两种处理</td><td><span class="st st-ok">实测通过</span> 溢出：中文 {T4O["zh"]}、英文 {T4O["en"]}、伪本地化 {T4O["pseudo"]}（字符数平均 ×{T4["expand_pseudo_over_en_chars"]}）。允许两行后剩 {T4O["pseudo_twoLines"]}，只缩字号到 12px 剩 {T4O["pseudo_shrinkTo12px"]}。最紧的是 96px 的设置标签页（4/4 溢出）。</td></tr>
<tr><td class="n">+</td><td>mdqinc/SDL_GameControllerDB（commit {T5["commit"][:7]}）</td><td>下载该 commit 的 gamecontrollerdb.txt，统计平台分布、各按键覆盖率和手柄家族</td><td><span class="st st-ok">实测通过</span> {T5["mappings"]:,} 条映射；start {T5["key_coverage"]["start"]*100:.1f}%、back {T5["key_coverage"]["back"]*100:.1f}%、guide 只有 {T5["key_coverage"]["guide"]*100:.1f}%；任天堂系名称 {T5["name_families"]["nintendo"]} 条。a/b/x/y 表示位置而不是印字，确认 / 返回的提示必须按手柄家族换。</td></tr>
<tr><td class="n">+</td><td>自制线框 demo + axe-core {E(T1["axe_version"])}</td><td>本页 05 节的 demo：键盘和模拟 Gamepad API（Xbox 与任天堂布局）走主菜单 → 设置 → 游戏 → 暂停 → 背包 / 存档，检查返回栈、焦点记忆、存档失败、文本溢出</td><td><span class="st st-ok">实测通过</span> {T1S["passed"]}/{T1S["checks"]}；axe 违规：{"、".join(f"{k} {v}" for k, v in T1S["axe_violations"].items())}（反向对照的 1 条说明检测有效）。和 Norigin 不同，demo 用真实按钮和 DOM 焦点，读屏与 Tab 键都能跟随。</td></tr>
</tbody></table></div>
<p class="note">最值得移植的一项机制：<b>状态图里的「输入所有权」</b>：返回键、确认键在任何时刻只有一个处理者，按 弹窗 &gt; 写入中 &gt; 子页 &gt; 页面 的顺序决定。XState 的并行区域默认会把一个事件同时交给所有区域，正是这一点在 t2 里造成「确认框里按返回，连商店也关了」。本包把它写成每页必填的一条规则（「返回只关最上层」），并在生成器的异常检查表里列为必检项；座舱 HMI 里旋钮按压、方向盘返回键同样适用。</p>
<h3>逐项图解与试跑指令</h3><div class="cards">{cards}</div>
'''
    risks_html = H(dict(no="07", title="20 项风险：方向 14 × HMI 主线", lead="每一项给出在本方向上的具体做法和可检测信号。")) + '<div class="tw"><table class="ledger dense"><thead><tr><th class="n">#</th><th>风险</th><th>本方向做法</th><th>检测信号</th></tr></thead><tbody>' + "".join(f'<tr><td class="n">{i+1:02d}</td><td><b>{E(a)}</b></td><td>{E(b)}</td><td>{E(c)}</td></tr>' for i, (a, b, c) in enumerate(RISKS)) + '</tbody></table></div>'
    models_html = H(dict(no="08", title="20 个思维模型核对", lead="逐项对照网站内容；原清单缺少状态图、输入和本地化方面的模型，补充 6 个。")) + '<div class="tw"><table class="ledger dense"><thead><tr><th class="n">#</th><th>模型</th><th>在方向 14 的落点</th><th>在哪里看</th></tr></thead><tbody>' + "".join(f'<tr><td class="n">{i+1:02d}</td><td><b>{E(a)}</b></td><td>{E(b)}</td><td>{E(c)}</td></tr>' for i, (a, b, c) in enumerate(MODELS)) + '</tbody></table></div><h3>补充模型</h3><ul>' + "".join(f"<li><b>{E(a)}</b>：{E(b)}</li>" for a, b in EXTRA) + '</ul>'
    rounds_html = H(dict(no="09", title="去 AI 味：5 轮迭代记录", lead="每轮写发现、改动和检查结果。检查由脚本或截图完成，原始记录见 iterations/ROUND_LOG.md。")) + '<ol class="rounds">' + "".join(f'<li><b>R{x["r"]} · {E(x["title"])}</b><p>发现：{E(x["found"])}</p><p>改动：{E(x["change"])}</p><p class="mono small">检查：{E(x["check"])} → {E(x["result"])}</p></li>' for x in ROUNDS) + '</ol>'
    genres = "".join(f'<label class="opt"><input type="radio" name="genre" value="{E(g)}"{" checked" if i == 1 else ""}> {E(g)}</label>' for i, g in enumerate(PG.GENRES))
    plats = "".join(f'<label class="opt"><input type="checkbox" name="plat" value="{E(p)}"{" checked" if p != "移动触屏" else ""}> {E(p)}</label>' for p in PG.PLATFORMS)
    pgs = "".join(f'<label class="opt"><input type="checkbox" name="pg" value="{p["id"]}"> {E(p["name"])}<span class="small">（{E(p["group"])}）</span></label>' for p in PAGES)
    tool_html = f'''<header class="sh"><span class="no">05</span><div><h2>系统 UI 交互文档生成器</h2><p class="lead">选游戏类型和平台，勾选需要的系统页面，右侧自动生成线框清单、页面跳转与返回栈图、焦点导航顺序和异常态检查表，可下载 Markdown 或 JSON 交给程序。全部在浏览器本地运行。</p></div></header>
<div class="gen">
<form id="genForm" onsubmit="return false">
<fieldset><legend>① 游戏类型</legend>{genres}</fieldset>
<fieldset><legend>② 平台</legend>{plats}</fieldset>
<fieldset><legend>③ 系统页面</legend>{pgs}<p><button type="button" class="btn ghost" id="recBtn">按类型重新推荐</button></p></fieldset>
</form>
<div>
<p class="mono small" id="genSum" aria-live="polite"></p>
<div class="out-tabs" role="tablist" aria-label="生成结果">
<button role="tab" id="tab-wf" aria-controls="o-wf" aria-selected="true">线框清单</button><button role="tab" id="tab-flow" aria-controls="o-flow" aria-selected="false" tabindex="-1">跳转与返回栈</button><button role="tab" id="tab-focus" aria-controls="o-focus" aria-selected="false" tabindex="-1">焦点顺序</button><button role="tab" id="tab-ex" aria-controls="o-ex" aria-selected="false" tabindex="-1">异常态检查表</button></div>
<div class="panel" id="o-wf" role="tabpanel" aria-labelledby="tab-wf"></div>
<div class="panel" id="o-flow" role="tabpanel" aria-labelledby="tab-flow" hidden></div>
<div class="panel" id="o-focus" role="tabpanel" aria-labelledby="tab-focus" hidden></div>
<div class="panel" id="o-ex" role="tabpanel" aria-labelledby="tab-ex" hidden></div>
<div class="dlbar"><button type="button" class="btn" id="dlMd">下载 Markdown</button><button type="button" class="btn ghost" id="dlJson">下载 JSON</button></div>
</div></div>
<h3 id="demo">可操作线框 demo：用方向键或手柄走一遍</h3>
<p class="small">点一下左侧画面里的按钮，然后用 <b>方向键</b> 移动、<b>Enter</b> 确认、<b>Esc</b> 返回、<b>P</b> 暂停、<b>Q / E</b> 切标签。接上手柄可以直接用：方向键 / 左摇杆、确认、返回、Start。线框自绘，数据虚构。</p>
<div class="demo-wrap">
<div class="screen" id="screen" role="region" aria-label="可操作线框 demo">
<div class="scr" id="s-title" data-title="主菜单"><h3>主菜单</h3><button class="gbtn" id="b-cont" data-l="继续游戏" disabled>继续游戏</button><button class="gbtn" data-go="game" data-l="新游戏">新游戏</button><button class="gbtn" data-go="settings" data-l="设置">设置</button><button class="gbtn" id="b-quit" data-l="退出到桌面">退出到桌面</button></div>
<div class="scr" id="s-settings" data-title="设置" hidden><h3>设置</h3><div class="gtabs" role="tablist" aria-label="设置分类"><button class="gbtn" data-tab="0" role="tab" aria-selected="true" data-l="画面">画面</button><button class="gbtn" data-tab="1" role="tab" aria-selected="false" data-l="音频">音频</button><button class="gbtn" data-tab="2" role="tab" aria-selected="false" data-l="辅助功能">辅助功能</button></div><button class="gbtn" data-slider="vol" data-l="主音量">主音量 70</button><button class="gbtn" data-slider="sub" data-l="字幕背景不透明度">字幕背景不透明度 50</button><button class="gbtn" data-l="恢复默认" id="b-reset">恢复默认</button></div>
<div class="scr" id="s-game" data-title="游戏中" hidden><h3>游戏中</h3><p style="margin:0 0 8px">按 Esc / P / Start 暂停。</p><button class="gbtn" data-go="inv" data-l="打开背包">打开背包</button></div>
<div class="scr" id="s-pause" data-title="暂停" hidden><h3>暂停</h3><button class="gbtn" id="b-resume" data-l="继续">继续</button><button class="gbtn" data-go="settings" data-l="设置">设置</button><button class="gbtn" data-go="save" data-l="存档">存档</button><button class="gbtn" data-go="inv" data-l="背包">背包</button><button class="gbtn" id="b-totitle" data-l="返回主菜单">返回主菜单</button></div>
<div class="scr" id="s-inv" data-title="背包" hidden><h3>背包</h3><div style="display:flex;gap:14px"><div class="gtabs" style="flex-direction:column" data-group="itabs"><button class="gbtn" data-g="itabs" data-l="全部">全部</button><button class="gbtn" data-g="itabs" data-l="武器">武器</button><button class="gbtn" data-g="itabs" data-l="消耗品">消耗品</button></div><div class="inv" id="invGrid"></div></div></div>
<div class="scr" id="s-save" data-title="存档" hidden><h3>存档</h3><button class="gbtn" data-slot="1" data-l="存档 1 · 灯塔">存档 1 · 灯塔</button><button class="gbtn" data-slot="2" data-l="存档 2 · 码头">存档 2 · 码头</button><button class="gbtn" data-slot="3" data-l="空存档位">空存档位</button></div>
<div class="modal" id="dm" hidden><div class="box" role="dialog" aria-modal="true" aria-labelledby="dmT"><h3 id="dmT">—</h3><p id="dmP" style="margin:0 0 8px"></p><div id="dmB"></div></div></div>
<div class="toast" id="toast" role="status" hidden></div>
<div class="prompts" id="prompts" aria-hidden="true"></div>
</div>
<div class="side">
<fieldset><legend>输入设备</legend><label class="opt"><input type="radio" name="dev" value="kbm" checked> 键鼠</label><label class="opt"><input type="radio" name="dev" value="xbox"> 手柄 · Xbox 布局</label><label class="opt"><input type="radio" name="dev" value="nin"> 手柄 · 任天堂布局（确认在右）</label></fieldset>
<fieldset><legend>异常与本地化</legend><label class="opt"><input type="checkbox" id="failSave"> 模拟存档失败</label><label class="opt"><input type="checkbox" id="pseudo"> 伪本地化文本</label><label class="opt">溢出处理 <select id="ovf"><option value="ell">省略号</option><option value="two">允许两行</option></select></label><p class="mono small" id="ovfCount"></p></fieldset>
<h4>返回栈</h4><div class="stack" id="stack" aria-live="polite"></div>
<h4>操作记录</h4><div class="log" id="log" role="log" tabindex="0" aria-label="操作记录"></div>
</div></div>'''
    toc = "".join(f'<a href="#{a}">{b}</a>' for a, b in [("tool","05 生成器"),("demo","demo"),("brief","01 需求"),("salary","02 年薪"),("github","03 GitHub"),("principles","04 七问"),("scale","06 百倍"),("risks","07 风险"),("models","08 模型"),("rounds","09 迭代"),("verify","10 验证")])
    body = [f'''<section id="top" class="hero"><div class="hero-txt"><p class="kicker"><span>SIDEBIZ · 14</span> SYSTEM UI MANUAL</p>
<h1>按下 Ⓑ，<br>该回到<span class="blk">哪一页</span>？</h1>
<p>系统 UI 里有四件事最容易在提测时才暴露：返回键回到哪、手柄焦点停在哪、存档失败怎么提示、文本超长怎么放。这一页拿 4 个开源项目实测了这四件事，再回答：一套<b>交给程序就能验收的系统 UI 线框 + 交互文档</b>能不能卖，并用 7 天验证有没有人愿意付钱。</p>
<ul class="facts"><li><b>{NP}</b><span>个系统页面<br>与全局规则</span></li><li><b>{sum(F2a["violations"].values())}→{sum(F2b["violations"].values())}</b><span>返回栈越界<br>修复前 → 后（t2）</span></li><li><b>20</b><span>个 GitHub 项目<br>{sum(1 for r in repos if r["status"] == "实测通过")} 个本机实测</span></li></ul>
<nav class="toc" aria-label="目录">{toc}</nav></div>
<figure class="hero-img"><img data-img="hero" alt="摊开的游戏说明书：左页是主菜单线框，橙色框标出焦点；右页是一个通用手柄示意，带编号说明框" width="1280" height="720"><figcaption>示意图（AI 生成）</figcaption></figure></section>''']
    body.append(f'<section id="tool">{pg(tool_html, "05")}</section>')
    Q = chr(34)
    def fig(key, alt, cap): return f'<figure class={Q}inline-img{Q}><img data-img={Q}{key}{Q} alt={Q}{alt}{Q} width={Q}720{Q} height={Q}540{Q}><figcaption>{cap}</figcaption></figure>'
    body.append(f'<section id="brief">{pg(H(sec["brief"]) + render_blocks(sec["brief"]["blocks"]) + fig("desk", "桌面俯视：通用手柄、键盘、用箭头连起来的页面流程卡片，显示器里是方块线框", "从页面流程到交给程序（示意图，AI 生成）"), "01")}</section>')
    body.append(f'<section id="salary">{pg(H(sec["salary"]) + render_blocks(sec["salary"]["blocks"]), "02")}</section>')
    body.append(f'<section id="github">{pg(gh_html, "03")}</section>')
    body.append(f'<section id="principles">{pg(H(sec["principles"]) + render_blocks(sec["principles"]["blocks"]), "04")}</section>')
    body.append(f'<section id="scale">{pg(H(sec["scale"]) + render_blocks(sec["scale"]["blocks"]) + fig("hmi", "中控台旋钮和方向盘方向键，中控屏是一格格方块，其中一格有橙色焦点框", "同一套焦点规则，用在座舱旋钮上（示意图，AI 生成）"), "06")}</section>')
    body.append(f'<section id="risks">{pg(risks_html, "07")}</section>')
    body.append(f'<section id="models">{pg(models_html, "08")}</section>')
    body.append(f'<section id="rounds">{pg(rounds_html, "09")}</section>')
    links = " · ".join(f'<a href={Q}{u}{Q}>{t}</a>' for t, u in [("report.md","report.md"),("pages.json","samples/pages.json"),("t1","trials/t1_out.json"),("t2","trials/t2_out.json"),("t3","trials/t3_out.json"),("t4","trials/t4_out.json"),("t5","trials/t5_out.json"),("verified-repos.json","samples/verified-repos.json")])
    body.append(f'<section id="verify" class="verify">{pg(H(dict(no="10", title="价值、有效性与数据验证", lead="本页是全站唯一的验证说明页。")) + render_blocks(VERIFY) + f"<p class={Q}small{Q}>文件：{links}</p>", "10")}</section>')
    return f'''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>14 · 独立游戏系统 UI 线框 + 交互文档标准包</title>
<meta name="description" content="{NP} 个独立游戏系统 UI 页面的抽象线框与交互文档：进入 / 返回、默认焦点、三平台差异、存档失败 / 断网 / 购买失败 / 文本超长；文档生成器与可用手柄操作的线框 demo；20 个 GitHub 项目核验。">
<link rel="icon" href="data:,"><link rel="stylesheet" href="styles.css"></head><body>
<main>
{"".join(body)}
</main>
<footer><span>方向 14 · 2026-12-17 · 证据口径见 #verify</span><a href="#top">回到顶部 ↑</a></footer>
<script src="pages-data.js"></script><script src="assets-data-hero.js"></script><script src="assets-data-desk.js"></script><script src="assets-data-hmi.js"></script><script src="app.js"></script></body></html>'''
(ROOT/"index.html").write_text(page(), encoding="utf-8")

md = ["# 方向 14｜独立游戏通用系统 UI 线框 + 交互文档标准包 — 完整报告", "", "在线：https://wulinjun007.github.io/sidebiz-14-indie-game-system-ui-kit/", ""]
for s in S:
    md.append(f"## {s['no']} {s['title']}"); md.append(s["lead"]); md.append("")
    if s["id"] == "github":
        md.append("### 统一样题"); md.append(UNIFIED["task"]); md.append(""); md.append("**交付物**"); md += [f"- {x}" for x in UNIFIED["deliver"]]
        md.append(""); md.append("**通过标准**"); md += [f"{i+1}. {x}" for i, x in enumerate(UNIFIED["passc"])]
        md.append("\n候选 26 个，排除：" + "；".join(f"{k}（{v}）" for k, v in EXCLUDED.items()) + "。实纳 20 个。\n")
        md.append("| # | 项目 | commit | 日期 | ★ | 许可 | 适配/协同/追踪/维护 | 总分 | 状态 |\n|---|---|---|---|---|---|---|---|---|")
        md += [f"| {r['rank']} | {r['name']} | {r['sha']} | {r['date']} | {r['stars']} | {r['lic']} | {r['fit']}/{r['collab']}/{r['track']}/{r['maint']} | {r['score']} | {r['status']} |" for r in repos]
        md.append(f"\n### Top 3 试跑（另补测 1 个 + 自制 demo）\n- xstate {T2['xstate']}：修复前 {sum(1 for c in c2a if c['pass'])}/{len(c2a)}，随机越界 {sum(F2a['violations'].values())}；加输入所有权守卫后 {sum(1 for c in c2b if c['pass'])}/{len(c2b)}，越界 {sum(F2b['violations'].values())}\n- Norigin {T3['norigin']}：背包导航 {T3S['passed']}/{T3S['steps']}；DOM 焦点始终 {T3['domFocus']['active']}\n- pseudo-localization {T4['pseudo_localization']}：溢出 中文 {T4O['zh']} / 英文 {T4O['en']} / 伪本地化 {T4O['pseudo']}（共 {T4['strings']}），两行后 {T4O['pseudo_twoLines']}\n- SDL_GameControllerDB：{T5['mappings']} 条，guide 覆盖 {T5['key_coverage']['guide']}\n- 自制 demo：{T1S['passed']}/{T1S['checks']}，axe {T1S['axe_violations']}")
        for r in repos:
            md += ["", f"#### #{r['rank']:02d} {r['name']}", f"- 核心机制：{r['mech']}", f"- 可借用：{r['borrow']}", f"- 位置：{r['where']}", f"- 证据：{r['ev']}", f"- 图：diagrams/repo-{r['rank']:02d}.svg", f"- 试跑：{BT}{r['cmd']}{BT}"]
        md.append("\n最值得移植：状态图里的「输入所有权」，返回键任何时刻只有一个处理者（弹窗 > 写入中 > 子页 > 页面）。三分支总图：diagrams/branch-flows.svg。\n")
    else:
        md.append(render_blocks(s["blocks"], md=True)); md.append("")
    if s["id"] == "principles":
        md.append("## 05 网站、生成器与 demo"); md.append(f"系统 UI 交互文档生成器：{len(PG.GENRES)} 种游戏类型 × {len(PG.PLATFORMS)} 个平台，{NP} 个页面可勾选；输出线框清单、跳转与返回栈图、焦点顺序、异常态检查表，下载 Markdown / JSON。线框 demo 支持键盘与 Gamepad API（Xbox / 任天堂布局）。\n")
        for p in PAGES:
            md += [f"### {p['name']}（{p['group']}）", p["purpose"], f"- 进入：{'、'.join(p['enter'])}", f"- 返回：{p['back']}", "- 焦点：" + "；".join(p["focus"])] + [f"- {k}：{v}" for k, v in p["ctrl"].items()] + [f"- 异常·{a}：{b}" for a, b in p["states"]] + [f"- 常见错误：{p['anti']}", "- 检查项：" + "；".join(p["checks"]), f"- HMI 迁移：{p['hmi']}", ""]
md.append("## 07 20 项风险\n\n| # | 风险 | 做法 | 检测信号 |\n|---|---|---|---|"); md += [f"| {i+1} | {a} | {b} | {c} |" for i, (a, b, c) in enumerate(RISKS)]
md.append("\n## 08 思维模型\n\n| # | 模型 | 落点 | 在哪里看 |\n|---|---|---|---|"); md += [f"| {i+1} | {a} | {b} | {c} |" for i, (a, b, c) in enumerate(MODELS)]
md.append("\n补充："); md += [f"- {a}：{b}" for a, b in EXTRA]
md.append("\n## 09 五轮迭代"); md += [f"- R{x['r']} {x['title']}：{x['change']}（检查：{x['check']} → {x['result']}）" for x in ROUNDS]
md.append("\n## 10 价值、有效性与数据验证\n"); md.append(render_blocks(VERIFY, md=True))
(ROOT/"report.md").write_text("\n".join(md), encoding="utf-8")
bad = [p["id"] for p in PAGES if not (p["purpose"] and p["enter"] and p["back"] and p["focus"] and len(p["ctrl"]) == 3 and len(p["states"]) >= 4 and p["anti"] and len(p["checks"]) >= 4 and p["hmi"] and p["wf"])]
print("built", len(repos), NP, "bad", bad, (ROOT/"index.html").stat().st_size, (ROOT/"report.md").stat().st_size)
