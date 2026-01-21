/**
 * Known Solana Program IDs for Transaction Classification
 * 
 * This module provides mappings of well-known program addresses to their
 * names and categories, enabling automatic transaction type classification.
 */

import { KnownProgram } from '../types/signatureHistory';

/**
 * System and core Solana programs
 */
export const SYSTEM_PROGRAMS: Record<string, KnownProgram> = {
  '11111111111111111111111111111111': {
    id: '11111111111111111111111111111111',
    name: 'System Program',
    category: 'system',
  },
  'ComputeBudget111111111111111111111111111111': {
    id: 'ComputeBudget111111111111111111111111111111',
    name: 'Compute Budget',
    category: 'system',
  },
  'Vote111111111111111111111111111111111111111': {
    id: 'Vote111111111111111111111111111111111111111',
    name: 'Vote Program',
    category: 'system',
  },
  'Stake11111111111111111111111111111111111111': {
    id: 'Stake11111111111111111111111111111111111111',
    name: 'Stake Program',
    category: 'stake',
  },
  'Config1111111111111111111111111111111111111': {
    id: 'Config1111111111111111111111111111111111111',
    name: 'Config Program',
    category: 'system',
  },
  'BPFLoaderUpgradeab1e11111111111111111111111': {
    id: 'BPFLoaderUpgradeab1e11111111111111111111111',
    name: 'BPF Upgradeable Loader',
    category: 'system',
  },
};

/**
 * Token programs
 */
export const TOKEN_PROGRAMS: Record<string, KnownProgram> = {
  'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA': {
    id: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
    name: 'Token Program',
    category: 'token',
  },
  'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb': {
    id: 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb',
    name: 'Token-2022 Program',
    category: 'token',
  },
  'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL': {
    id: 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL',
    name: 'Associated Token Account',
    category: 'token',
  },
};

/**
 * DEX and swap programs
 */
export const DEX_PROGRAMS: Record<string, KnownProgram> = {
  // Jupiter
  'JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4': {
    id: 'JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4',
    name: 'Jupiter v6',
    category: 'dex',
  },
  'JUP4Fb2cqiRUcaTHdrPC8h2gNsA2ETXiPDD33WcGuJB': {
    id: 'JUP4Fb2cqiRUcaTHdrPC8h2gNsA2ETXiPDD33WcGuJB',
    name: 'Jupiter v4',
    category: 'dex',
  },
  'JUP2jxvXaqu7NQY1GmNF4m1vodw12LVXYxbFL2uJvfo': {
    id: 'JUP2jxvXaqu7NQY1GmNF4m1vodw12LVXYxbFL2uJvfo',
    name: 'Jupiter v2',
    category: 'dex',
  },
  // Raydium
  '675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8': {
    id: '675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8',
    name: 'Raydium AMM',
    category: 'dex',
  },
  'CAMMCzo5YL8w4VFF8KVHrK22GGUsp5VTaW7grrKgrWqK': {
    id: 'CAMMCzo5YL8w4VFF8KVHrK22GGUsp5VTaW7grrKgrWqK',
    name: 'Raydium CLMM',
    category: 'dex',
  },
  '27haf8L6oxUeXrHrgEgsexjSY5hbVUWEmvv9Nyxg8vQv': {
    id: '27haf8L6oxUeXrHrgEgsexjSY5hbVUWEmvv9Nyxg8vQv',
    name: 'Raydium Router',
    category: 'dex',
  },
  // Orca
  'whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc': {
    id: 'whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc',
    name: 'Orca Whirlpool',
    category: 'dex',
  },
  '9W959DqEETiGZocYWCQPaJ6sBmUzgfxXfqGeTEdp3aQP': {
    id: '9W959DqEETiGZocYWCQPaJ6sBmUzgfxXfqGeTEdp3aQP',
    name: 'Orca Token Swap',
    category: 'dex',
  },
  // Phoenix
  'PhoeNiXZ8ByJGLkxNfZRnkUfjvmuYqLR89jjFHGqdXY': {
    id: 'PhoeNiXZ8ByJGLkxNfZRnkUfjvmuYqLR89jjFHGqdXY',
    name: 'Phoenix',
    category: 'dex',
  },
  // Meteora
  'LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo': {
    id: 'LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo',
    name: 'Meteora DLMM',
    category: 'dex',
  },
  'Eo7WjKq67rjJQSZxS6z3YkapzY3eMj6Xy8X5EQVn5UaB': {
    id: 'Eo7WjKq67rjJQSZxS6z3YkapzY3eMj6Xy8X5EQVn5UaB',
    name: 'Meteora Pools',
    category: 'dex',
  },
  // Lifinity
  'EewxydAPCCVuNEyrVN68PuSYdQ7wKn27V9Gjeoi8dy3S': {
    id: 'EewxydAPCCVuNEyrVN68PuSYdQ7wKn27V9Gjeoi8dy3S',
    name: 'Lifinity',
    category: 'dex',
  },
  // OpenBook / Serum
  'srmqPvymJeFKQ4zGQed1GFppgkRHL9kaELCbyksJtPX': {
    id: 'srmqPvymJeFKQ4zGQed1GFppgkRHL9kaELCbyksJtPX',
    name: 'OpenBook v1',
    category: 'dex',
  },
  'opnb2LAfJYbRMAHHvqjCwQxanZn7ReEHp1k81EohpZb': {
    id: 'opnb2LAfJYbRMAHHvqjCwQxanZn7ReEHp1k81EohpZb',
    name: 'OpenBook v2',
    category: 'dex',
  },
};

