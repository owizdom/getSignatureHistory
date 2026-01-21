/**
 * Transaction Type Classifier
 * 
 * Classifies Solana transactions into human-readable types based on
 * the programs involved and instruction patterns.
 */

import { TransactionType } from '../types/signatureHistory';
import {
  isDexProgram,
  isNftProgram,
  isStakeProgram,
  isTokenProgram,
  getProgramInfo,
  SYSTEM_PROGRAMS,
  TOKEN_PROGRAMS,
} from './knownPrograms';

/**
 * Instruction data for classification
 */
export interface InstructionInfo {
  programId: string;
  data?: string;
  accounts?: string[];
}

/**
 * Transaction data for classification
 */
export interface TransactionForClassification {
  /** List of program IDs that were invoked */
  programIds: string[];
  /** Detailed instruction info (optional, for more accurate classification) */
  instructions?: InstructionInfo[];
  /** Whether the transaction failed */
  err: unknown | null;
  /** Pre-token balances (optional) */
  preTokenBalances?: TokenBalance[];
  /** Post-token balances (optional) */
  postTokenBalances?: TokenBalance[];
  /** Pre-SOL balances in lamports */
  preBalances?: number[];
  /** Post-SOL balances in lamports */
  postBalances?: number[];
  /** Account keys involved */
  accountKeys?: string[];
  /** Log messages (optional) */
  logMessages?: string[];
}

/**
 * Token balance information
 */
export interface TokenBalance {
  accountIndex: number;
  mint: string;
  uiTokenAmount: {
    amount: string;
    decimals: number;
    uiAmount: number | null;
  };
  owner?: string;
}

/**
 * Classification result with confidence and details
 */
export interface ClassificationResult {
  type: TransactionType;
  confidence: 'high' | 'medium' | 'low';
  reason: string;
  subType?: string;
}

/**
 * Classify a transaction based on its programs and structure
 */
export function classifyTransaction(tx: TransactionForClassification): ClassificationResult {
  const { programIds, instructions, preTokenBalances, postTokenBalances, logMessages } = tx;

  // Filter out system programs for main classification
  const nonSystemPrograms = programIds.filter(
    id => !SYSTEM_PROGRAMS[id] || id === 'Stake11111111111111111111111111111111111111'
  );

  // Check for vote transactions first (very common, should be fast)
  if (programIds.includes('Vote111111111111111111111111111111111111111')) {
    return {
      type: 'vote',
      confidence: 'high',
      reason: 'Vote program invoked',
    };
  }

  // Check for staking transactions
  const stakeResult = checkForStaking(programIds, logMessages);
  if (stakeResult) return stakeResult;

  // Check for DEX/swap transactions
  const swapResult = checkForSwap(programIds, preTokenBalances, postTokenBalances, logMessages);
  if (swapResult) return swapResult;

  // Check for NFT transactions
  const nftResult = checkForNft(programIds, logMessages);
  if (nftResult) return nftResult;

  // Check for simple transfers
  const transferResult = checkForTransfer(programIds, instructions, preTokenBalances, postTokenBalances);
  if (transferResult) return transferResult;

  // Check for account operations
  const accountResult = checkForAccountOperations(programIds, instructions);
  if (accountResult) return accountResult;

  // If we have non-system programs, it's a program call
  if (nonSystemPrograms.length > 0) {
    const mainProgram = nonSystemPrograms[0];
    const programInfo = getProgramInfo(mainProgram);
    
    return {
      type: 'program_call',
      confidence: 'medium',
      reason: programInfo 
        ? `Interaction with ${programInfo.name}`
        : `Interaction with program ${mainProgram.slice(0, 8)}...`,
      subType: programInfo?.category,
    };
  }

  // Default to unknown
  return {
    type: 'unknown',
    confidence: 'low',
    reason: 'Could not determine transaction type',
  };
}

/**
 * Check if the transaction is a staking operation
 */
function checkForStaking(
  programIds: string[],
  logMessages?: string[]
): ClassificationResult | null {
  // Native stake program
  if (programIds.includes('Stake11111111111111111111111111111111111111')) {
    let subType = 'stake';
    
    if (logMessages) {
      const logStr = logMessages.join(' ').toLowerCase();
      if (logStr.includes('delegate')) subType = 'delegate';
      else if (logStr.includes('deactivate')) subType = 'unstake';
      else if (logStr.includes('withdraw')) subType = 'withdraw';
      else if (logStr.includes('merge')) subType = 'merge';
      else if (logStr.includes('split')) subType = 'split';
    }
    
    return {
      type: 'stake',
      confidence: 'high',
      reason: 'Native stake program invoked',
      subType,
    };
  }

  // Liquid staking protocols
  const liquidStakingPrograms = [
    'MarBmsSgKXdrN1egZf5sqe1TMai9K1rChYNDJgjq7aD', // Marinade
    'Jito4APyf642JPZPx3hGc6WWJ8zPKtRbRs4P815Awbb', // Jito
    'SP12tWFxD9oJsVWNavTTBZvMbA6gkAmxtVgxdqvyvhY', // Sanctum
  ];

  for (const prog of liquidStakingPrograms) {
    if (programIds.includes(prog)) {
      const info = getProgramInfo(prog);
      return {
        type: 'stake',
        confidence: 'high',
        reason: `Liquid staking via ${info?.name ?? 'protocol'}`,
        subType: 'liquid_stake',
      };
    }
  }

  // Check for stake-related programs
  for (const progId of programIds) {
    if (isStakeProgram(progId)) {
      return {
        type: 'stake',
        confidence: 'medium',
        reason: 'Staking-related program detected',
      };
    }
  }

  return null;
}

