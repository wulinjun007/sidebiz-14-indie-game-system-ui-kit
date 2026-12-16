# 方向 14 · 独立游戏通用系统 UI 线框 + 交互文档标准包

在线页面：https://wulinjun007.github.io/sidebiz-14-indie-game-system-ui-kit/

一套交给程序就能验收的系统 UI 文档包的调研与样板。覆盖 11 个页面和全局规则：主菜单、设置、暂停、背包、商店、任务、成就、存档、新手引导、手柄与键鼠焦点导航、本地化溢出。

## 页面里有什么
- **系统 UI 交互文档生成器**：选游戏类型、平台（PC 键鼠 / 主机手柄 / 移动触屏）和系统页面，生成线框清单、跳转与返回栈图、焦点顺序和异常态检查表（存档失败 / 网络断开 / 购买失败 / 文本超长），可下载 Markdown 或 JSON。
- **可操作的线框 demo**：方向键、Enter / Esc、P、Q / E，或者用手柄（标准映射；可切 Xbox / 任天堂布局）走一遍返回栈、焦点记忆、存档失败和伪本地化溢出。
- 20 个 GitHub 项目评分（每个都用 listCommits 核验过）、Top 3 + 1 实测、第一性原理 7 问、年薪四档、百倍分析、20 条风险、20 个思维模型、5 轮去 AI 味记录。

## 文件
- `index.html` / `styles.css` / `app.js`：静态页面，无构建步骤
- `report.md`：完整报告
- `samples/`：页面数据、仓库排名、核验记录
- `trials/`：试跑脚本与结果（t1 demo 与手柄、t2 XState 返回栈、t3 Norigin 焦点、t4 伪本地化、t5 手柄映射统计、shot14 整站检查）
- `iterations/ROUND_LOG.md`：5 轮迭代记录
- `diagrams/`：20 张仓库结构图 + 三分支图

## 复跑
```
cd trials && npm i
node t2_xstate_backstack.mjs && node t3_norigin_focus.mjs && node t4_pseudo_overflow.mjs && python3 t5_gamecontrollerdb.py
python3 -m http.server 8914 --bind 127.0.0.1 &   # 在仓库根目录
URLX=http://127.0.0.1:8914/index.html node t1_demo_input.mjs && node shot14.mjs
```

## 版权
线框全部自绘（SVG / HTML 方块 + 占位文字），未使用任何商业游戏截图、角色、图标或字体。3 张示意图为 AI 生成并已标注。定价、成功线、止损线都是建议值。