/**
 * NFT and metaplex programs
 */
export const NFT_PROGRAMS: Record<string, KnownProgram> = {
  'metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s': {
    id: 'metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s',
    name: 'Metaplex Token Metadata',
    category: 'nft',
  },
  'p1exdMJcjVao65QdewkaZRUnU6VPSXhus9n2GzWfh98': {
    id: 'p1exdMJcjVao65QdewkaZRUnU6VPSXhus9n2GzWfh98',
    name: 'Metaplex Core',
    category: 'nft',
  },
  'BGUMAp9Gq7iTEuizy4pqaxsTyUCBK68MDfK752saRPUY': {
    id: 'BGUMAp9Gq7iTEuizy4pqaxsTyUCBK68MDfK752saRPUY',
    name: 'Bubblegum (cNFTs)',
    category: 'nft',
  },
  'cmtDvXumGCrqC1Age74AVPhSRVXJMd8PJS91L8KbNCK': {
    id: 'cmtDvXumGCrqC1Age74AVPhSRVXJMd8PJS91L8KbNCK',
    name: 'SPL Account Compression',
    category: 'nft',
  },
  'CoREENxT6tW1HoK8ypY1SxRMZTcVPm7R94rH4PZNhX7d': {
    id: 'CoREENxT6tW1HoK8ypY1SxRMZTcVPm7R94rH4PZNhX7d',
    name: 'Metaplex Core',
    category: 'nft',
  },
  // NFT Marketplaces
  'M2mx93ekt1fmXSVkTrUL9xVFHkmME8HTUi5Cyc5aF7K': {
    id: 'M2mx93ekt1fmXSVkTrUL9xVFHkmME8HTUi5Cyc5aF7K',
    name: 'Magic Eden v2',
    category: 'nft',
  },
  'TSWAPaqyCSx2KABk68Shruf4rp7CxcNi8hAsbdwmHbN': {
    id: 'TSWAPaqyCSx2KABk68Shruf4rp7CxcNi8hAsbdwmHbN',
    name: 'Tensor Swap',
    category: 'nft',
  },
  'TCMPhJdwDryooaGtiocG1u3xcYbRpiJzb283XfCZsDp': {
    id: 'TCMPhJdwDryooaGtiocG1u3xcYbRpiJzb283XfCZsDp',
    name: 'Tensor cNFT',
    category: 'nft',
  },
};

/**
 * DeFi programs (lending, borrowing, etc.)
 */
export const DEFI_PROGRAMS: Record<string, KnownProgram> = {
  // Marinade
  'MarBmsSgKXdrN1egZf5sqe1TMai9K1rChYNDJgjq7aD': {
    id: 'MarBmsSgKXdrN1egZf5sqe1TMai9K1rChYNDJgjq7aD',
    name: 'Marinade Finance',
    category: 'defi',
  },
  // Solend
  'So1endDq2YkqhipRh3WViPa8hdiSpxWy6z3Z6tMCpAo': {
    id: 'So1endDq2YkqhipRh3WViPa8hdiSpxWy6z3Z6tMCpAo',
    name: 'Solend',
    category: 'defi',
  },
  // Marginfi
  'MFv2hWf31Z9kbCa1snEPYctwafyhdvnV7FZnsebVacA': {
    id: 'MFv2hWf31Z9kbCa1snEPYctwafyhdvnV7FZnsebVacA',
    name: 'marginfi',
    category: 'defi',
  },
  // Kamino
  'KLend2g3cP87ber41GJZPGcWVNPT6ogdT5zNuzbxmj1': {
    id: 'KLend2g3cP87ber41GJZPGcWVNPT6ogdT5zNuzbxmj1',
    name: 'Kamino Lending',
    category: 'defi',
  },
  // Drift
  'dRiftyHA39MWEi3m9aunc5MzRF1JYuBsbn6VPcn33UH': {
    id: 'dRiftyHA39MWEi3m9aunc5MzRF1JYuBsbn6VPcn33UH',
    name: 'Drift Protocol',
    category: 'defi',
  },
  // Jito
  'Jito4APyf642JPZPx3hGc6WWJ8zPKtRbRs4P815Awbb': {
    id: 'Jito4APyf642JPZPx3hGc6WWJ8zPKtRbRs4P815Awbb',
    name: 'Jito Staking',
    category: 'stake',
  },
  // Sanctum
  'SP12tWFxD9oJsVWNavTTBZvMbA6gkAmxtVgxdqvyvhY': {
    id: 'SP12tWFxD9oJsVWNavTTBZvMbA6gkAmxtVgxdqvyvhY',
    name: 'Sanctum',
    category: 'stake',
  },
};