/**
 * Check if the transaction is a swap
 */
function checkForSwap(
  programIds: string[],
  preTokenBalances?: TokenBalance[],
  postTokenBalances?: TokenBalance[],
  logMessages?: string[]
): ClassificationResult | null {
  // Check for DEX programs
  for (const progId of programIds) {
    if (isDexProgram(progId)) {
      const info = getProgramInfo(progId);
      return {
        type: 'swap',
        confidence: 'high',
        reason: `Swap via ${info?.name ?? 'DEX'}`,
        subType: info?.name?.toLowerCase().replace(/\s+/g, '_'),
      };
    }
  }

  // Check log messages for swap indicators
  if (logMessages) {
    const logStr = logMessages.join(' ').toLowerCase();
    const swapIndicators = ['swap', 'exchange', 'trade', 'amm', 'route'];
    
    for (const indicator of swapIndicators) {
      if (logStr.includes(indicator)) {
        // Verify there are token balance changes (multiple tokens)
        if (preTokenBalances && postTokenBalances) {
          const changedMints = getChangedMints(preTokenBalances, postTokenBalances);
          if (changedMints.length >= 2) {
            return {
              type: 'swap',
              confidence: 'medium',
              reason: `Swap detected via log analysis (${changedMints.length} tokens changed)`,
            };
          }
        }
      }
    }
  }

  // Heuristic: If multiple different token balances changed significantly, might be a swap
  if (preTokenBalances && postTokenBalances) {
    const changedMints = getChangedMints(preTokenBalances, postTokenBalances);
    if (changedMints.length >= 2) {
      // Check if one went up and one went down (classic swap pattern)
      const increases = changedMints.filter(m => m.direction === 'in');
      const decreases = changedMints.filter(m => m.direction === 'out');
      
      if (increases.length > 0 && decreases.length > 0) {
        return {
          type: 'swap',
          confidence: 'low',
          reason: 'Token exchange pattern detected (multiple balance changes)',
        };
      }
    }
  }

  return null;
}

/**
 * Check if the transaction is NFT-related
 */
function checkForNft(
  programIds: string[],
  logMessages?: string[]
): ClassificationResult | null {
  for (const progId of programIds) {
    if (isNftProgram(progId)) {
      const info = getProgramInfo(progId);
      let subType = 'nft_interaction';
      
      if (logMessages) {
        const logStr = logMessages.join(' ').toLowerCase();
        if (logStr.includes('mint') || logStr.includes('create')) subType = 'nft_mint';
        else if (logStr.includes('transfer')) subType = 'nft_transfer';
        else if (logStr.includes('burn')) subType = 'nft_burn';
        else if (logStr.includes('list')) subType = 'nft_list';
        else if (logStr.includes('buy') || logStr.includes('sale')) subType = 'nft_sale';
      }
      
      return {
        type: 'nft',
        confidence: 'high',
        reason: `NFT operation via ${info?.name ?? 'Metaplex'}`,
        subType,
      };
    }
  }

  return null;
}

/**
 * Check if the transaction is a simple transfer
 */
function checkForTransfer(
  programIds: string[],
  instructions?: InstructionInfo[],
  preTokenBalances?: TokenBalance[],
  postTokenBalances?: TokenBalance[]
): ClassificationResult | null {
  const hasTokenProgram = programIds.some(id => isTokenProgram(id));
  const hasOnlySystemAndToken = programIds.every(
    id => SYSTEM_PROGRAMS[id] || TOKEN_PROGRAMS[id]
  );

  // SPL Token transfer
  if (hasTokenProgram && hasOnlySystemAndToken) {
    // Verify there's actually a token balance change
    if (preTokenBalances && postTokenBalances) {
      const changedMints = getChangedMints(preTokenBalances, postTokenBalances);
      if (changedMints.length === 1) {
        return {
          type: 'transfer',
          confidence: 'high',
          reason: 'SPL Token transfer',
          subType: 'token_transfer',
        };
      }
    }
    
    return {
      type: 'transfer',
      confidence: 'medium',
      reason: 'Token program invoked',
      subType: 'token_transfer',
    };
  }

  // Pure SOL transfer (only system program)
  if (programIds.length === 1 && programIds[0] === '11111111111111111111111111111111') {
    return {
      type: 'transfer',
      confidence: 'high',
      reason: 'Native SOL transfer',
      subType: 'sol_transfer',
    };
  }

  // System program with possible ATA creation for transfer
  if (hasOnlySystemAndToken && !hasTokenProgram) {
    return {
      type: 'transfer',
      confidence: 'medium',
      reason: 'System program transfer',
      subType: 'sol_transfer',
    };
  }

  return null;
}

