# Project Notes · AgentGuard

> Source: https://github.com/elizaOS/eliza + https://github.com/coinbase/agentkit + https://github.com/duneanalytics/dune-client  
> Read on: 2026-06-16

## 1. 项目在做什么（一句话）

给链上 Agent 加支付与行动防火墙。

## 2. 顶层架构图

```mermaid
graph TD
  A["Farcaster / Telegram 社交入口<br/>apps/social-agent"] --> B["Agent 运行时与记忆<br/>apps/social-agent + packages/memory"]

  B --> C["Dune 数据触发器<br/>packages/dune-trigger"]
  C --> D["策略防火墙<br/>packages/policy-engine"]

  B --> D
  D --> E["链上行动执行器<br/>packages/onchain-actions"]
  E --> F["Base / x402 / AgentKit<br/>external: Coinbase AgentKit"]

  D --> G["审计与收据日志<br/>packages/audit-log"]
  E --> G
  C --> G
  G --> A
```

## 3. 核心模块表

| 模块 | 路径 | 职责 | 关键文件 |
|---|---|---|---|
| 社交入口 | `apps/social-agent` | 接收 Farcaster / Telegram 用户指令，返回执行结果和审计收据 | `farcaster/listener.ts`、`farcaster/client.ts` |
| Agent 运行时与记忆 | `apps/social-agent` + `packages/memory` | 解析用户意图，读取历史授权、预算、偏好和支付记录 | `intent/parseIntent.ts`、`userMemoryStore.ts` |
| Dune 数据触发器 | `packages/dune-trigger` | 查询 Dune 链上数据，判断数据条件是否满足 | `evaluateTrigger.ts` |
| 策略防火墙 | `packages/policy-engine` | 对 Agent 的支付/链上行动做预算、白名单、风险等级检查 | `evaluatePolicy.ts`、`rules/checkRules.ts` |
| 链上行动执行器 | `packages/onchain-actions` | 在策略放行后，通过 AgentKit 执行转账、x402 支付或其他链上动作 | `executeAction.ts`、`agentkitClient.ts` |
| 审计与收据日志 | `packages/audit-log` | 记录 Dune 数据依据、策略判断、交易 hash、失败原因 | `auditStore.ts` |
| 外部链上/支付能力 | `external: Coinbase AgentKit / x402 / Base` | 提供钱包、转账、x402 支付和链上执行能力 | AgentKit action providers |

## 4. 关键路径示例

用户动作：  
用户在 Farcaster 输入：“如果 Dune 显示 Base 上某协议今日活跃用户增长超过 20%，就给数据提供者支付 0.05 USDC。”

| 步骤 | 描述 | 文件 / 函数 |
|---|---|---|
| 1 | 接收用户 mention 或指令 | `apps/social-agent/src/farcaster/listener.ts`: `handleMention()` |
| 2 | 将社交消息转成 Agent 内部消息 | `apps/social-agent/src/runtime/messageRouter.ts`: `routeIncomingMessage()` |
| 3 | 解析成结构化条件授权意图 | `apps/social-agent/src/intent/parseIntent.ts`: `parseConditionalAuthorizationIntent()` |
| 4 | 读取用户历史预算、偏好和授权 | `packages/memory/src/userMemoryStore.ts`: `getUserMemory()` |
| 5 | 写入 pending intent | `packages/memory/src/intentStore.ts`: `createIntent()` |
| 6 | 查询 Dune 数据并判断触发条件 | `packages/dune-trigger/src/evaluateTrigger.ts`: `evaluateDuneCondition()` |
| 7 | 记录 Dune 数据依据 | `packages/audit-log/src/auditStore.ts`: `recordDataEvidence()` |
| 8 | 构造链上支付请求 | `apps/social-agent/src/actions/buildActionRequest.ts`: `buildPaymentActionRequest()` |
| 9 | 策略防火墙检查预算、白名单和风险 | `packages/policy-engine/src/evaluatePolicy.ts`: `evaluatePolicy()` |
| 10 | 策略通过后执行链上动作 | `packages/onchain-actions/src/executeAction.ts`: `executeApprovedAction()` |
| 11 | 通过 AgentKit 发起转账或 x402 支付 | `packages/onchain-actions/src/agentkitClient.ts`: `sendPaymentWithAgentKit()` |
| 12 | 记录交易 hash 和 receipt | `packages/audit-log/src/auditStore.ts`: `recordExecutionReceipt()` |
| 13 | 更新用户支付历史和 Agent 记忆 | `packages/memory/src/userMemoryStore.ts`: `appendUserPaymentHistory()` |
| 14 | 回复 Farcaster，公开说明原因和交易结果 | `apps/social-agent/src/farcaster/client.ts`: `replyToCast()` |

## 5. 3 个可借鉴的设计点

1. **不要让 AI 直接操作钱包**：Agent 只负责理解用户意图并生成结构化 `Intent`，真正执行前必须经过确定性的 `Policy Firewall`。这个设计可以借鉴到任何 Web3 Agent 项目里：先定义 `intent -> policy check -> execution` 三段式流程，而不是让 LLM 直接调用转账函数。

2. **把数据依据和链上行动绑定起来**：Dune 查询结果不是展示用的 dashboard，而是 Agent 执行动作的触发依据。新项目可以借鉴这个思路：每一次自动转账、奖励、交易或告警，都保存对应的数据来源、query id、判断条件和结果 hash，让用户知道“为什么发生”。

3. **每一步都留下可审计产物**：Dune 结果、策略判断、交易 hash、失败原因都写入 `audit-log`，最后通过 Farcaster / Telegram 返回给用户。这个设计适合所有涉及资金或权限的项目：不要只告诉用户“成功/失败”，而要告诉用户“依据是什么、规则怎么判、链上结果是什么”。

## 6. 我的疑问 / 不确定的点

- 黑客松 MVP 里，`Policy Firewall` 应该先做纯本地规则引擎，还是一开始就接近 Trust402 / IBA 这种签名授权模型？
- Dune-to-Action 的第一版场景应该选“自动 tip / bounty 支付”，还是选“数据触发的 x402 付费 API 调用”，哪个更容易打动评委？
