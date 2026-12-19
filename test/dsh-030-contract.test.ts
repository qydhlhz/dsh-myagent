// test/dsh-030-contract.test.ts — dsh 0.3.0 迁移（rc.2 / rc.3 / rc.4）的源码级回归锁。
//
// 0.3.0 的几处变化在类型层面看不出来（服务名 inject、消息 source kind、
// 会话事件的 assistant/message 包装），但会在运行期让功能静默降级，
// 所以这里锁住对应的源码契约。
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (...parts: string[]): string => readFileSync(join(projectRoot, ...parts), "utf8");

const PKG = JSON.parse(read("package.json"));
const CLIENT = read("src", "client", "client.ts");
const ORGANIZER = read("src", "organizer-agent.ts");
const SUMMARY = read("src", "session-summary.ts");

test("0.3.0：dsh peer / devDeps 全部钉在当前 0.3.0 rc", () => {
  const peers = PKG.peerDependencies ?? {};
  const dshPeers = Object.entries(peers).filter(([n]) => n.startsWith("@deepseek-ai/dsh"));
  assert.ok(dshPeers.length >= 6, `dsh peer 数量不对：${dshPeers.length}`);
  for (const [name, range] of dshPeers) {
    assert.equal(range, "0.3.0-rc.4", `${name} 应钉 0.3.0-rc.4，实际 ${range}`);
  }
  assert.equal(peers["@deepseek-ai/cordis"], "~4.2.1", "0.3.0 rc 的官方包统一要求 cordis ~4.2.1");
  const dev = PKG.devDependencies ?? {};
  const dshDev = Object.entries(dev).filter(([n]) => n.startsWith("@deepseek-ai/dsh"));
  assert.ok(dshDev.length >= 15, `dsh devDeps 数量不对：${dshDev.length}`);
  for (const [name, range] of dshDev) {
    assert.equal(range, "0.3.0-rc.4", `${name} devDep 应钉 0.3.0-rc.4，实际 ${range}`);
  }
  assert.equal(dev["@deepseek-ai/cordis"], "~4.2.1", "devDependencies 的 cordis 同步 ~4.2.1");
});

test("0.3.0：useSessionStatus 迁到 ui-session-status 插件 —— 客户端必须显式依赖与注入", () => {
  // 升级指南 v0.2.2-rc.2/session-status-package：组件调用 useSessionStatus 的包要在
  // dsh.client.inject 里列出 ui-session-status，并在 Cordis inject 里加上
  // `uiSession.sessionStatus`；否则状态表未装载时 hook 缺失（静默退化成无状态点）。
  const clientInject = PKG.dsh?.client?.inject ?? [];
  assert.ok(
    clientInject.includes("@deepseek-ai/dsh-client-ui-session-status"),
    "dsh.client.inject 应包含 @deepseek-ai/dsh-client-ui-session-status",
  );
  assert.match(
    CLIENT,
    /const inject = \[[^\]]*"uiSession\.sessionStatus"/,
    "客户端插件 inject 应包含 uiSession.sessionStatus",
  );
});

test("0.3.0：v4 会话格式拒绝共享的 kind:\"plugin\" —— followup 消息必须用合法 source", () => {
  // dsh-session-format-v3-to-v4：kind 为空或等于 "plugin" 时抛
  // SessionFormatError("format v4 message requires a producer-owned source kind")。
  assert.equal(
    /source:\s*\{\s*kind:\s*"plugin"/.test(ORGANIZER),
    false,
    '不得再向 followup 写入 kind: "plugin"（0.3.0 的 v4 格式明确拒绝）',
  );
  assert.match(ORGANIZER, /source:\s*\{\s*kind:\s*"user"\s*\}/, "内部管家提示词按 user 消息落盘");
});

test("0.3.0：持久化会话的 assistant/message 消息在 data.message 里", () => {
  // 0.2/0.3 的 assistant/message 事件 data = { turn, step, message }；
  // 旧代码读 e.data.content 会永远读到空正文（冷会话总结丢失助手内容）。
  assert.ok(
    SUMMARY.includes("e.data?.message ?? e.data"),
    "getSessionMessages 应兼容 assistant/message 的 data.message 包装",
  );
});