/**
 * Check for account operations (create, close)
 */
function checkForAccountOperations(
  programIds: string[],
  instructions?: InstructionInfo[]
): ClassificationResult | null {
  // Account creation typically involves system program + ATA program
  if (
    programIds.includes('11111111111111111111111111111111') &&
    programIds.includes('ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL')
  ) {
    return {
      type: 'create_account',
      confidence: 'medium',
      reason: 'Associated Token Account creation',
      subType: 'ata_creation',
    };
  }

  // Pure system program might be account creation
  if (programIds.length === 1 && programIds[0] === '11111111111111111111111111111111') {
    // Could be transfer or account creation - need more info to distinguish
    return null; // Let transfer check handle this
  }

  return null;
}

/**
 * Get mints that changed between pre and post balances
 */
function getChangedMints(
  preBalances: TokenBalance[],
  postBalances: TokenBalance[]
): Array<{ mint: string; direction: 'in' | 'out'; change: bigint }> {
  const changes: Array<{ mint: string; direction: 'in' | 'out'; change: bigint }> = [];
  const preMap = new Map<string, bigint>();
  const postMap = new Map<string, bigint>();

  // Build pre-balance map by mint
  for (const bal of preBalances) {
    const current = preMap.get(bal.mint) ?? BigInt(0);
    preMap.set(bal.mint, current + BigInt(bal.uiTokenAmount.amount));
  }

  // Build post-balance map by mint
  for (const bal of postBalances) {
    const current = postMap.get(bal.mint) ?? BigInt(0);
    postMap.set(bal.mint, current + BigInt(bal.uiTokenAmount.amount));
  }

  // Find all unique mints
  const allMints = new Set([...preMap.keys(), ...postMap.keys()]);

  // Calculate changes
  for (const mint of allMints) {
    const pre = preMap.get(mint) ?? BigInt(0);
    const post = postMap.get(mint) ?? BigInt(0);
    const diff = post - pre;

    if (diff !== BigInt(0)) {
      changes.push({
        mint,
        direction: diff > 0 ? 'in' : 'out',
        change: diff > 0 ? diff : -diff,
      });
    }
  }

  return changes;
}

/**
 * Generate a human-readable description of the transaction
 */
export function generateDescription(
  classification: ClassificationResult,
  programIds: string[],
  tokenChanges?: Array<{ mint: string; symbol?: string; direction: 'in' | 'out'; uiAmount?: number }>
): string {
  const { type, subType } = classification;

  switch (type) {
    case 'swap': {
      if (tokenChanges && tokenChanges.length >= 2) {
        const inToken = tokenChanges.find(t => t.direction === 'in');
        const outToken = tokenChanges.find(t => t.direction === 'out');
        if (inToken && outToken) {
          const inSymbol = inToken.symbol ?? inToken.mint.slice(0, 4) + '...';
          const outSymbol = outToken.symbol ?? outToken.mint.slice(0, 4) + '...';
          return `Swapped ${outSymbol} for ${inSymbol}`;
        }
      }
      return subType ? `Swap via ${subType.replace(/_/g, ' ')}` : 'Token swap';
    }

    case 'transfer': {
      if (subType === 'sol_transfer') return 'SOL transfer';
      if (tokenChanges && tokenChanges.length === 1) {
        const token = tokenChanges[0];
        const symbol = token.symbol ?? 'tokens';
        return token.direction === 'in' ? `Received ${symbol}` : `Sent ${symbol}`;
      }
      return 'Token transfer';
    }

    case 'stake': {
      if (subType === 'liquid_stake') return 'Liquid staking';
      if (subType === 'delegate') return 'Stake delegation';
      if (subType === 'unstake') return 'Stake deactivation';
      if (subType === 'withdraw') return 'Stake withdrawal';
      return 'Staking operation';
    }

    case 'nft': {
      if (subType === 'nft_mint') return 'NFT minted';
      if (subType === 'nft_transfer') return 'NFT transferred';
      if (subType === 'nft_sale') return 'NFT sold';
      if (subType === 'nft_list') return 'NFT listed';
      if (subType === 'nft_burn') return 'NFT burned';
      return 'NFT interaction';
    }

    case 'vote':
      return 'Validator vote';

    case 'create_account':
      return subType === 'ata_creation' ? 'Token account created' : 'Account created';

    case 'close_account':
      return 'Account closed';

    case 'program_call': {
      const mainProgram = programIds.find(id => !SYSTEM_PROGRAMS[id] && !TOKEN_PROGRAMS[id]);
      if (mainProgram) {
        const info = getProgramInfo(mainProgram);
        if (info) return `${info.name} interaction`;
      }
      return 'Program interaction';
    }

    default:
      return 'Unknown transaction';
  }
}