/**
 * Combined map of all known programs
 */
export const ALL_KNOWN_PROGRAMS: Record<string, KnownProgram> = {
  ...SYSTEM_PROGRAMS,
  ...TOKEN_PROGRAMS,
  ...DEX_PROGRAMS,
  ...NFT_PROGRAMS,
  ...DEFI_PROGRAMS,
};

/**
 * Get program info by ID
 */
export function getProgramInfo(programId: string): KnownProgram | undefined {
  return ALL_KNOWN_PROGRAMS[programId];
}

/**
 * Get program name by ID, returns the ID if unknown
 */
export function getProgramName(programId: string): string {
  return ALL_KNOWN_PROGRAMS[programId]?.name ?? programId;
}

/**
 * Check if a program is a DEX
 */
export function isDexProgram(programId: string): boolean {
  return DEX_PROGRAMS[programId] !== undefined;
}

/**
 * Check if a program is NFT-related
 */
export function isNftProgram(programId: string): boolean {
  return NFT_PROGRAMS[programId] !== undefined;
}

/**
 * Check if a program is for staking
 */
export function isStakeProgram(programId: string): boolean {
  const program = ALL_KNOWN_PROGRAMS[programId];
  return program?.category === 'stake';
}

/**
 * Check if a program is token-related
 */
export function isTokenProgram(programId: string): boolean {
  return TOKEN_PROGRAMS[programId] !== undefined;
}

/**
 * Get all programs by category
 */
export function getProgramsByCategory(category: KnownProgram['category']): KnownProgram[] {
  return Object.values(ALL_KNOWN_PROGRAMS).filter(p => p.category === category);
}

/**
 * Well-known token mints
 */
export const KNOWN_MINTS: Record<string, { symbol: string; name: string; decimals: number }> = {
  'So11111111111111111111111111111111111111112': {
    symbol: 'SOL',
    name: 'Wrapped SOL',
    decimals: 9,
  },
  'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v': {
    symbol: 'USDC',
    name: 'USD Coin',
    decimals: 6,
  },
  'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB': {
    symbol: 'USDT',
    name: 'Tether USD',
    decimals: 6,
  },
  'mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So': {
    symbol: 'mSOL',
    name: 'Marinade Staked SOL',
    decimals: 9,
  },
  'J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn': {
    symbol: 'JitoSOL',
    name: 'Jito Staked SOL',
    decimals: 9,
  },
  'bSo13r4TkiE4KumL71LsHTPpL2euBYLFx6h9HP3piy1': {
    symbol: 'bSOL',
    name: 'BlazeStake Staked SOL',
    decimals: 9,
  },
  'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263': {
    symbol: 'BONK',
    name: 'Bonk',
    decimals: 5,
  },
  'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN': {
    symbol: 'JUP',
    name: 'Jupiter',
    decimals: 6,
  },
  'jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL': {
    symbol: 'JTO',
    name: 'Jito',
    decimals: 9,
  },
  'rndrizKT3MK1iimdxRdWabcF7Zg7AR5T4nud4EkHBof': {
    symbol: 'RENDER',
    name: 'Render Token',
    decimals: 8,
  },
  'HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3': {
    symbol: 'PYTH',
    name: 'Pyth Network',
    decimals: 6,
  },
  'WENWENvqqNya429ubCdR81ZmD69brwQaaBYY6p3LCpk': {
    symbol: 'WEN',
    name: 'Wen',
    decimals: 5,
  },
};

/**
 * Get mint info by address
 */
export function getMintInfo(mint: string): { symbol: string; name: string; decimals: number } | undefined {
  return KNOWN_MINTS[mint];
}
