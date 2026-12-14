# DSH-MYAGENT (`dsh-myagent`)

[![CI](https://github.com/qydhlhz/dsh-myagent/actions/workflows/ci.yml/badge.svg)](https://github.com/qydhlhz/dsh-myagent/actions/workflows/ci.yml)
![dsh](https://img.shields.io/badge/dsh-0.2.1--rc-blue)
![license](https://img.shields.io/badge/license-MIT-green)

[简体中文](README.md) | **English**

> **MYAGENT.UI** — a better workspace and file-tree system for dsh.
> **Butler** — a dialog-free agent that maintains the three-level workspace list in one click.

Since dsh 0.2 the official build ships its own file tree and preview. This project **keeps the
official preview** and takes over the left sidebar: it merges the three-level list
(**workspace → group → session**) and the workspace file tree into one left-side panel, plus a
**one-key toggle between MYAGENT mode and the standard mode** to restore the official UI at any time.
It also ships **Butler**, an agent with no chat window of its own: it reads your
conversations and maintains your workspace groups, titles and briefs for you.

Version numbers track dsh (this release **v0.4.0** ↔ dsh `0.3.0-rc.2`, covering both the desktop app
and `dsh web`); dsh 0.2 tightened the plugin contract, and since 0.2.1 the loader also compares the
plugin's `peerDependencies` against the runtime version — a mismatch makes it **skip the whole
bundle** at startup, so older builds must be upgraded.

A dual-half bundle (host `lib/index.js` + browser `lib/client.js`) with zero third-party runtime
dependencies; `lib/` is committed — install and go:

```sh
# Web (dsh web)
dsh plugin --profile web add github:qydhlhz/dsh-myagent#v0.4.0    # restart dsh afterwards

# Desktop app (DeepSeek Harness; its profile is named `desktop`)
"D:\DSH\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add github:qydhlhz/dsh-myagent#v0.4.0
```

> **Desktop install**: the desktop app bundles its own dsh runtime, and its profile is always
> `desktop` (`%DSH_HOME%\profiles\desktop`). Run the command above with
> `resources\runtime\cli\bin\dsh.cmd` from the install directory (it hands the command to the
> app's own runtime), or install from the GUI's sidebar **Plugins** page. **Fully quit and reopen
> the app afterwards** — bundle layers do not hot-reload.

## Screenshots

![MYAGENT mode: the three-level workspace → group → session list plus the workspace file tree; the right pane is still the official preview](docs/images/myagent-mode.png)

| Butler (an agent with no chat window of its own) | Renaming a session: re-summarize title / brief |
|---|---|
| <img src="docs/images/organizer-panel.png" width="250" alt="Butler panel: what this is / the two commands / usage"> | <img src="docs/images/rename-dialog.png" width="640" alt="Rename session dialog"> |

## Features

- Workspace file tree (expand/collapse directories, icons coloured by file type, drag to reorder sessions)
- Opening a file: click a file in the left tree → the official preview tab in the right pane (clicking the same file again just focuses the existing tab)
- **The official right-pane file tree is hidden in MYAGENT mode** (all file browsing moves to the left pane); the official **file preview is completely unaffected** — switching back to standard mode restores the official file tree
- **Image preview**: opens fit-to-width and **follows the right-pane splitter live while you drag it**; the wheel zooms anchored at the cursor (2%–3200%), left-drag pans, double-click toggles between fit-width ↔ 100%, `+` / `-` / `0` / `1` are the keyboard equivalents, and the current zoom is always shown in the corner. Only image extensions are taken over — Markdown / code / PDF / HTML / plain text are still rendered entirely by the official previewer
- **Clicking a workspace tab jumps the file tree to that workspace** (every click jumps; switching sessions returns to "follow the session")
- File operations: new file/directory, rename/move, delete (with a confirmation dialog), copy path, download
- Workspace / session sidebar: session switching, per-session state dots (running pulse / waiting for approval / waiting for plan confirmation / waiting for an answer / done / idle)
- Chat grouping inside a workspace: named groups, a default group, create/rename/delete/reorder, move a chat by drag or from a menu;
  **every group header has a "New chat (in the selected group)" button to the left of "Rename group", and clicking it creates the chat inside that group**
- **Butler** (the top-hat button in a workspace title bar) = an **independent agent with no chat window
  of its own** that only runs two fixed-prompt commands. The panel itself has just three blocks:
  *what this is*, *the two commands*, *usage*.
  1. **Update all conversations**: read each session in turn → write a brief → then write a
     **fixed-format `topic: progress`** title from that brief (e.g. `meta-analysis: literature
     screening done`). Only sessions that were touched since the last summary are processed (the host
     decides with the session-persistence markers `sz:` / `ev:`); untouched ones are never redone.
     The client loops in **chunks of 6** and shows progress, so even hundreds of sessions never hit a
     single-request timeout; when it finishes you get
     `checked / updated / unchanged / skipped` + `model / local fallback` + elapsed time + expandable details.
  2. **Organize groups**: groups sessions by project name and **applies the result directly** (no
     row-by-row confirmation any more), reports counts (created groups · moved sessions · renamed ·
     deleted · annotation updates) and keeps an **undoable snapshot**, so an "Undo this organization"
     button appears on the panel.
  3. **Usage**: context used (with the percentage of the 40k budget), cumulative Butler-session
     tokens (input / cache hits / output), model, request count, context rotations, last run time,
     Butler session id, session log size. All of these are aggregated from the **Butler session log**,
     so they survive dsh restarts (they are not in-memory counters that reset to zero).
- **The "Re-summarize title / Re-summarize brief" buttons** share their source with Butler: both go by
  **the session's own content** (first message = goal, last = current stage), both do "brief first,
  then title", and titles always follow `topic: progress`.
  The only difference between the two buttons is the entry point — the returned fields differ anyway.
  When no model is available a local fallback uses the session's first and last messages
  (the title degrades to `topic: in progress` and **never invents progress**).

- The upper and lower panes collapse independently, the splitter is draggable, and each pane persists its own state
- Standard mode ↔ MYAGENT mode one-key toggle (MA logo)
- **The top-left logo block shows the MYAGENT wordmark** (MYAGENT mode only): both the official whale mark and the DeepSeek Harness wordmark stay — the wordmark yields to 16px and a "separator + MYAGENT" is added to its right. Sizes are derived from the host sidebar's legal width range (264–420px) and it **fits across the whole range without ever disappearing**; switching back to standard mode restores the official look
- Security: path-traversal protection (`safeJoin`), root allow-list (workspaceRegistry dynamic resolution ∪ `allowedRoots` ∪ the dsh launch directory), HTTP method allow-list, read size cap (512 KB text preview), request body cap (1 MB), symlink escape protection

## Requirements

- dsh `0.3.0-rc.2` (covers both the desktop app and `dsh web`). This plugin is written
  against the 0.2/0.3 contract: slots use the "declared ledger + `slots.inject`" model; session navigation
  goes through `uiWorkspace.openSession`; session state is read from `useSessionStatus` (since 0.3.0 its
  table lives in the `ui-session-status` plugin, so the plugin explicitly injects
  `uiSession.sessionStatus`). **0.2.x and older are no longer supported.**
- Compatibility is declared through `peerDependencies` (this release pins every dsh package at
  `0.3.0-rc.2`, cordis at `~4.2.0`; devDependencies are pinned too and the lockfile is re-resolved).
  Since 0.2.1, dsh compares every declared dsh-package version against the runtime before loading and
  skips the whole bundle on a mismatch (`skipping profile bundle "dsh-myagent"` in the CLI) —
  upgrading dsh across a major line therefore requires upgrading this plugin.
- **0.3.0 migration notes** (see the "0.3 / 0.4 migration notes" table): the sidebar internals became
  `root > scrollRegion > scrollArea(grid, nav.panelList + regionArea)`; global panels gained
  `panelEntry` / `unpin` / `panelTrailing` wrappers; `useSessionStatus` moved to its own plugin; the
  v4 session format rejects `kind:"plugin"` message sources; primitives `Menu` replaced
  `getAnchorRect` with `anchorPoint`.
- Build & test: Node.js ≥ 22.13 (tests run TypeScript directly) + npm
- Installing from the repo needs no build: the `lib/` artifacts are committed
- `npm run smoke` must find the local dsh's `@deepseek-ai/dsh-app-boot`; point at it with an env var
  if it does not (since 0.2.1 `exports` no longer exposes the `lib/index.js` subpath, so the
  **package directory** is accepted too):
  `DSH_APP_BOOT=/path/to/node_modules/@deepseek-ai/dsh-app-boot npm run smoke`

### 0.2 migration notes (why older builds must upgrade)

| Change | 0.1.5 | 0.2 |
|---|---|---|
| Browser-half runtime package | `@deepseek-ai/dsh-client-runtime` | Removed; split into `dsh-client-modules` / `dsh-client-store` / `dsh-client-ui-renderer` |
| Current session | `current` field on the `useSessions()` snapshot | Removed; derive it the official way from `byId[*].retainedBy.mainView` |
| Session navigation | `ctx.sessions.open(id)` | The Session Controller no longer navigates; use `ctx.uiWorkspace.openSession(id)` |
| Waiting-for-user / unread-done | Global hook `useSessionPendingInteraction` | Removed; use `useSessionStatus` (`SessionStatus = { running, pendingInteraction, completionUnread }`) |
| Icon components | `IconXxx16` / `IconXxx14` (named by size) | `IconXxxRegular` / `IconXxxMedium` (named by stroke weight; size comes from the `size` prop) |
| `Modal` | `closeLabel` optional | `closeLabel` **required** (accessible close-button label) |
| cordis | `^4.0.1` | `~4.0.4` |

### 0.3 / 0.4 migration notes (dsh 0.3.0-rc.2)

| Change | 0.2.x | 0.3.0 |
|---|---|---|
| Sidebar DOM | `root > nav.panelList + regionArea + footArea` | `root > scrollRegion > scrollArea(grid) > nav.panelList + regionArea`; `footArea` is still a direct child of `root`; root padding 12px → **8px** |
| Global panels | `nav > button.panelRow` (More is a Menu anchor span) | `nav > div.panelEntry > button.panelRow` (hover unpin) plus a `panelTrailing` count; More is still a Menu anchor span |
| Session status | `ui-session` provides `useSessionStatus` | moved to `@deepseek-ai/dsh-client-ui-session-status`; components must list that package in `dsh.client.inject` and add `uiSession.sessionStatus` to their Cordis inject |
| v4 message source | `kind:"plugin"` allowed | **rejected** (`format v4 message requires a producer-owned source kind`); use `kind:"user"` or a producer-owned kind |
| Persisted `assistant/message` | `data = { turn, step, message }` | same; read text from `data.message.content` |
| primitives `Menu` | `getAnchorRect` positioning | replaced by `anchorPoint: {x, y}` + `contextual` (cursor clearance / grouped icons for pointer menus) |
| `settings` seat | account `triggerRow` had `+4px` width / `-2px` horizontal margin | `triggerRow` is `width:100%; margin:4px 0` (no horizontal overhang) |
| cordis | `~4.0.4` | `~4.2.0` |

> The 0.3.0 upgrade guides also ask for `ctx.menus` → `ctx.contextMenus`, Factory content roots
> (`[data-slot-factory]`), and the `conversation` retain facet for Conversation rendering. This plugin
> uses none of those (its own menu component, no Factory registrations, no Conversation rendering),
> so they do not apply; the `scrollArea` grid is switched to flex only under `data-fm-composite`.

> ⚠️ **The official CSS-module class hashes are not stable across builds, so this plugin's footer
> CSS no longer hardcodes any of them.** The official sidebar class names are CSS Modules hashes
> whose prefix comes from the **build machine's absolute source path** — so the very same
> `0.2.0-rc.2` differs between the npm packages and the desktop app's bundled copy
> (`hHd-Xa_*` / `VOzbGW_*` vs `_2H3hWW_*` / `wCInkW_*`; the CSS itself is byte-identical apart from
> the hashes). `src/client/settings-compact.ts` therefore uses class-name **substring selectors**
> such as `[class*="footArea"]`, which match either set, and `test/settings-compact.test.ts` locks
> in "never write a hash prefix back". Separately, on the Windows desktop the official build has
> `[data-windows-titlebar] …_collapsed …_footArea{display:none}` (the collapsed column is 0px
> wide) and this plugin **deliberately does not reclaim** `display` — do not add `!important` there.
>
> ⚠️ **The official account plugin occupies `settings.launcher`, which switches the footer to a
> different layout.** Once `dsh-client-ui-settings-account` (always present on desktop; also
> observed in `dsh web` when running the 0.2.1 desktop payload) takes `settings.launcher`, the
> official code stops rendering `settings.trigger` and the seat becomes a **full-width**
> "avatar + user name" row. Squashing that
> row into a 32x32 absolutely positioned box makes it overlap the MA mode key (fixed in v0.2.1).
> As of v0.2.3: the **account row keeps its official geometry** (avatar stays leftmost); it only
> reserves enough width on its right, and the MA key is taken out of flow and absolutely positioned
> at that row's right end. Every seat rule is split into two opposite groups by this plugin's
> **own marker** `data-fm-settings-trigger` (rendered by `IconOnlySettingsTrigger`):
>
> | Who owns the seat | Selector | Footer layout |
> |---|---|---|
> | this plugin's single-icon trigger (no account plugin) | `[class*="footArea"]:has([data-fm-settings-trigger])` | 24x24 settings key on the left, MA on the same row at the right |
> | the official account launcher (desktop / 0.2.1 web) | `[class*="footArea"]:not(:has([data-fm-settings-trigger]))` | account row untouched, MA absolutely positioned at its right end |
>
> The discriminator is our **own attribute**, never a guess at an official hash. Without `:has()`
> support neither group applies, falling back to the official layout.

### Final footer layout (v0.4.0)

The footer is compressed to **36px** (down from the official 64px) so the vertical space goes
to the Workspace and File-tree panels. One row holds
`[avatar + user name] … [global panel icons…] [MA]`, with **every element strictly vertically
centered**.

Eight things that are easy to get wrong (the arithmetic is documented in the source comments):

1. **The official global-panel entries are relocated into the footer.** They are not rendered by
   this plugin but by the official `nav.<hash>panelList` buttons. Since 0.3.0 `nav` lives in
   `scrollRegion > scrollArea` (no longer a direct child of `root`), so the strip is positioned
   against `scrollRegion`: `right:28px; bottom:-30px` (root padding 8 + footer 36 + root
   padding-bottom 6 → bottom = 12 − 42). `scrollArea`'s overflow does not clip it (its containing
   block is outside `scrollArea`). The official buttons **stay in the DOM untouched**, so their
   click behaviour is unchanged. Bonus: taking them out of flow hands their whole row back to the
   two trees.
2. **Since 0.2.1 there are two global panels** (`Plugins` + `Automation`, the latter from
   `dsh-client-ui-schedule`). The panel list must be **horizontal** and pinned to 24px high: the
   official list is a column, so two rows grow to 52px and the first icon floats 28px above the
   footer, covering the file tree (measured on 0.2.1).
3. **Since rc.3 there are three entries by default**: `dsh-client-ui-entry-customization`
   registers `sidebar.panellist.actions`, so a **More** menu button is appended to the panel list
   and wrapped in a Menu anchor `span` (`moreAnchor`) — it is **no longer a direct
   `panelRow` child**. The reserved-width rungs therefore count **all direct children** of `nav`
   (`nav > :nth-child(n)`); counting `[class*="panelRow"]` leaves the third rung unmatched,
   keeps `padding-right` at 88px, and the account row's right edge covers 22px of the Plugins
   icon (measured on rc.3).
4. **0.3.0's `panelEntry` wrapper must be squashed back to 24×24**: every panel entry is wrapped
   in `div.panelEntry` (`border-inline:3px solid transparent`, which widens it to 30px) and carries
   `button.panelUnpin` (unpin on hover) plus `span.panelTrailing` (count badge). There is no room
   for them in the footer icon strip: the wrapper gets `width/height:24px; border:0` and unpin /
   trailing are hidden (unpinning is still available in the More menu).
5. **The reserved width must cover every key on the right**, and it grows with the panel count:
   `padding-right = 32 + 28N` (N=1 → 60px, N=2 → 88px, N=3 → 116px; each extra icon = 24px + 4px
   gap). Reserving only MA's 28px makes the user name's **click target and hover background sit
   under the panel icons**. The rungs are static `nth-child(2..4)` selector steps; add one when the
   official build adds a panel.
6. **0.3.0's `scrollArea` is a grid scroll canvas** with `regionArea` in a `max-content` row. In
   MyAgent mode SidebarComposite carries `data-fm-composite` and the two trees scroll themselves, so
   `scrollArea` is scoped via `:has([data-fm-composite="1"])` and switched to flex +
   `overflow:hidden`, letting `regionArea` take the remaining height; the standard mode is untouched.
7. **`footArea`'s 1px top border is excluded from centring**, so the padding must be
   `5px 0 6px` rather than a symmetric value; otherwise the whole content row shifts down 0.5px.
8. **The official "Update" pill's tooltip must not be swallowed by the account-row reset rule**
   (fixed in v0.3.1). The tooltip bubble is a **direct child of `triggerRow`** and is
   `position: fixed`; if the footer reset rule's `*` turns it into `static`, it becomes a 118px
   flex item — the account row shrinks from 200 to 74, the user name is clipped to "t…", and the
   pill jumps 126px left. Hovering then makes both buttons flash. The rule now excludes
   `[role="tooltip"]` and only restores the line height of its inner text.

## Workspace hierarchy (the native "Workspace Tree")

dsh's native workspace list offers three view modes (by workspace / **workspace tree** / flat list).
This plugin replaces the whole `sidebar.workspaces` region, and therefore that view option too, so
it **implements the workspace-tree hierarchy itself** (`src/client/workspace-tree.ts`, mirroring the
official `folderPath` / `owningParentFolder` verbatim):

- a registered workspace whose directory lies **inside** another registered workspace's directory
  is nested under its **nearest registered ancestor**;
- rows are indented 14px per level with a level guide line; rows that have children always show
  their disclosure triangle;
- ordering matches the official build: **parent row → the child workspaces' whole subtree → the
  parent's own sessions**, so expanding a parent cannot push its children out of the viewport;
- collapsing a parent hides its entire subtree; revealing a workspace from the collapsed rail
  expands its **ancestor chain** too;
- deleting a parent re-attaches its children to the next registered ancestor (or makes them roots),
  because the hierarchy is purely **derived** and writes no data;
- **when no workspace contains another, rendering is identical to having no hierarchy at all.**

## Install

```sh
# Web (dsh web) — from the GitHub source, recommended: pin a release tag
dsh plugin --profile web add github:qydhlhz/dsh-myagent#v0.4.0

# Desktop app — install into the `desktop` profile with the app's bundled CLI
"D:\DSH\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add github:qydhlhz/dsh-myagent#v0.4.0

# Or a local source directory (development)
dsh plugin --profile web add ./dsh-myagent
```

On success `dsh.profile.bundles` gains a `dsh-myagent` entry automatically. **Restart dsh / fully
reopen the desktop app** for the bundle layer to take effect (bundles are not hot-reloaded).

Verify:

```sh
# Web:
dsh --profile web --dump-config   # should contain "# == dsh-myagent" and the plugin entry

# Desktop app: the `desktop` profile is owned exclusively by the app, so the CLI refuses
# --dump-config ("profile \"desktop\" is managed exclusively by the Electron application").
# Use the installer subcommand to check the installed version instead:
"D:\DSH\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop list
#   → dsh-myagent@0.4.0
```

After the restart you will see `dsh-myagent` under Settings → Plugins, and the sidebar shows the
workspaces / workspace-file-tree panes.

## Configuration

The plugin entry can be overridden (replaced wholesale) in the profile's `cordis.patch.yml`:

```yaml
- id: myagent
  name: 'dsh-myagent'
  config:
    # extra allow-list entries; empty by default = only "registered workspace roots" + the dsh launch directory
    allowedRoots: []
    # interpreter paths used when running code (auto-detected by default)
    pythonPath: 'python'          # or 'C:\Python312\python.exe'
    rscriptPath: 'C:\Program Files\R\R-4.6.0\bin\Rscript.exe'
    nodePath: 'node'
    timeoutMs: 15000              # per-run timeout (ms)
```

## Build and test from source

```sh
npm ci            # install strictly from the lockfile
npm run check     # tsc --noEmit + node --test (all unit cases)
npm run build     # tsdown (host half lib/index.js) + esbuild (browser half lib/client.js)
npm run smoke     # bundle contract + patch composition smoke test
```

Tests run out of the box on Node ≥ 24 (they run TypeScript directly via Node's built-in type
stripping; on Node 22.x add `--experimental-strip-types` yourself). CI
(`.github/workflows/ci.yml`) runs type-check, tests and build, and uses
`git diff --exit-code -- lib` to catch "source changed but the committed artifacts were not
rebuilt". See [`CONTRIBUTING.md`](CONTRIBUTING.md) if you want to send a patch.

The `lib/` build artifacts are committed, so installing needs no build step. **Zero third-party
runtime dependencies on the consumer side**: the host half has no external dependencies; the browser
half only uses `react`, `react-dom` and `@deepseek-ai/dsh-client-ui-primitives` from the host web
app's module table.

> ⚠️ **After changing source you must restart `dsh web` — refreshing the browser is not enough.**
> The host serves every plugin's client half merged into a single `/plugins/??…&rev=<hash>` response,
> and that artifact is **read into memory when the process starts** (the `rev` follows the plugin
> manifest, not the artifact contents). Measured with `.cache/freshness3.mjs` +
> `.cache/served-markers.mjs` — append a marker to `lib/client.js` on a running instance, then
> `fetch(..., {cache:"no-store"})`: the server kept returning the pre-append copy and only picked the
> marker up **after a process restart**. So "client-half changes only need a page refresh" is wrong —
> after `npm run build` you must restart `dsh web`.

Tests come in two layers: `test/*.ts` covers the host half and pure functions;
`test/client-bundle.test.ts` loads the **built `lib/client.js`** directly, runs `apply()` against a
slot-registry stub that reproduces dsh's declared-ledger contract (locking in that plugin load no
longer throws `slot ... is not declared`), and server-renders the sidebar component to confirm the
workspaces / workspace-file-tree panes really render.

## Directory layout

```
dsh-myagent/
├── cordis.patch.yml    # bundle patch: inserts one entry id=myagent / name=dsh-myagent
├── package.json        # dsh.bundle.patch + dsh.client (dual-half manifest)
├── lib/                # build artifacts (index.js host / client.js browser / index.d.ts)
├── src/                # sources (src/index.ts host; src/client/ browser half)
├── scripts/            # build-client.mjs (esbuild client bundle)
├── test/               # node:test unit tests
└── smoke.mjs           # smoke script (bundle contract + patch composition)
```

## License

MIT
