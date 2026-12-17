# DSH-MYAGENT (`dsh-myagent`)

[![CI](https://github.com/qydhlhz/dsh-myagent/actions/workflows/ci.yml/badge.svg)](https://github.com/qydhlhz/dsh-myagent/actions/workflows/ci.yml)
![dsh](https://img.shields.io/badge/dsh-0.2.1--rc-blue)
![license](https://img.shields.io/badge/license-MIT-green)

**简体中文** | [English](README.en.md)

> **MYAGENT.UI** —— 为 dsh 配置更好的工作区与文件树系统。
> **区管家** —— 无需对话的 agent：一键维护工作区三级列表。

dsh 0.2 起官方内置了文件树与预览。本项目**保留官方预览**、接管左侧栏：把
**工作区 → 分组 → 会话**三级列表与区文件树合成一块左侧面板，并提供**一键切换
MYAGENT 模式 / 标准模式**的按钮，随时还原官方界面。内置 **区管家** —— 一个不显示对话框的
agent：读取各对话记忆，替你维护工作区分组，标题，简介。

版本号与 dsh 一一对应（本版 **v0.4.1** ↔ dsh `0.3.0-rc.3`，同时适配桌面端与 `dsh web`）；
dsh 0.2 收紧了插件契约，0.2.1 起还会按插件的 `peerDependencies` 逐条比对运行时版本 ——
对不上的 bundle 会在启动时被**整个跳过**，旧版插件必须升级。

双半区 bundle（宿主 `lib/index.js` + 浏览器 `lib/client.js`），消费侧零第三方运行时依赖，`lib/` 已提交、装完即用：

```sh
# Web（dsh web）
dsh plugin --profile web add github:qydhlhz/dsh-myagent#v0.4.1    # 装完重启 dsh

# 桌面端（DeepSeek Harness 应用，profile 名为 desktop）
"D:\DSH\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add github:qydhlhz/dsh-myagent#v0.4.1
```

> **桌面端安装**：桌面端自带一份 dsh 运行时，profile 名固定为 `desktop`
> （`%DSH_HOME%\profiles\desktop`）。用应用安装目录里的 `resources\runtime\cli\bin\dsh.cmd`
> 执行上面的命令即可（它会把命令交给应用自带的运行时）。也可以直接在 GUI 侧栏的
> **插件**页里安装。**装完必须完全退出并重开应用**（bundle 层不热重载）。

## 界面

![MYAGENT 模式：工作区 → 分组 → 会话三级列表 + 区文件树；右侧栏仍是官方预览](docs/images/myagent-mode.png)

| 区管家（不显示对话框的 agent） | 重命名会话：重新总结命名 / 重新总结简介 |
|---|---|
| <img src="docs/images/organizer-panel.png" width="250" alt="区管家面板：这是什么 / 命令 / 消耗用量"> | <img src="docs/images/rename-dialog.png" width="640" alt="重命名会话对话框"> |

## 功能

- 区文件树浏览（目录展开/折叠、按文件类型着色的图标、拖拽排序会话）
- 文件打开：点击左侧树中的文件 → 右侧栏官方预览标签页（同一文件重复点击只聚焦原标签页）
- **MyAgent 模式下隐藏官方右栏文件树**（文件浏览统一由左栏承担）；官方**文件预览完全不受影响**，
  切回标准模式即恢复官方文件树
- **图片预览**：打开即横向顶满可视宽度，**拖右栏分割线改变宽度时实时跟随**；
  滚轮以光标为锚点缩放（2%–3200%）、按住左键拖动平移、
  双击在「适应宽度 ↔ 100%」间切换、`+`/`-`/`0`/`1` 键盘等价，右下角常显缩放比例。
  只接管图片扩展名，Markdown/代码/PDF/HTML/纯文本仍全部由官方渲染
- **点「区」标签 → 区文件树跳到该区**（每次点击都跳；切换会话时回到"跟着会话走"）
- 文件操作：新建文件/目录、重命名/移动、删除（确认弹窗）、复制项目地址、下载
- 工作区/会话侧栏：会话切换、会话状态点（运行中脉冲 / 等待批准 / 等待计划确认 / 等待问答 / 已完成 / 空闲）
- 工作区内聊天框分组：命名分组、默认分组、新建/重命名/删除/排序，支持拖拽或菜单移动聊天框；
  **每个分组标题行在「重命名分组」左边都有一个「新对话（当前选中分组）」按钮，点它即在该分组下新建对话**
- **区管家**（工作区标题栏的礼帽按钮）= 一个**不显示对话框的独立对话 agent**，只跑两条固定
  提示词命令。面板本身只有三块：**这是什么**、**两条命令**、**消耗用量**。
  1. **一键更新全部对话**：逐条读会话内容 → 先写简介 → 再按简介写**固定格式 `主题：进度`**
     标题（例：`meta分析：已检索完文献`）。只处理「自上次总结之后又聊过」的会话
     （宿主用会话持久化标记 `sz:`/`ev:` 判定），没动过的不重复处理。
     客户端**分块循环**调用（每块 6 条）并显示进度，所以上百条会话也不会撞上单请求超时；
     跑完给出 `检查 / 更新 / 未变 / 跳过` + `模型 / 本地兜底` + 耗时 + 可展开明细。
  2. **一键整理分组**：按项目名归类会话，**直接应用**（不再让用户逐条勾选），给出计数摘要
     （新建 x 组 · 移动 y 条 · 重命名 z · 删除 w · 改标注 v），并留一份**可撤销快照**，
     面板上出现「撤销这次整理」。
  3. **消耗用量**：上下文已用（含 40k 预算百分比）、管家会话累计 token（输入 / 缓存命中 /
     输出）、模型、请求次数、上下文轮换次数、上次运行时间、管家会话 id、会话日志大小。
     这些数字从**管家会话日志**汇总，跨 dsh 重启依然有效（不是重启就归零的内存计数）。
- **「重新总结命名 / 重新总结简介」两个按钮**与区管家同源：都以**会话自身内容**为准
  （首条=目标、末尾=当前阶段），都走"先简介、后标题"，标题一律 `主题：进度`。
  两个按钮的差别只是入口，结果字段本来就不同。模型不可用时用会话首末发言本地兜底
  （标题退化为 `主题：进行中`，**不编造进度**）。
- **改名会真正落到 dsh 侧**（会话列表 / 对话头部），且能改**用户从没打开过**的会话：
  走官方 `sessions.using(id, {source}, r => r.binding.session.rename(title))`
  （`src/client/session-rename.ts`）。失败会**明确报出来**（面板红字"N 条改名失败"/
  弹窗提示），不再静默 —— 老写法 `ctx.sessions.binding(...)` 在 dsh 0.2 上会 TypeError，
  又因为"发了不等"而完全无声，见 `test/session-rename.test.ts` 的回归断言。
- **区管家可以走独立 API**：配了 key 就**直连** `https://api.deepseek.com`（`src/llm-api.ts`），
  不建 dsh agent 会话、不占 dsh 的模型额度、与 `agent-default-model` 完全解耦；
  面板「通道」一行显示 `独立 API 直连`。没配 key 时自动回退到 dsh agent 通道。
  配置只放**本机**（不进仓库、不进 tarball）：
  ```yaml
  # ~/.dsh/profiles/<profile>/cordis.patch.yml
  - id: myagent
    name: dsh-myagent
    config:
      allowedRoots: []
      organizerApi:
        apiKey: sk-...            # 或用环境变量 DSH_MYAGENT_ORGANIZER_API_KEY
        baseUrl: https://api.deepseek.com
        model: deepseek-flash
        maxTokens: 2048           # 推理模型必须 ≥1024，否则额度全烧在思维链上、正文为空
  ```
  官方 `deepseek-flash` 是**推理模型**（默认 effort=high），单次 ≈1～4s；额度不够时
  代码会**自动加倍重试一次**，仍拿不到正文则抛出可读错误（错误信息里**不含 key**）。

- 上下两区独立折叠 + 可拖拽分割线，两区状态各自持久化
- 标准模式 ↔ MyAgent 模式一键切换键（MA logo）
- **左上角 logo 块显示 MYAGENT 字样**（仅 MyAgent 模式）：官方鲸鱼标记与 DeepSeek Harness 字标都保留，
  字标让位到 16px，右侧加「竖线 + MYAGENT」；尺寸按宿主侧栏的合法宽度区间（264–420px）定，
  **在整个区间内都放得下，不会消失**；切回标准模式恢复官方原样
- 安全：路径穿越防护（`safeJoin`）、根目录白名单（workspaceRegistry 动态解析 ∪ `allowedRoots` ∪ dsh 启动目录）、HTTP 方法白名单、读取大小上限（512 KB 文本预览）、请求体上限（1 MB）、符号链接逃逸防护

## 环境要求

- dsh `0.3.0-rc.3`（桌面端应用与 `dsh web` 都在此列）。本插件按 0.2/0.3 契约重写：
  槽位用"声明账本 + `slots.inject`"；会话导航走 `uiWorkspace.openSession`；
  会话状态统一读 `useSessionStatus`（0.3.0 起其状态表在 `ui-session-status` 插件，插件
  显式注入 `uiSession.sessionStatus`）。**0.2.x 及更早不再支持**。
- 兼容性由 `package.json` 的 `peerDependencies` 声明（本版全部钉在 `0.3.0-rc.3`，
  cordis 为 `~4.2.1`；devDependencies 同步 0.3.0-rc.3，lock 已重锁）。
  0.2.1 起 dsh 会在加载前逐条比对运行时版本，不匹配时直接跳过整个 bundle
  （CLI 报 `skipping profile bundle "dsh-myagent"`）——升级 dsh 大版本后必须同步升级本插件。
- **0.3.0 迁移要点**（详见「0.4 迁移要点」一节）：侧栏内部结构改成
  `root > scrollRegion > scrollArea(grid, nav.panelList + regionArea)`，全局面板外面
  多了 `panelEntry` / `unpin` / `pending` 包装；`useSessionStatus` 迁到独立插件；
  v4 会话格式拒绝 `kind:"plugin"` 的消息 source；primitives `Menu` 的 `getAnchorRect`
  换成 `anchorPoint`。
- 构建与测试：Node.js ≥ 22.13（测试直接运行 TypeScript）+ npm
- 安装仓库版无需构建：`lib/` 构建产物已提交
- 冒烟脚本 `npm run smoke` 需要能找到本机 dsh 的 `@deepseek-ai/dsh-app-boot`；找不到时用环境变量指定
  （0.2.1 起 `exports` 不再暴露 `lib/index.js` 子路径，也可以直接指向**包目录**）：
  `DSH_APP_BOOT=/path/to/node_modules/@deepseek-ai/dsh-app-boot npm run smoke`

### 0.2 迁移要点（为什么旧版必须升级）

| 变化 | 0.1.5 | 0.2 |
|---|---|---|
| 浏览器半区运行时包 | `@deepseek-ai/dsh-client-runtime` | 该包已删除；拆成 `dsh-client-modules` / `dsh-client-store` / `dsh-client-ui-renderer` |
| 当前会话 | `useSessions()` 快照上的 `current` 字段 | 该字段已删除；按官方口径从 `byId[*].retainedBy.mainView` 推导 |
| 会话导航 | `ctx.sessions.open(id)` | Session Controller 不再负责导航，改 `ctx.uiWorkspace.openSession(id)` |
| 等待用户 / 已完成待读 | 全局 hook `useSessionPendingInteraction` | 已删除；改 `useSessionStatus`（`SessionStatus = { running, pendingInteraction, completionUnread }`） |
| 图标组件 | `IconXxx16` / `IconXxx14`（按尺寸分号） | `IconXxxRegular` / `IconXxxMedium`（按笔画权重分号，尺寸走 `size` prop） |
| `Modal` | `closeLabel` 可省略 | `closeLabel` **必填**（无障碍关闭按钮文案） |
| cordis | `^4.0.1` | `~4.0.4` |

### 0.3 / 0.4 迁移要点（dsh 0.3.0-rc.3）

| 变化 | 0.2.x | 0.3.0 |
|---|---|---|
| 侧栏 DOM | `root > nav.panelList + regionArea + footArea` | `root > scrollRegion > scrollArea(grid) > nav.panelList + regionArea`，`footArea` 仍是 `root` 直接子元素；`root` 内边距 12px → **8px** |
| 全局面板 | `nav > button.panelRow`（「更多」为 Menu 锚点 span） | `nav > div.panelEntry > button.panelRow`（悬停显示 unpin），另加 `panelTrailing` 计数；「更多」仍是 Menu 锚点 span |
| 会话状态 | `ui-session` 提供 `useSessionStatus` | 迁到 `@deepseek-ai/dsh-client-ui-session-status`；组件需在 `dsh.client.inject` 列出该包、Cordis `inject` 加 `uiSession.sessionStatus` |
| v4 会话消息 source | 允许 `kind:"plugin"` | **拒绝** `kind:"plugin"`（`format v4 message requires a producer-owned source kind`）；用 `kind:"user"` 或自己的 producer kind |
| 持久化 `assistant/message` | `data = { turn, step, message }` | 相同；读正文要取 `data.message.content` |
| primitives `Menu` | `getAnchorRect` 定位 | 改为 `anchorPoint: {x, y}` + `contextual`（指针式菜单的光标留白/分组图标） |
| `settings` 座位 | 账号行 `triggerRow` 有 `+4px` 宽 / `-2px` 横向 margin | `triggerRow` 为 `width:100%; margin:4px 0`（无横向外溢） |
| cordis | `~4.0.4` | `~4.2.1` |

> 0.3.0 的升级指南还要求：`ctx.menus` → `ctx.contextMenus`、Factory 内容根多一层
> `[data-slot-factory]`、Session 保留的 `conversation` facet 等。本插件不使用共享
> contextMenus、没有 Factory 注册，也不在插件自有面板里渲染 Conversation，故这几项
> 不受影响；`scrollArea` 的 grid 布局在 MyAgent 模式下用 `data-fm-composite` 限定切回 flex。

> ⚠️ **官方 CSS 类名哈希跨构建不稳定，本插件的底栏 CSS 已改为不写死哈希。**
> 官方侧栏的类名是 CSS Modules 哈希，前缀由**构建机的源码绝对路径**决定 —— 同一个
> `0.2.0-rc.2` 在 npm 包与桌面端自带产物里就不同（`hHd-Xa_*` / `VOzbGW_*` vs
> `_2H3hWW_*` / `wCInkW_*`，CSS 本体除哈希外逐字节一致）。所以
> `src/client/settings-compact.ts` 一律用 `[class*="footArea"]` 这类**类名子串选择器**，
> 两套哈希都命中；`test/settings-compact.test.ts` 锁死了"不得写回任何哈希前缀"。
> 另外官方在 Windows 桌面端有一条
> `[data-windows-titlebar] …_collapsed …_footArea{display:none}`（收起时整栏 0 宽），
> 插件**有意不抢回** `display` —— 别给那条规则加 `!important`。
>
> ⚠️ **官方账号插件会占用 `settings.launcher`，此时底栏走另一套布局。**
> `dsh-client-ui-settings-account`（桌面端一直在场；0.2.1 桌面 payload 的 `dsh web`
> 实测也占用）占用 `settings.launcher` 后，官方就不再渲染 `settings.trigger`，席位里换成
> 「头像 + 用户名」的**整行**控件。若仍按 32×32 绝对定位压扁这一行，就会和 MA 模式键
> **重合**（v0.2.1 修的问题）。现在的做法（v0.2.3 用户定案）：**账号行保持官方原样**
> （头像仍在最左），只把它右侧让出足够的宽度，并把 MA 从文档流摘出来绝对定位到该行最右
> —— 即「只把 MA 右对齐，用户图标原位不动」。
> 所有席位规则都按**本插件自有标记** `data-fm-settings-trigger`（由
> `IconOnlySettingsTrigger` 渲染）分成相反的两组：
>
> | 席位里是谁 | 选择器 | 底栏布局 |
> |---|---|---|
> | 本插件的单图标 trigger（无账号插件） | `[class*="footArea"]:has([data-fm-settings-trigger])` | 设置键 24×24 靠左，MA 同一行靠右 |
> | 官方账号 launcher（桌面端 / 0.2.1 web） | `[class*="footArea"]:not(:has([data-fm-settings-trigger]))` | 账号行官方原样，MA 绝对定位到该行最右 |
>
> 判据是**本插件自有属性**，不猜任何官方哈希；浏览器不支持 `:has()` 时两组都不生效 →
> 退回官方布局。

### 底栏最终形态（v0.4.0）

底栏被压到 **36px**（原官方 64px），把纵向空间尽量留给「工作区」与「区文件树」两棵树；
一行里横向依次是 `[头像 + 用户名] … [全局面板图标…] [MA]`，**所有元素严格纵向居中**。

八个容易踩的点，都已在源码注释里留下换算式：

1. **官方全局面板入口被搬进底栏**。它们不是本插件渲染的，而是官方 `nav.<hash>panelList`
   里的面板按钮；0.3.0 起 `nav` 在 `scrollRegion > scrollArea` 的 grid 里（不再是 root
   的直接子元素），本插件改按 `scrollRegion` 定位：`right:28px; bottom:-30px`
   （root padding 8 + 底栏 36 + root padding-bottom 6 → bottom = 12 − 42）。
   `scrollArea` 的 overflow 不会裁剪它（包含块在 scrollArea 之外）。官方按钮**原样留在
   DOM 里**，点击行为完全不变。顺带好处：它脱离文档流后，让出的整行自动归了两棵树。
2. **0.2.1 起官方有两个全局面板**（`插件` + `自动化任务`，后者来自
   `dsh-client-ui-schedule`）。panelList 必须**横排**并钉死 24px 高：官方本身是纵排，
   两行时会向上长成 52px，第一个图标悬在底栏上方 28px、压住区文件树（0.2.1 实测）。
3. **rc.3 起默认是三个入口**：除上面两个，`dsh-client-ui-entry-customization` 会注册
   `sidebar.panellist.actions`，于是 panelList 末尾多一个「更多」菜单按钮，而它的外面包了
   一层 Menu 锚点 `span`（`moreAnchor`）——**不再是 `panelRow` 的直接子元素**。
   让位阶梯因此不能按 `[class*="panelRow"]` 数，必须数 `nav` 的**全部直接子元素**
   （`nav > :nth-child(n)`）；否则第 3 档不命中、padding 停在 88px，账号行右缘会压住
   「插件」22px（rc.3 实测）。
4. **0.3.0 的 `panelEntry` 包装层要压回 24×24**：官方给每个面板入口套了
   `div.panelEntry`（`border-inline:3px solid transparent`，会把宽度撑到 30px），并带
   `button.panelUnpin`（悬停取消固定）与 `span.panelTrailing`（计数徽标）。底栏图标条里
   没有它们的空间：包装层 `width/height:24px; border:0`，unpin / trailing 隐藏
   （取消固定仍可在「更多」菜单里做）。
5. **让位宽度必须覆盖底栏右侧所有键**，且随面板数增长：
   `padding-right = 32 + 28N`（N=1 → 60px，N=2 → 88px，N=3 → 116px；每多一个图标 = 24px + 4px 间距）。
   只按 MA 算（28px）会让用户名的**点击区与 hover 底色压到面板图标下面**。
   档位用 `nth-child(2..4)` 的选择器阶梯写死；官方以后再加面板，补一档即可。
6. **0.3.0 的 `scrollArea` 是 grid 滚动画布**，`regionArea` 在 `max-content` 行里。
   MyAgent 模式下 SidebarComposite 自带 `data-fm-composite`、两棵树自己管滚动，所以把
   `scrollArea` 用 `:has([data-fm-composite="1"])` 限定改成 flex + `overflow:hidden`，
   `regionArea` 吃满剩余高度；标准模式不受影响。
7. **`footArea` 的 1px 上边框不参与居中计算**，所以 padding 必须写成
   `5px 0 6px` 而不是对称值，否则整条内容行会下移 0.5px。
8. **官方「新版本」按钮的 Tooltip 不能被账号行的归零规则吞掉**（v0.3.1 修）。
   Tooltip 气泡是 `triggerRow` 的**直接子元素**、自身 `position:fixed`；底栏归零规则里的
   `*` 若把气泡改成 `static`，气泡就变成 118px 宽的 flex 项：账号行从 200 挤到 74、
   用户名截成「t…」、按钮左移 126px —— 鼠标一碰就跳，看起来是两个按钮一起闪。
   现在规则显式排除 `[role="tooltip"]`，只把气泡内部文字的行高还原。

## 工作区分级（原生「工作区树」）

dsh 原生的工作区列表有「按工作区 / **按工作区树** / 单列表」三种视图；本插件接管了整块
`sidebar.workspaces`，也就一并接管了这个视图选项，因此**自己实现了「按工作区树」的分级**
（`src/client/workspace-tree.ts`，判据逐字复刻官方 `folderPath` / `owningParentFolder`）：

- 一个已注册工作区若位于**另一个已注册工作区目录之内**，就挂在**最近的那个祖先**之下；
- 行按层级缩进（每层 14px）并画层级引导线；有子级的行常显折叠三角；
- 顺序与官方一致：**父级行 → 子工作区整棵子树 → 父级自己的会话**，
  所以展开父级时子工作区不会被父级一长串会话挤出视口；
- 折叠父级即藏住整棵子树；从收起态侧栏点「工作区」区标定位时，会连同**祖先链**一起展开；
- 删除父级后，子级自动挂到下一个已注册祖先（没有则成为根）—— 因为分级是**派生**的，
  不写入任何数据；
- **没有任何工作区包含另一个时，渲染与不分级完全一致**（零行为变化）。

## 安装

```sh
# Web（dsh web）—— 在线安装，推荐锁定版本标签
dsh plugin --profile web add github:qydhlhz/dsh-myagent#v0.4.1

# 桌面端 —— 用应用自带的 CLI 装进 desktop profile
"D:\DSH\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add github:qydhlhz/dsh-myagent#v0.4.1

# 或本地源码目录（开发态）
dsh plugin --profile web add ./dsh-myagent
```

安装成功后 `dsh.profile.bundles` 会自动追加 `dsh-myagent`。**重启 dsh / 完全重开桌面端应用**使 bundle 层生效（bundle 不热重载）。

验证：

```sh
# Web：
dsh --profile web --dump-config          # 应出现 # == dsh-myagent 与插件行

# 桌面端：desktop profile 由应用独占，CLI 不能 --dump-config（会报
# "profile \"desktop\" is managed exclusively by the Electron application"）；
# 改用安装器子命令查已装版本：
"D:\DSH\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop list
#   → dsh-myagent@0.4.1
```

重启后在 GUI（侧栏**插件**页 / 设置 → 插件列表）可见 `dsh-myagent`，侧栏出现工作区 / 区文件树面板。

## 配置

插件行配置可在 profile 的 `cordis.patch.yml` 覆盖（整体替换）：

```yaml
- id: myagent
  name: 'dsh-myagent'
  config:
    # 人工补充白名单；默认空 = 只放行"已注册工作区根" + dsh 启动目录
    allowedRoots: []
    # 运行代码时使用的解释器路径（缺省自动探测）
    pythonPath: 'python'          # 或 'C:\Python312\python.exe'
    rscriptPath: 'C:\Program Files\R\R-4.6.0\bin\Rscript.exe'
    nodePath: 'node'
    timeoutMs: 15000              # 单次运行超时（毫秒）
```

## 从源码构建与测试

```sh
npm ci            # 严格按 lockfile 装依赖
npm run check     # tsc --noEmit + node --test（全部单元用例）
npm run build     # tsdown（宿主半区 lib/index.js）+ esbuild（浏览器半区 lib/client.js）
npm run smoke     # bundle 契约 + patch 合成冒烟
```

测试用 Node ≥ 24 开箱即跑（直接运行 TypeScript，靠 Node 内置的类型剥离；Node 22.x 需自行加
`--experimental-strip-types`）。CI（`.github/workflows/ci.yml`）会跑类型检查、单测、构建，并用
`git diff --exit-code -- lib` 挡住"改了源码忘了重建产物"。参与开发见 [`CONTRIBUTING.md`](CONTRIBUTING.md)。

仓库已提交构建产物 `lib/`，安装无需构建步骤。**消费侧零第三方运行时依赖**：宿主半区无外部依赖；浏览器半区仅使用宿主 Web 应用模块表里的 `react` / `react-dom` / `@deepseek-ai/dsh-client-ui-primitives`。

> ⚠️ **改了源码要重启 dsh（桌面端则完全重开应用），光刷新浏览器不够。** 宿主把每个插件的客户端半区合并在
> `/plugins/??…&rev=<hash>` 一个响应里返回，而这份产物是**进程启动时读进内存**的（`rev` 只跟
> 插件清单走，不跟产物内容走）。实测（`.cache/freshness3.mjs` + `.cache/served-markers.mjs`，
> 在同一个已启动实例上往 `lib/client.js` 追加标记再 `fetch(..., {cache:"no-store"})`）：
> 追加后服务端仍返回追加前那份，**重启进程后**才带上标记。所以"改客户端半区只要刷新页面"
> 是错的 —— `npm run build` 之后必须重启 dsh。

测试分两层：`test/*.ts` 覆盖宿主半区与纯函数；`test/client-bundle.test.ts` 直接加载**打好的 `lib/client.js`**，用复刻 dsh "声明账本"契约的槽位注册表桩跑 `apply()`，锁死插件加载期不再抛 `slot ... is not declared`，并服务端渲染左栏组件确认真的渲染出工作区 / 区文件树两区。

### 真机验证（0.2）

```sh
# 1) 起一个带插件的真实实例（--port 0 由系统选空闲端口；--no-open 不弹浏览器）
& 'D:\DSH\resources\runtime\cli\bin\dsh.cmd' --profile <测试 profile> --no-open --port 0

# 2) 用 CDP 无头驱动真 Chrome 打开它，检查加载期报错 + 左栏是否真的渲染
node scripts/cdp-gui-check.mjs "<上面打印的 URL（含 token）>"
```

`scripts/cdp-gui-check.mjs` 会断言：`__DSH_BOOT__` 在场、**没有** "Failed to load plugins" /
"is not declared"、没有走 ErrorBoundary 降级、页面上真的出现「区文件树」。桌面端自带运行时
（`app.asar` 里那份）与本机 npm 包的 CSS 类名哈希不同，所以底栏几何另有
`.cache/fixture/check.mjs` 用**桌面端真实类名与官方规则**在真 Chrome 里实测。

## 目录结构

```
dsh-myagent/
├── cordis.patch.yml    # bundle patch：插入一行 id=myagent / name=dsh-myagent
├── package.json        # dsh.bundle.patch + dsh.client 双半区清单
├── lib/                # 构建产物（index.js 宿主 / client.js 浏览器 / index.d.ts）
├── src/                # 源码（src/index.ts 宿主；src/client/ 浏览器半区）
├── scripts/            # build-client.mjs（esbuild 打包客户端）
├── test/               # node:test 单元测试
└── smoke.mjs           # 冒烟脚本（bundle 契约 + patch 合成）
```

## License

MIT
