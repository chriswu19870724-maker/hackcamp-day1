# hackcamp-day1 · On-chain Hello World

> Built with AI in 30 minutes - Hackcamp Day 1

用 [viem](https://viem.sh) 查询以太坊主网多个钱包余额，结合 CoinGecko 实时 ETH/USD 价格，格式化输出到终端。

## 功能

- 通过 ENS 名解析以太坊地址（`vitalik.eth`、`binance7.eth`）
- 直接查询合约地址余额（Beacon Chain 存款合约）
- 调用 CoinGecko 免费 API 获取实时 ETH/USD 价格
- 所有钱包并发查询（`Promise.all`），单个失败不影响其余
- Unicode 表格对齐输出，列宽动态计算

## 快速开始

```bash
npm install
npm start
```

示例输出：

```
╭───────────────────────────────────────────────────────────────────────────────────────────────────────╮
│  Day 1 · On-chain Hello World   (ETH/USD $1,668.98)                                                   │
├───────────────────────────────────────────────────────────────────────────────────────────────────────┤
│  Label           │ Address                                    │ Balance (ETH) │ USD Value           │
├──────────────────┼────────────────────────────────────────────┼───────────────┼─────────────────────┤
│  vitalik.eth     │ 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 │ 5.69          │ $9,494.56           │
│  binance7.eth    │ 0xF06654188cDf5b6a41cE623367e38699ED41ddd0 │ 0.13          │ $224.38             │
│  Beacon Deposit  │ 0x00000000219ab540356cBB839Cbe05303d7705Fa │ 86,487,874.16 │ $144,346,532,210.92 │
╰───────────────────────────────────────────────────────────────────────────────────────────────────────╯
```

## 技术栈

| 工具 | 用途 |
|---|---|
| [viem](https://viem.sh) 2.x | 以太坊 RPC 客户端（ENS 解析、余额查询） |
| TypeScript (strict) | 类型安全 |
| [tsx](https://github.com/privatenumber/tsx) | 直接运行 TS，无需预编译 |
| dotenv | 环境变量管理 |
| CoinGecko API | 免费实时 ETH/USD 价格 |

## 环境变量（可选）

创建 `.env` 文件可覆盖默认 RPC：

```env
# 默认使用 publicnode 免费节点，有需要可换成 Alchemy / Infura
RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY
```
