// src/client/settings-compact.ts — 官方设置键"变小 + 与模式键并排"（用户 2026-08-15 定案，v4）。
//
// 官方结构（0.2.0 / 0.2.1 产物实测；0.1.x 至今未变）：
//   .<hash>_footArea (flex column, position:static)
//     ├─ .<hash>_footerActions        → renderSlot("sidebar.footer.action")  ← 模式键在这行
//     └─ .<hash>_settingsArea         → renderSlot("sidebar.settings")       ← 官方 SettingsRoot
//                                           └─ .<hash>_triggerRow
//                                                 └─ button.<hash>_trigger（0.2 宽条：
//                                                    width:auto; flex:1; height:42px；
//                                                    0.1 是 calc(100%+8px)/34px）
//   rail（侧栏收起）时 root 带 .<hash>_collapsed，trigger 另带 .<hash>_rail（36x36 圆钮）。
//
// ── 0.2 迁移要点：类名哈希**跨构建不稳定** ──────────────────────────────────
// 官方类名是 CSS Modules 哈希，前缀由**构建机的源码绝对路径**决定，因此同一个版本号
// （0.2.0-rc.2-04f392c）在两处产物里哈希不同（已逐字节核对，CSS 本体除哈希外完全一致）：
//   · npm 包（@deepseek-ai/dsh-client-ui-sidebar / -settings-general）：
//       hHd-Xa_footArea / hHd-Xa_footerActions / hHd-Xa_settingsArea / hHd-Xa_collapsed
//       VOzbGW_trigger  / VOzbGW_triggerRow    / VOzbGW_overlay
//   · 桌面端 app.asar 内自带的那份（**用户在跑的 GUI 用的就是这份**）：
//       _2H3hWW_footArea / _2H3hWW_footerActions / _2H3hWW_settingsArea / _2H3hWW_collapsed
//       wCInkW_trigger   / wCInkW_triggerRow     / wCInkW_overlay
// 所以这里**不再写死任何一个哈希前缀**，一律用 `[class*="<key>"]` 子串匹配 —— 两套哈希
// 都命中，下次官方换构建机也不用改。
//
// ── 0.2 官方新增、与本段 CSS 有交互的三条规则（务必别"修"坏） ──────────────
// 1) `[data-windows-titlebar] .<hash>_collapsed .<hash>_footArea{display:none}`
//    特异性 (0,3,0)，**高于**本文件 `.collapsed .footArea{display:flex}` 的 (0,2,0)。
//    这是有意的：Windows 桌面端收起侧栏时整条栏宽为 0（不是 56px 轨道），脚部自然应当
//    隐藏。**不要**给本文件的收起态规则加 !important 去抢回 display —— 那会在 Windows
//    桌面端把脚部强行画到 0 宽度的栏里。web（56px 轨道）下没有该属性，收起态规则照常生效。
// 2) 官方 0.2 的 settingsArea **没有** position/z-index（不创建层叠上下文），所以旧版
//    给 overlay 打 `z-index:1200 !important` 的补丁不再必要 —— settingsArea 上显式
//    `z-index:auto`，从根上保证设置弹窗（portal 到 body 的 fixed 层）不会被困住。
// 3) **settings.launcher 会整体顶掉 settings.trigger**（官方账号插件
//    dsh-client-ui-settings-account 占用；0.2.1 桌面 payload 的 web profile 实测同样占用，
//    席位里也是「头像 + 用户名」）。席位一旦被别人的 launcher 占用，本插件的
//    32×32 紧凑布局必须整体让位，否则会把「头像 + 用户名」整行压扁并与模式键重合 ——
//    所以下面所有紧凑规则都挂在 `:has([data-fm-settings-trigger])` 这个**本插件自有标记**
//    之下（见 IconOnlySettingsTrigger.tsx），不做任何官方哈希的猜测。
//
// 类名 key（footArea / footerActions / settingsArea）在官方产物里只以哈希形式出现在
// className 上，没有任何 data-* 锚点，故只能用子串选择器；这三/四个 key 足够独特
// （`footerActions` 不含 `footArea` 子串，不会互相误伤）。
//
// v4 布局（用户逐轮反馈定稿）：
//   - 已移除插件管理功能，底栏只剩 设置键 + MA 模式键。
//   - wide（展开）：设置键最左、与模式键 32x32 同尺寸同行、行高紧凑、按钮区上缘浅灰分隔线。
//     settingsArea 的 top 必须与 footArea 的 padding-top 同步（8px），否则 absolute 相对
//     padding box 外沿定位会使设置键与模式键行错位。footerActions 右移 36px 给设置键让位
//     （32px 键宽 + 4px 间距）。
//   - collapsed（整栏收起）：MA 键在上、设置键在最下边，竖直居中排列，两个都是 36x36。

