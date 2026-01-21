# getSignatureHistory

A new Helius RPC method proposal that bridges the gap between the lightweight `getSignaturesForAddress` and the heavy `getTransactionsForAddress`.

## Features

- **Program Filtering** - Filter signatures by program ID (e.g., only Jupiter swaps)
- **Token Mint Filtering** - Filter by SPL token involvement (e.g., only USDC transfers)
- **Transaction Type Classification** - Automatic detection of swaps, transfers, stakes, NFT operations
- **Enriched Metadata** - Get transaction type hints without fetching full transaction data
- **Flexible Detail Levels** - Choose between `signatures`, `enriched`, or `full` response modes

## Installation

```bash
npm install helius-signature-history
```

## Quick Start

```typescript
import { SignatureHistory } from 'helius-signature-history';

const history = new SignatureHistory({
  apiKey: 'your-helius-api-key',
});

// Basic usage
const result = await history.getSignatureHistoryForAddress(
  'DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK'
);

console.log(`Found ${result.signatures.length} signatures`);
```

## API Reference

### SignatureHistory

#### Constructor

```typescript
new SignatureHistory(config: SignatureHistoryConfig)
```

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `apiKey` | `string` | Yes | Your Helius API key |
| `cluster` | `'mainnet-beta' \| 'devnet'` | No | Network to use (default: `mainnet-beta`) |
| `timeout` | `number` | No | Request timeout in ms (default: `30000`) |
| `debug` | `boolean` | No | Enable debug logging (default: `false`) |

#### getSignatureHistoryForAddress

```typescript
async getSignatureHistoryForAddress(
  address: string,
  options?: SignatureHistoryOptions
): Promise<SignatureHistoryResponse>
```

##### Options

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `limit` | `number` | `100` | Max signatures to return (max: 1000) |
| `sortOrder` | `'asc' \| 'desc'` | `'desc'` | Sort order (newest or oldest first) |
| `paginationToken` | `string` | - | Token from previous response for pagination |
| `detailLevel` | `'signatures' \| 'enriched' \| 'full'` | `'signatures'` | Level of detail in response |
| `commitment` | `'confirmed' \| 'finalized'` | `'finalized'` | Commitment level |
| `filters` | `SignatureHistoryFilters` | - | Filters to apply |

##### Filters

| Parameter | Type | Description |
|-----------|------|-------------|
| `blockTime` | `{ gte?: number; lte?: number }` | Filter by Unix timestamp range |
| `slot` | `{ gte?: number; lte?: number }` | Filter by slot range |
| `status` | `'succeeded' \| 'failed' \| 'all'` | Filter by transaction status |
| `programs` | `string[]` | Filter by program IDs involved |
| `tokenMints` | `string[]` | Filter by token mints involved |

## Usage Examples

### Filter by Program (Jupiter Swaps Only)

```typescript
const result = await history.getSignatureHistoryForAddress(walletAddress, {
  filters: {
    programs: ['JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4'],
  },
});
```

### Filter by Token (USDC Transactions Only)

```typescript
const result = await history.getSignatureHistoryForAddress(walletAddress, {
  filters: {
    tokenMints: ['EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'],
  },
});
```

### Get Enriched Transaction Metadata

```typescript
const result = await history.getSignatureHistoryForAddress(walletAddress, {
  detailLevel: 'enriched',
  limit: 50,
});

for (const sig of result.signatures) {
  console.log(`${sig.enriched?.txType}: ${sig.enriched?.description}`);
  // Output: "swap: Swapped USDC for SOL"
}
```

### Filter by Time Range

```typescript
const result = await history.getSignatureHistoryForAddress(walletAddress, {
  filters: {
    blockTime: {
      gte: Math.floor(Date.now() / 1000) - 86400, // Last 24 hours
    },
    status: 'succeeded',
  },
});
```

### Pagination

```typescript
let paginationToken: string | undefined;

do {
  const result = await history.getSignatureHistoryForAddress(walletAddress, {
    limit: 100,
    paginationToken,
  });
  
  // Process signatures
  for (const sig of result.signatures) {
    console.log(sig.signature);
  }
  
  paginationToken = result.paginationToken;
} while (paginationToken);
```

## Response Structure

### SignatureEntry

```typescript
interface SignatureEntry {
  signature: string;
  slot: number;
  blockTime: number | null;
  err: Record<string, unknown> | null;
  confirmationStatus: 'processed' | 'confirmed' | 'finalized';
  memo?: string;
  enriched?: EnrichedMetadata;  // When detailLevel is 'enriched' or 'full'
  transaction?: unknown;         // When detailLevel is 'full'
}
```

### EnrichedMetadata

```typescript
interface EnrichedMetadata {
  txType: TransactionType;       // 'transfer' | 'swap' | 'stake' | 'nft' | etc.
  programsInvolved: string[];
  programNames?: string[];
  tokenChanges?: TokenChange[];
  solChange?: SolChange;
  fee: number;
  feePayer: string;
  instructionCount: number;
  hasPriorityFee: boolean;
  description?: string;          // Human-readable description
}
```

## Transaction Types

The classifier detects the following transaction types:

| Type | Description |
|------|-------------|
| `transfer` | SOL or SPL token transfers |
| `swap` | DEX swaps (Jupiter, Raydium, Orca, etc.) |
| `stake` | Native or liquid staking operations |
| `nft` | NFT mints, transfers, marketplace actions |
| `vote` | Validator vote transactions |
| `create_account` | Account creation |
| `close_account` | Account closure |
| `program_call` | Generic program interaction |
| `unknown` | Unclassified transaction |

## Supported Programs

### DEX Programs
- Jupiter (v2, v4, v6)
- Raydium (AMM, CLMM)
- Orca Whirlpool
- Phoenix
- Meteora
- Lifinity
- OpenBook (v1, v2)

### NFT Programs
- Metaplex Token Metadata
- Bubblegum (cNFTs)
- Magic Eden
- Tensor

### DeFi Programs
- Marinade Finance
- Solend
- marginfi
- Kamino
- Drift

### Staking Programs
- Native Stake Program
- Jito Staking
- Sanctum

## Known Token Mints

The feature recognizes popular tokens for enriched metadata:

- SOL, USDC, USDT
- mSOL, JitoSOL, bSOL
- BONK, JUP, JTO
- PYTH, RENDER, WEN

## Error Handling

```typescript
import { SignatureHistoryError, SignatureHistoryErrorCode } from 'helius-signature-history';

try {
  const result = await history.getSignatureHistoryForAddress(address);
} catch (error) {
  if (error instanceof SignatureHistoryError) {
    switch (error.code) {
      case SignatureHistoryErrorCode.INVALID_ADDRESS:
        console.error('Invalid Solana address');
        break;
      case SignatureHistoryErrorCode.RATE_LIMITED:
        console.error('Rate limited, please retry');
        break;
      case SignatureHistoryErrorCode.RPC_ERROR:
        console.error('RPC error:', error.message);
        break;
    }
  }
}
```

## Comparison with Helius APIs

| Feature | getSignaturesForAddress | getTransactionsForAddress | getSignatureHistory |
|---------|------------------------|---------------------------|---------------------|
| Program filtering | No | No | **Yes** |
| Token mint filtering | No | No | **Yes** |
| Transaction type hints | No | No | **Yes** |
| Time/slot filtering | No | Yes | Yes |
| Status filtering | No | Yes | Yes |
| Bidirectional sort | No | Yes | Yes |
| Lightweight mode | Yes | Partial | Yes |
| Full transaction data | No | Yes | Yes |

## License

MIT
