# AgentGuard

[English README](./README.md)

> **项目速览**  
> AgentGuard 是 AI Agent 和链上资金之间的运行时防火墙，每次支付上链前都要先过策略检查。  
> **4 类检查**：预算、白名单、动作类型、风险等级，共同决定 `ALLOW / DENY / ESCALATE`。
>
> Request ID: `5bb2394a-dd1d-4bdc-819d-a107cf7fa2d7`

## 1. 一句话

**1个坏提示词，就可能让 Agent花错钱。**

AgentGuard 是 AI Agent 和链上钱包之间的行动防火墙。每次花钱前，系统都会先判断：允许 / 拒绝 / 需要人工确认。

## 2. Problem & Solution

AgentKit、x402、elizaOS 让 AI Agent 可以拥有钱包、调用付费 API、执行链上动作。但开发者很快会遇到一个现实问题：

我敢不敢让 Agent 自己花钱？

如果没有控制层，Agent 可能因为一句错误提示词超预算付款、调用错误服务，或者给未知地址转账。

AgentGuard 的做法很直接：
Agent 不能直接碰钱包。它必须先生成一个结构化行动意图，再交给策略防火墙检查。系统会检查每日预算、单笔上限、收款白名单、动作类型和 Dune 数据条件。通过后，才交给 Coinbase AgentKit 执行。失败时，系统会拦截，并告诉用户为什么。

## 3. Demo

> **魔法时刻**：Agent 只有在数据说“可以”的时候才花钱；不该花的时候，它会拒绝。

示例指令：

> “如果 Dune 显示这个 Base 协议的日活用户增长超过 20%，给数据提供者打赏 0.05 USDC。单笔上限是 0.1 USDC。”

演示流程：

1. 用户创建一个受保护的支付策略。
2. Agent 检查 Dune 数据条件。
3. AgentGuard 批准这笔安全的数据驱动支付。
4. AgentKit 在 Base Sepolia 上执行支付。
5. AgentGuard 拦截一次后续的 **5 USDC 请求，超过上限 50 倍**，并解释原因。
6. 用户收到审计收据：数据依据、策略判断、交易 hash。

- Demo Video: `TODO`
- Live Demo: `TODO`
- Base Sepolia Tx: `TODO`
- Pitch Deck: `TODO`

截图占位：

```text
[ Screenshot 1: 用户设置支付策略 ]

[ Screenshot 2: Dune 条件满足 ]

[ Screenshot 3: 支付被批准并执行 ]

[ Screenshot 4: 5 USDC 请求被拦截并说明原因 ]

[ Screenshot 5: 带 tx hash 的审计收据 ]
```

## 4. How it works

> Agent 只提出意图，防火墙负责判断。Agent 不直接碰钱包。

```mermaid
graph TD
  A["社交指令<br/>Farcaster / Telegram"] --> B["Agent 运行时<br/>elizaOS"]

  B --> C["结构化意图<br/>intent parser"]
  C --> D["Dune 数据触发器<br/>Dune query result"]

  D --> E["策略防火墙<br/>budget / allowlist / risk rules"]
  C --> E

  E -->|ALLOW| F["链上执行器<br/>Coinbase AgentKit"]
  F --> G["Base Sepolia / x402<br/>payment or transaction"]

  E -->|DENY / ESCALATE| H["审计收据<br/>reason + evidence"]
  G --> H
  H --> A
```

系统分 5 步运行：

1. Agent 先生成结构化 `Intent`，不会直接调用钱包。
2. Dune 提供数据依据。
3. Policy Firewall 返回 `ALLOW`、`DENY` 或 `ESCALATE`。
4. AgentKit 只在策略批准后执行链上动作。
5. 每次判断都会生成审计收据，并回到社交线程。

## 5. Tech Stack

| Layer | Tech | Purpose | Status |
|---|---|---|---|
| Current Foundation | viem | ENS 解析、余额查询、外部 API 降级 | **Live** |
| Agent Runtime | elizaOS | 社交 Agent、记忆、消息流 | Planned |
| Social Interface | Farcaster / Telegram | 用户指令和审计回复 | Planned |
| Policy Firewall | TypeScript | 预算、白名单、动作类型、风险检查 | Planned |
| Data Trigger | Dune / dune-client | 链上数据条件 | Planned |
| Onchain Execution | Coinbase AgentKit | 转账、x402 支付 | Planned |
| Chain | Base Sepolia | 测试网执行环境 | Planned |
| Storage | SQLite / PGLite | Intent、policy、审计日志 | Planned |

当前链上读取基础已经可以运行。见 `day1-onchain-hello/src/index.ts`：

- 使用 `viem` 解析 ENS 并查询钱包余额。
- 从 CoinGecko 获取实时 ETH/USD 价格。
- 隔离单点失败，单个查询失败不会中断整体流程。

## 6. Why now & Why us

Agent 正在从聊天机器人变成经济行动者。它们可以持有钱包、调用付费 API、读取链上数据、在社交网络里行动。

但还缺一层信任基础设施：谁允许这个 Agent 花钱？规则是什么？依据是什么？之后能不能审计？

AgentGuard 回答这 4 个问题。它不替代 AgentKit、x402 或 Dune，而是构建在它们之上的控制层。它足够小，可以在黑客松里做出 MVP；也足够清晰，可以现场演示一次真实拦截。

## 7. Roadmap

- [ ] 完成 `Intent -> Policy Check -> Execution -> Audit Receipt` 闭环。*(Day 1-7)*
- [ ] 实现策略引擎：预算、单笔上限、白名单、动作类型。*(Day 1-7)*
- [ ] 接入一个 Dune query 作为实时触发条件。*(Day 1-7)*
- [ ] 通过 AgentKit 执行一次 Base Sepolia 支付。*(Day 1-7)*
- [ ] 生成社交审计收据：数据依据、策略判断、tx hash。*(Day 1-7)*
- [ ] 发布可插拔策略引擎，支持任意 AgentKit Agent。*(Post-hackathon)*

## 8. Links

- Repository: `TODO`
- Demo Video: `TODO`
- Base Sepolia Transaction: `TODO`
- Pitch Deck: `TODO`
- elizaOS: https://github.com/elizaOS/eliza
- Coinbase AgentKit: https://github.com/coinbase/agentkit
- Dune Client: https://github.com/duneanalytics/dune-client
- x402 Examples: https://github.com/coinbase/x402
