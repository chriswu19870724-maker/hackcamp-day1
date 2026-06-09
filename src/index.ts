import 'dotenv/config';
import { createPublicClient, http, formatEther, type Address } from 'viem';
import { mainnet } from 'viem/chains';

const client = createPublicClient({
  chain: mainnet,
  transport: http('https://ethereum-rpc.publicnode.com'),
});

// Wallets to query: provide either an ENS name, a raw address, or both.
const TARGETS: { label: string; ens?: string; address?: Address }[] = [
  { label: 'vitalik.eth',  ens: 'vitalik.eth' },
  { label: 'binance7.eth', ens: 'binance7.eth' },
  {
    label: 'Beacon Deposit',
    address: '0x00000000219ab540356cBB839Cbe05303d7705Fa',
  },
];

// ---------- price feed ----------

async function fetchEthUsdPrice(): Promise<number | null> {
  const url = 'https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd';
  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.error(`  ⚠  价格接口返回异常状态 ${response.status} ${response.statusText}`);
      return null;
    }
    const data = (await response.json()) as { ethereum?: { usd?: number } };
    const price = data.ethereum?.usd ?? null;
    if (price === null) {
      console.error('  ⚠  价格接口响应结构异常，未找到 ethereum.usd 字段');
    }
    return price;
  } catch (error) {
    console.error('  ⚠  价格接口请求失败:', error instanceof Error ? error.message : error);
    return null;
  }
}

// ---------- wallet query ----------

interface WalletRow {
  label:   string;
  address: string;
  balance: string;
  usdValue: string;
}

async function resolveAndQuery(
  target: (typeof TARGETS)[number],
  ethPrice: number | null,
): Promise<WalletRow | null> {
  try {
    let resolvedAddress: Address;

    if (target.address) {
      resolvedAddress = target.address;
    } else if (target.ens) {
      const ensResult = await client.getEnsAddress({ name: target.ens });
      if (!ensResult) {
        console.error(`  ⚠  ENS 解析失败: "${target.ens}" 未找到对应地址，已跳过`);
        return null;
      }
      resolvedAddress = ensResult;
    } else {
      console.error(`  ⚠  目标 "${target.label}" 既未提供 ENS 也未提供地址，已跳过`);
      return null;
    }

    const balanceWei = await client.getBalance({ address: resolvedAddress });
    const balanceEth = parseFloat(formatEther(balanceWei));

    const balance = balanceEth.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    const usdValue =
      ethPrice !== null
        ? `$${(balanceEth * ethPrice).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`
        : 'N/A';

    return { label: target.label, address: resolvedAddress, balance, usdValue };
  } catch (error) {
    console.error(
      `  ⚠  查询 "${target.label}" 时出错，已跳过:`,
      error instanceof Error ? error.message : error,
    );
    return null;
  }
}

// ---------- table rendering ----------

function padEnd(text: string, width: number): string {
  return text.padEnd(width);
}

function renderTable(rows: WalletRow[], ethPrice: number | null): void {
  const colWidths = {
    label:   Math.max('Label'.length,         ...rows.map((row) => row.label.length)),
    address: Math.max('Address'.length,       ...rows.map((row) => row.address.length)),
    balance: Math.max('Balance (ETH)'.length, ...rows.map((row) => row.balance.length)),
    usdValue: Math.max('USD Value'.length,    ...rows.map((row) => row.usdValue.length)),
  };

  const priceNote =
    ethPrice !== null
      ? `ETH/USD $${ethPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : 'price feed failed';
  const title = `Day 1 · On-chain Hello World   (${priceNote})`;

  // Total inner width: 4 columns + 3 inner dividers (each " │ " = 3 chars) + 2 edge padding
  const tableInnerWidth =
    colWidths.label + colWidths.address + colWidths.balance + colWidths.usdValue + 3 * 3 + 2;
  const innerWidth = Math.max(tableInnerWidth, title.length);

  // Stretch the last column if the title is wider than the table
  colWidths.usdValue += innerWidth - tableInnerWidth;

  const fullBar = '─'.repeat(innerWidth + 4);
  const rowSeparator =
    `├${'─'.repeat(colWidths.label   + 4)}` +
    `┼${'─'.repeat(colWidths.address + 2)}` +
    `┼${'─'.repeat(colWidths.balance + 2)}` +
    `┼${'─'.repeat(colWidths.usdValue + 2)}┤`;

  const titleLine = (text: string) =>
    `│  ${text.padEnd(innerWidth)}  │`;

  const headerLine =
    `│  ${padEnd('Label',         colWidths.label)}` +
    `  │ ${padEnd('Address',      colWidths.address)}` +
    ` │ ${padEnd('Balance (ETH)', colWidths.balance)}` +
    ` │ ${padEnd('USD Value',     colWidths.usdValue)} │`;

  const dataLine = (row: WalletRow) =>
    `│  ${padEnd(row.label,    colWidths.label)}` +
    `  │ ${padEnd(row.address, colWidths.address)}` +
    ` │ ${padEnd(row.balance,  colWidths.balance)}` +
    ` │ ${padEnd(row.usdValue, colWidths.usdValue)} │`;

  console.log(`╭${fullBar}╮`);
  console.log(titleLine(title));
  console.log(`├${fullBar}┤`);
  console.log(headerLine);
  console.log(rowSeparator);
  for (const row of rows) {
    console.log(dataLine(row));
  }
  console.log(`╰${fullBar}╯`);
}

// ---------- entry point ----------

async function main(): Promise<void> {
  const ethPrice = await fetchEthUsdPrice();

  const rows = (
    await Promise.all(TARGETS.map((target) => resolveAndQuery(target, ethPrice)))
  ).filter((row): row is WalletRow => row !== null);

  if (rows.length === 0) {
    console.error('所有钱包查询均失败，无数据可展示。');
    process.exit(1);
  }

  renderTable(rows, ethPrice);
}

main().catch((error) => {
  console.error('未预期的致命错误:', error instanceof Error ? error.message : error);
  process.exit(1);
});