const CSS = `
/* ── 底栏高度压缩（用户 2026-10 定案）────────────────────────────────────────
   诉求：把纵向空间尽可能留给「工作区」与「区文件树」两棵树；底栏那一条（用户头像所在
   的区域）行高压到最小。
   原来 64px = padding 8+3 + settingsArea 52 + 里面的 triggerRow 44。
   压到 26px = padding 1+1 + settingsArea/triggerRow 24。
   24px 是**物理下限**：官方账号头像本身就是 24px，行高再小就会裁到头像 ——
   而按本项目既有原则，官方账号控件的**内部**一律不碰（只动席位盒模型）。
   为此底栏里的 MA 模式键也同步从 32 缩到 24（见下方 footerActions 规则），
   与「插件」入口同尺寸。 */
/* justify-content:center 是官方本来就有的 flex column（文件头实测）之上补的一条：
   把席位在底栏里**纵向居中**。

   ⚠️ padding 必须是 5px 上 / 6px 下，**不能对称**。用户 2026-10 报"三个图标没有纵向
   居中于左下角区"，实测根因就在这：footArea 有 1px 的**上边框**，而边框不参与
   justify-content 的居中计算 —— 对称 padding（3.5/3.5、5.5/5.5）会让 24px 的内容行
   整体下移约 0.5px（实测：所有键中心 877，底栏中心 876）。
   补偿式：要让内容行中心 == 边框盒中心，
     padding-top = (H − 1 − 24) / 2 − 0.5 = 5（H=36），padding-bottom = H − 1 − 24 − 5 = 6。
   底栏高度每改一次这条都要重算。 */
[class*="footArea"]{position:relative;padding:5px 0 6px;border-top:1px solid var(--dsw-alias-border-l1);justify-content:center}

/* 账号行里的 trigger 也必须**落在同一像素行**。实测它比其余三个键高 2px
   （trigger 863..887；MA / 插件 / settingsArea 都是 865..889），而它的 computed margin 是 0、
   box-sizing 是 border-box、height 24 —— 位移不来自 margin/height，是官方自带的其他偏移。
   这里不猜是哪一条，直接把盒模型归零：静态定位、无位移、居中、无纵向外边距。 */
/* 账号行内部**整条链**都归一。官方结构是 triggerRow > (AccountMenu root) > trigger，
   而位移不在 trigger 上（它的 margin/height 都正常、align-self 也已是 center），
   实测整条链仍比其余键高 2px —— 说明偏移写在中间某层。
   与其继续逐层猜，这里把 triggerRow 及其**全部后代**统一归零：静态定位、无上下位移、
   无纵向外边距、无 transform、24px 高。!important 是刻意的：官方那层的选择器特异性
   未知，靠常规优先级打不过它，而这几个属性本来就是我们要强行统一的表现层属性，
   且账号菜单本体是 portal 到 body 的，不受这里影响。 */
[class*="footArea"]:not(:has([data-fm-settings-trigger])) [class*="settingsArea"] [class*="triggerRow"],
[class*="footArea"]:not(:has([data-fm-settings-trigger])) [class*="settingsArea"] [class*="triggerRow"] :not([role="tooltip"]){box-sizing:border-box;height:24px;min-height:0;position:static!important;top:auto!important;bottom:auto!important;margin-top:0!important;margin-bottom:0!important;transform:none!important;align-self:center}
/* 2026-10-24（用户报「鼠标移到『新版本』上会和用户按钮一起闪」）：官方 Tooltip 的气泡
   是 triggerRow 的**直接子元素**，自身是 position:fixed + 内联 left/top。上面那条 * 规则
   会把气泡改成 static，气泡于是变成 flex 项（118px 宽）挤进账号行：账号宽度从 200 缩到
   74、用户名被截成「t…」，按钮本身也被向左顶 126px —— 鼠标一碰就跳，看起来就是两个
   按钮一起闪。这里排除 role=tooltip 的气泡（保持官方 fixed 定位、不参与布局），
   气泡内部文字再恢复自适应行高（否则会被上面那条压成 24px）。 */
[class*="footArea"]:not(:has([data-fm-settings-trigger])) [class*="settingsArea"] [class*="triggerRow"] [role="tooltip"] *{height:auto!important;min-height:0}
/* 行高压缩**必须带门**：席位被第三方 launcher 占用时（既不是本插件的单图标 trigger，
   也不是官方账号行）我们一概不碰 —— 那条规则原本就是为了防"压扁别人的控件"而立的，
   这里同样遵守。两个门各写一遍，方向与下面各自的紧凑布局一致。 */
[class*="footArea"]:has([data-fm-settings-trigger]) [class*="settingsArea"],
[class*="footArea"]:has([data-fm-settings-trigger]) [class*="triggerRow"],
[class*="footArea"]:not(:has([data-fm-settings-trigger])) [class*="settingsArea"],
[class*="footArea"]:not(:has([data-fm-settings-trigger])) [class*="triggerRow"]{height:24px;min-height:0}
[class*="footArea"]:has([data-fm-settings-trigger]) [class*="trigger"]:not([class*="triggerRow"]),
[class*="footArea"]:not(:has([data-fm-settings-trigger])) [class*="trigger"]:not([class*="triggerRow"]){height:24px;min-height:0}
/* 只收**纵向**外边距：官方 triggerRow 的 margin:4px -2px 里，左右那 -2px 是它的横向
   几何（账号行靠它铺满），一律留着；上下的 4px 是纯留白，收掉。 */
[class*="footArea"]:has([data-fm-settings-trigger]) [class*="triggerRow"],
[class*="footArea"]:not(:has([data-fm-settings-trigger])) [class*="triggerRow"]{margin-top:0;margin-bottom:0}
/* 底栏里的 MA 模式键：24x24，与「插件」入口同尺寸。这是我们自己的按钮，不需要门。
   收起态（轨道）另有更高特异性的 36x36 规则在后，不受影响。 */
[class*="footArea"] [class*="footerActions"] .fm-mk-btn{width:24px;height:24px}

/* ── 把官方「插件」等全局面板入口搬到底栏、紧挨 MA 左侧（用户 2026-10 定案）─────
   实测结构（0.2.0-rc.2 桌面产物）：
     div.<root>                                ← 侧栏列，280x900
       ├─ div                                  （空占位）
       ├─ nav.<hash>panelList                  ← 「插件」入口，[14,70 252x36]
       │    └─ button.<hash>panelRow > span.panelGlyph + span.panelTitle
       ├─ div.<hash>regionArea                 ← 工作区 + 区文件树
       └─ div.<hash>footArea                   ← 底栏
   panelList 与 footArea 那时是**兄弟**：把 root 变成定位上下文，就能把这一列
   绝对定位到底栏那一行里去。官方按钮**原样留在 DOM 里**，因此点它照旧切到对应面板，
   行为一点没变 —— 这里只改它画在哪，不接管它的任何逻辑。
   顺带的好处：panelList 脱离文档流后，regionArea 自动吃掉它让出的整行（约 44px）。

   【0.3.0 迁移：root 不再直接持有 panelList，侧栏内部改成 grid 滚动区】
   0.3.0 的侧栏结构（dsh-client-ui-sidebar 0.3.0-rc.2 源码实测）：
     div.root (flex column, padding 6px 8px)          ← 0.2.1 是 padding 6px 12px
       ├─ div.logoRow
       ├─ div.newSessionRow
       ├─ div.scrollRegion (position:relative, flex:1)
       │    ├─ div.scrollArea (grid; overflow:hidden auto)
       │    │    ├─ nav.panelList  (grid-area 2/2)
       │    │    │    ├─ div.panelEntry > button.panelRow (+ button.panelUnpin)
       │    │    │    └─ span.moreAnchor (Menu) > button.panelRow
       │    │    └─ div.regionArea (grid-area 4/2)
       │    └─ span.scrollFade
       └─ div.footArea
   旧的 div:has(> nav.panelList):has(> footArea) 不再命中；nav 的包含块是 scrollRegion。
   所以这里直接按 scrollRegion 定位（数值全部实测/换算过）：
     · scrollRegion 右缘 = root 内容右缘 = root 右 − 8px（0.3.0 root padding 8）
     · MA 右缘也 = root 内容右缘；面板条再往左留 4px 间距 → right:28px
     · scrollRegion 下缘 = footArea 上缘（底栏高 36 + root padding-bottom 6 = 42）
     · 底栏内容行下缘 = root 下 − 12 → 相对 scrollRegion bottom = 12 − 42 = −30px
   scrollArea 的 overflow 不会裁剪这个绝对定位元素 —— 它的包含块在 scrollArea 之外。
   0.3.0 还给每个面板入口套了 panelEntry（含取消固定按钮）并把「更多」入口包进
   Menu 锚点 span；底栏图标条里放不下这些附加物：包装层压回 24x24，unpin / 计数
   徽标隐藏（仍可在「更多」菜单里操作）。

   【0.2.1 适配：全局面板从 1 个变成 2 个】panelList 里从 1 行变 2 行后，
   旧规则按单行写（height:auto + bottom:12px）会让 nav 向上长成 52px、压住区文件树；
   现在改成**横向一排**：N 个 24px 图标 + 4px 间距，高度钉死 24px，与 MA 同一像素行。
   若官方以后再加面板，只需在下面「让位」处补一档 nth-child 规则（见 32+28N）。 */
nav[class*="panelList"]{position:absolute;right:28px;bottom:-30px;width:auto;height:24px;margin:0;padding:0;z-index:2;display:flex;flex-direction:row;align-items:center;gap:4px}
/* 0.3.0 的面板入口包装层：去掉 border-inline（3px 透明边框会把宽度撑到 30px）、压成 24x24。 */
nav[class*="panelList"] > [class*="panelEntry"]{box-sizing:border-box;width:24px;height:24px;min-width:0;min-height:0;margin:0;padding:0;border:0;border-radius:6px;background:none}
/* min-height:0 必须写：官方 panelRow 带 min-height（0.2.1 是 36px，0.3.0 是 32px），只写
   height 压不下去 —— 图标会比 MA 低；border:0 去掉 0.3.0 新加的 3px 透明 border-inline。 */
nav[class*="panelList"] [class*="panelRow"]{box-sizing:border-box;width:24px;height:24px;min-width:0;min-height:0;margin:0;padding:0;gap:0;justify-content:center;border:0;border-radius:6px}
nav[class*="panelList"] [class*="panelTitle"]{display:none}
/* 0.3.0 新增：悬停时出现的「取消固定」按钮 + 行尾计数徽标。底栏图标条放不下，隐藏；
   取消固定仍可在「更多」菜单里做。 */
nav[class*="panelList"] [class*="panelUnpin"],
nav[class*="panelList"] [class*="panelTrailing"]{display:none}
/* 「更多」入口：Menu 根节点是 span.moreAnchor（flex-direction:column），缩成 24x24，
   里面的 button.panelRow 由上面的规则统一。 */
nav[class*="panelList"] [class*="moreAnchor"]{width:24px;height:24px;min-width:0;min-height:0;margin:0;padding:0;flex-direction:row;justify-content:center;align-items:center}

/* ── 0.3.0 的 scrollArea 是「面板列表 + 区列表」的 grid 滚动画布，regionArea 在 max-content 行里。
   MyAgent 模式下我们接管整个 sidebar.workspaces（SidebarComposite 自带 data-fm-composite），
   两棵树自己管滚动，所以把外层 scrollArea 从 grid 改成普通 flex 容器，让 regionArea 吃满剩余
   高度；否则 regionArea 会被内容撑开、整条侧栏出现外层滚动。用 data-fm-composite 限定，
   标准模式（官方工作区列表）完全不受影响。 */
[class*="scrollArea"]:has([data-fm-composite="1"]){display:flex;flex-direction:column;overflow:hidden;grid-template-columns:none;grid-template-rows:none;margin-left:0;margin-right:0}
[class*="scrollArea"]:has([data-fm-composite="1"]) > [class*="regionArea"]{flex:1;min-height:0;grid-area:auto}
[class*="scrollRegion"]:has([data-fm-composite="1"]) [class*="scrollFade"]{display:none}

/* ── 以下紧凑同行布局**只在**"设置席位里坐的是本插件那颗单图标 trigger"时生效 ────────
   判据是本插件自己渲染的稳定标记 data-fm-settings-trigger（见 IconOnlySettingsTrigger），
   **不是**任何官方哈希。

   为什么必须加这个门（用户 2026-09 报的"设置 / MA / 用户图标重合"）：
   桌面端的官方账号插件（dsh-client-ui-settings-account，仅在 globalThis 上有 dshDesktop
   这个键时才注册）会占用 **settings.launcher**；而 settings.launcher 一旦有占位者，官方
   就不再渲染 settings.trigger（ui-settings-general 的 renderSlot fallback），席位里换成
   「24px 头像 + 用户名」的**整行**控件（AccountMenu：root{flex:1} + trigger{width:100%;
   height:44px;padding:6px;gap:8px}）。
   若仍按 32×32 绝对定位压扁这一行，头像会被裁切，44px 的行又与 8px 偏移处的 32px
   MA 键在视觉上叠在一起 —— 就是"重合"。加门之后，席位被别人的 launcher 占用时本插件
   **完全不碰**底栏内部布局，官方上下两行布局原样生效。
   浏览器不支持 :has() 时整段不生效 → 同样退回官方布局，属于安全的降级方向。 */
[class*="footArea"]:has([data-fm-settings-trigger]) [class*="settingsArea"]{position:absolute;top:1px;left:0;width:24px;height:24px;display:flex;align-items:center;justify-content:center;z-index:auto}
/* z-index:auto 是刻意的：官方设置弹窗是 portal 到 body 的 fixed 层，只要这条祖先链上
   没有层叠上下文，它就不会被侧栏的 z-index:1 困住（旧版靠给 overlay 打 1200 补丁，
   0.2 官方 settingsArea 本身不创建层叠上下文，故此处从根上解决）。 */
/* triggerRow 官方给的是 width:calc(100% + 4px); margin:4px -2px（比 24px 的 settingsArea
   宽出 4px），会把里面的按钮撑大。这里把它收回成恰好铺满 settingsArea。 */
[class*="footArea"]:has([data-fm-settings-trigger]) [class*="settingsArea"] [class*="triggerRow"]{width:100%;margin:0;gap:0;justify-content:center}
[class*="footArea"]:has([data-fm-settings-trigger]) [class*="settingsArea"] [class*="trigger"]:not([class*="triggerRow"]){box-sizing:border-box;flex:none;width:24px;height:24px;min-width:0;margin:0;padding:0;border-radius:6px;justify-content:center;gap:0;display:flex;align-items:center;background:transparent}
[class*="footArea"]:has([data-fm-settings-trigger]) [class*="settingsArea"] [class*="trigger"]:not([class*="triggerRow"]):hover{background:var(--dsw-alias-bg-layer-1)}
[class*="footArea"]:has([data-fm-settings-trigger]) [class*="footerActions"]{padding-left:28px;align-items:center}

/* ── 账号 launcher 在场时（桌面端；0.2.1 桌面 payload 的 web 也实测占用）：账号行
   **保持官方原样**，只把
   右端让给底栏右侧的键 ──
   判据同样是"标记不在场"——即席位被官方账号插件占用。
   用户定案（2026-09）：「只把 MA 图标右对齐，用户图标原位置不动」。
   所以这里**不碰**账号行自己的盒模型与内部结构：它仍是官方那条整行控件（头像在最左、
   后面跟用户名），我们只是把它右侧让出来，再把 MA 从文档流里摘出来、
   绝对定位到同一行的最右侧并垂直居中。
   官方给 footerActions/settingsArea 的都是 width:100%，accounts 行的 triggerRow 也仍是
   官方那套（width:calc(100% + 4px); margin:4px -2px）—— 保持不动，只有行高按上面的
   全局规则压到 24px。right:0 是相对 footArea 的 padding box，正好落在底栏右缘。 */
/* 让出的宽度必须覆盖**底栏右侧所有键**。换算式（0.3.0：root padding 8px，
   settingsArea 右缘 = root 右 − 8 = 272@280；面板条相对 scrollRegion right:28px）：
     · settingsArea 右缘 → 面板条左缘 = 28px + 面板条宽
     · 面板条宽 = 24N + 4(N−1) = 28N − 4
     · 再加净空 6（0.3.0 的 triggerRow 是 width:100% / margin:4px 0，不再有旧版 2px 外溢）
   → 至少 30 + 28N；本文件取 **32 + 28N**（多留 2px 净空）：
     N=1 → 60、N=2 → 88、N=3 → 116、N=4 → 144
     （N=2 是 0.2.1 的「自动化任务」；N=3 是 0.2.1-rc.3 起「更多」入口）
   历史（0.2.1，root padding 12 / triggerRow 有 2px 外溢）：只让 28px 会让用户名点击区
   与 hover 底色压在插件图标下面（用户 2026-10 报的重合）；所以这里必须按面板数抬升。 */
[class*="footArea"]:not(:has([data-fm-settings-trigger])) [class*="settingsArea"]{box-sizing:border-box;padding-right:60px}
/* N≥2 时按 panelList 的直接子元素数抬升让位宽度。判据用 nth-child（DOM 顺序固定），
   不用 :has(nav ...) 数总数 —— CSS 没有 sibling-count 可用。
   ⚠️ 0.3.0 起 nav 在 root > scrollRegion > scrollArea 里，root 不再是 nav 的直接父级；
   这里用 root 的两个 :has()（直接 footArea + 深层 nav 的第 N 个子元素）定位 root。
   ⚠️ 0.2.1-rc.3 起第 3 个入口「更多」外面多了一层 Menu 锚点 span（moreAnchor），
   它不再是 [class*="panelRow"] 的直接子元素；所以数 nav 的**全部直接子元素**。
   ⚠️ 门必须挂在**主语**上（settingsArea:not(:has(trigger))），不能写成
   :has(> [class*="footArea"]:not(:has(...))) —— :has() 里嵌套 :has() 是无效选择器
   （实测 Chrome 直接判定整条规则无效，padding 仍是 60px）。 */
div:has(> [class*="footArea"]):has(> [class*="scrollRegion"] nav[class*="panelList"] > :nth-child(2)) [class*="settingsArea"]:not(:has([data-fm-settings-trigger])){padding-right:88px}
div:has(> [class*="footArea"]):has(> [class*="scrollRegion"] nav[class*="panelList"] > :nth-child(3)) [class*="settingsArea"]:not(:has([data-fm-settings-trigger])){padding-right:116px}
div:has(> [class*="footArea"]):has(> [class*="scrollRegion"] nav[class*="panelList"] > :nth-child(4)) [class*="settingsArea"]:not(:has([data-fm-settings-trigger])){padding-right:144px}
[class*="footArea"]:not(:has([data-fm-settings-trigger])) [class*="footerActions"]{position:absolute;right:0;top:auto;bottom:6px;transform:none;width:auto;min-width:0;padding-left:0;align-items:center}
/* ↑ 用 bottom:6px 而不是 top:50% + translateY(-50%)：底栏有 1px 上边框，padding box 的
   50% 落在 876.5，而内容行的中心是 876 —— 实测 MA 因此比其余三个键低 0.5px。
   底栏 padding-bottom 是 6px，所以 bottom:6px 正好把 MA 的 24px 放回内容行 864..888。
   改底栏 padding 时这个值要跟着改。 */

/* 收起态（web 的 56px 轨道）：MA 键在上、设置键在下，竖直居中。同样只在标记在场时生效。
   此时整栏只有 56px，「插件」入口搬进底栏会挤成一团 —— 直接隐藏它（面板本身仍可通过
   快捷键/展开侧栏进入）。
   ⚠️ 前面挂 html:not([data-windows-titlebar]) 是**必须**的：Windows 桌面端收起时整栏 0 宽，
   官方有一条 [data-windows-titlebar] + 折叠类 + footArea 的 display:none。加了 :has() 之后
   本组选择器的特异性升到 (0,3,0)，与官方那条**打平**，而本文件在官方样式表之后注入 →
   会反过来把官方隐藏的脚部强行显示在 0 宽栏里（实测复现过）。这里显式声明"该属性在场时
   整组不适用"，不去赌特异性。
   注意本段 CSS 是模板字符串：注释里**不能出现反引号**（会提前结束模板），测试亦已锁定。 */
html:not([data-windows-titlebar]) [class*="collapsed"] nav[class*="panelList"]{display:none}
html:not([data-windows-titlebar]) [class*="collapsed"] [class*="footArea"]:has([data-fm-settings-trigger]){padding:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:0}
html:not([data-windows-titlebar]) [class*="collapsed"] [class*="footArea"]:has([data-fm-settings-trigger]) [class*="settingsArea"]{position:static;order:2;width:auto;height:auto;min-height:0;margin:0;padding:0;display:flex;justify-content:center}
html:not([data-windows-titlebar]) [class*="collapsed"] [class*="footArea"]:has([data-fm-settings-trigger]) [class*="settingsArea"] [class*="triggerRow"]{width:36px;margin:8px 0 10px}
html:not([data-windows-titlebar]) [class*="collapsed"] [class*="footArea"]:has([data-fm-settings-trigger]) [class*="settingsArea"] [class*="trigger"]:not([class*="triggerRow"]){width:36px;height:36px;margin:0;padding:0;border-radius:50%;justify-content:center}
html:not([data-windows-titlebar]) [class*="collapsed"] [class*="footArea"]:has([data-fm-settings-trigger]) [class*="footerActions"]{order:-1;padding-left:0;width:auto;margin:0;display:flex;justify-content:center}
html:not([data-windows-titlebar]) [class*="collapsed"] [class*="footArea"]:has([data-fm-settings-trigger]) [class*="footerActions"] .fm-mk-btn{width:36px;height:36px;margin:10px 0 0}
`;

export function ensureSettingsCompactCss() {
  if (typeof document === "undefined") return;
  const existing = document.querySelector("style[data-fm-settings-compact]");
  if (existing) {
    // 与 ModeKeyButton 同理：HMR 只清 data-plugin，必须覆盖文本并补 data-plugin。
    existing.setAttribute("data-plugin", "dsh-myagent");
    existing.textContent = CSS;
    return;
  }
  const tag = document.createElement("style");
  tag.dataset.fmSettingsCompact = "1";
  tag.dataset.plugin = "dsh-myagent";
  tag.textContent = CSS;
  document.head.appendChild(tag);
}
