# AgentGuard

[中文 README](./README.zh-CN.md)

> **Project at a Glance**
> AgentGuard is a runtime firewall that checks every payment an AI agent makes before it hits the chain.
> 4 checks -- budget, allowlist, action type, risk -- gate every transaction before execution.

## 1. One-liner

**Your agent has a wallet. Do you know what it can spend?**

AgentGuard sits between an AI agent and onchain money. It tags every action `ALLOW`, `DENY`, or `ESCALATE` before the wallet moves.

## 2. Problem & Solution

3 tools already give agents real power. AgentKit gives them wallets. x402 gives them paid APIs. Dune gives them onchain data. None of them give you a budget layer.

So one bad prompt can drain a wallet.

AgentGuard fixes this. It routes every agent action through one flow: **Intent -> Policy Check -> Execution -> Audit Receipt**. You set the rules: daily budget, max payment, allowed recipient, allowed action, optional Dune trigger. Pass the check, and AgentKit pays on Base Sepolia. Fail it, and AgentGuard blocks the action and posts the reason in the same thread.

## 3. Demo

> **The magic moment:** the agent spends only when the data says yes -- and refuses when it should not.

Try this command:

> "If Dune shows this Base protocol grew daily active users over 20%, tip the data provider 0.05 USDC. Cap each payment at 0.1 USDC."

Watch it run:

1. The user sets a spending policy.
2. The agent checks the Dune condition.
3. AgentGuard approves the safe payment.
4. AgentKit executes it on Base Sepolia.
5. AgentGuard blocks a 5 USDC follow-up -- 50x over the cap -- and says why.
6. The user gets a receipt: evidence, decision, tx hash.

- Demo Video: `TODO`
- Live Demo: `TODO`
- Base Sepolia Tx: `TODO`
- Pitch Deck: `TODO`

Screenshots:

```text
[ Screenshot 1: User sets a spending policy ]

[ Screenshot 2: Dune condition is met ]

[ Screenshot 3: Payment approved and executed ]

[ Screenshot 4: 5 USDC request blocked with reason ]

[ Screenshot 5: Audit receipt with tx hash ]
```

## 4. How it works

> The agent proposes. The firewall decides. The agent never touches the wallet.

```mermaid
graph TD
  A["Social Command<br/>Farcaster / Telegram"] --> B["Agent Runtime<br/>elizaOS"]

  B --> C["Structured Intent<br/>intent parser"]
  C --> D["Dune Trigger<br/>Dune query result"]

  D --> E["Policy Firewall<br/>budget / allowlist / risk rules"]
  C --> E

  E -->|ALLOW| F["Onchain Executor<br/>Coinbase AgentKit"]
  F --> G["Base Sepolia / x402<br/>payment or transaction"]

  E -->|DENY / ESCALATE| H["Audit Receipt<br/>reason + evidence"]
  G --> H
  H --> A
```

5 steps run the system:

1. The agent builds a structured `Intent`. It does not call the wallet.
2. Dune supplies the data evidence.
3. The Policy Firewall returns `ALLOW`, `DENY`, or `ESCALATE`.
4. AgentKit executes only after approval.
5. Every decision posts an audit receipt back to the thread.

## 5. Tech Stack

| Layer | Tech | Purpose | Status |
|---|---|---|---|
| Current Foundation | viem | ENS resolution, balance query, API fallback | **Live** |
| Agent Runtime | elizaOS | Social agent, memory, message flow | Planned |
| Social Interface | Farcaster / Telegram | Commands and audit replies | Planned |
| Policy Firewall | TypeScript | Budget, allowlist, action, risk checks | Planned |
| Data Trigger | Dune / dune-client | Onchain data condition | Planned |
| Onchain Execution | Coinbase AgentKit | Transfers, x402 payments | Planned |
| Chain | Base Sepolia | Testnet execution | Planned |
| Storage | SQLite / PGLite | Intent, policy, audit logs | Planned |

The read layer runs today. See `day1-onchain-hello/src/index.ts`:

- It resolves ENS names and queries balances with `viem`.
- It fetches live ETH/USD prices from CoinGecko.
- It isolates failures, so one bad query never breaks the run.

## 6. Why now & Why us

Agents are turning into economic actors. They hold wallets, call paid APIs, read onchain data, and post on social.

One layer is still missing: trust. Who let this agent spend? Under what rule? On what evidence? Can we audit it later?

AgentGuard answers all four. We do not replace AgentKit, x402, or Dune. We sit on top of them. We are the control layer -- small enough to build in a hackathon, sharp enough to demo a block live.

## 7. Roadmap

- [ ] Ship the `Intent -> Policy Check -> Execution -> Audit Receipt` loop. *(Day 1-7)*
- [ ] Build the policy engine: budget, max payment, allowlist, action type. *(Day 1-7)*
- [ ] Wire up one Dune query as a live trigger. *(Day 1-7)*
- [ ] Run one Base Sepolia payment through AgentKit. *(Day 1-7)*
- [ ] Post audit receipts with evidence, decision, and tx hash. *(Day 1-7)*
- [ ] Ship a plug-in policy engine for any AgentKit agent. *(Post-hackathon)*

## 8. Links

- Repository: `TODO`
- Demo Video: `TODO`
- Base Sepolia Transaction: `TODO`
- Pitch Deck: `TODO`
- elizaOS: https://github.com/elizaOS/eliza
- Coinbase AgentKit: https://github.com/coinbase/agentkit
- Dune Client: https://github.com/duneanalytics/dune-client
- x402 Examples: https://github.com/coinbase/x402
