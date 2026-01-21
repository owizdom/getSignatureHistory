/**
 * Tests for Transaction Type Classifier
 */

import {
  classifyTransaction,
  generateDescription,
  TransactionForClassification,
} from '../src/utils/txClassifier';

describe('Transaction Classifier', () => {
  describe('classifyTransaction', () => {
    it('should classify a simple SOL transfer', () => {
      const tx: TransactionForClassification = {
        programIds: ['11111111111111111111111111111111'],
        err: null,
      };

      const result = classifyTransaction(tx);
      
      expect(result.type).toBe('transfer');
      expect(result.confidence).toBe('high');
      expect(result.subType).toBe('sol_transfer');
    });

    it('should classify a SPL token transfer', () => {
      const tx: TransactionForClassification = {
        programIds: [
          'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
          '11111111111111111111111111111111',
        ],
        err: null,
        preTokenBalances: [{
          accountIndex: 0,
          mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
          uiTokenAmount: { amount: '1000000', decimals: 6, uiAmount: 1 },
        }],
        postTokenBalances: [{
          accountIndex: 0,
          mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
          uiTokenAmount: { amount: '500000', decimals: 6, uiAmount: 0.5 },
        }],
      };

      const result = classifyTransaction(tx);
      
      expect(result.type).toBe('transfer');
      expect(result.subType).toBe('token_transfer');
    });

    it('should classify a Jupiter swap', () => {
      const tx: TransactionForClassification = {
        programIds: [
          'JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4',
          'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
        ],
        err: null,
      };

      const result = classifyTransaction(tx);
      
      expect(result.type).toBe('swap');
      expect(result.confidence).toBe('high');
      expect(result.reason).toContain('Jupiter');
    });

    it('should classify a Raydium swap', () => {
      const tx: TransactionForClassification = {
        programIds: [
          '675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8',
          'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
        ],
        err: null,
      };

      const result = classifyTransaction(tx);
      
      expect(result.type).toBe('swap');
      expect(result.reason).toContain('Raydium');
    });

    it('should classify an Orca Whirlpool swap', () => {
      const tx: TransactionForClassification = {
        programIds: [
          'whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc',
          'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
        ],
        err: null,
      };

      const result = classifyTransaction(tx);
      
      expect(result.type).toBe('swap');
      expect(result.reason).toContain('Orca');
    });

    it('should classify native staking', () => {
      const tx: TransactionForClassification = {
        programIds: [
          'Stake11111111111111111111111111111111111111',
          '11111111111111111111111111111111',
        ],
        err: null,
      };

      const result = classifyTransaction(tx);
      
      expect(result.type).toBe('stake');
      expect(result.confidence).toBe('high');
    });

    it('should classify Marinade liquid staking', () => {
      const tx: TransactionForClassification = {
        programIds: [
          'MarBmsSgKXdrN1egZf5sqe1TMai9K1rChYNDJgjq7aD',
          'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
        ],
        err: null,
      };

      const result = classifyTransaction(tx);
      
      expect(result.type).toBe('stake');
      expect(result.subType).toBe('liquid_stake');
      expect(result.reason).toContain('Marinade');
    });

    it('should classify validator vote', () => {
      const tx: TransactionForClassification = {
        programIds: ['Vote111111111111111111111111111111111111111'],
        err: null,
      };

      const result = classifyTransaction(tx);
      
      expect(result.type).toBe('vote');
      expect(result.confidence).toBe('high');
    });

    it('should classify NFT mint via Metaplex', () => {
      const tx: TransactionForClassification = {
        programIds: [
          'metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s',
          'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
        ],
        err: null,
        logMessages: ['Program log: Instruction: Mint'],
      };

      const result = classifyTransaction(tx);
      
      expect(result.type).toBe('nft');
      expect(result.confidence).toBe('high');
    });

    it('should classify Magic Eden transaction', () => {
      const tx: TransactionForClassification = {
        programIds: [
          'M2mx93ekt1fmXSVkTrUL9xVFHkmME8HTUi5Cyc5aF7K',
          'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
        ],
        err: null,
      };

      const result = classifyTransaction(tx);
      
      expect(result.type).toBe('nft');
      expect(result.reason).toContain('Magic Eden');
    });

    it('should classify Tensor transaction', () => {
      const tx: TransactionForClassification = {
        programIds: [
          'TSWAPaqyCSx2KABk68Shruf4rp7CxcNi8hAsbdwmHbN',
          'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
        ],
        err: null,
      };

      const result = classifyTransaction(tx);
      
      expect(result.type).toBe('nft');
      expect(result.reason).toContain('Tensor');
    });

    it('should classify ATA creation', () => {
      const tx: TransactionForClassification = {
        programIds: [
          '11111111111111111111111111111111',
          'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL',
        ],
        err: null,
      };

      const result = classifyTransaction(tx);
      
      expect(result.type).toBe('create_account');
      expect(result.subType).toBe('ata_creation');
    });

    it('should classify unknown program call', () => {
      const tx: TransactionForClassification = {
        programIds: [
          'SomeUnknownProgram11111111111111111111111111',
          '11111111111111111111111111111111',
        ],
        err: null,
      };

      const result = classifyTransaction(tx);
      
      expect(result.type).toBe('program_call');
      expect(result.confidence).toBe('medium');
    });

    it('should detect swaps from token balance changes', () => {
      const tx: TransactionForClassification = {
        programIds: [
          'SomeUnknownDex111111111111111111111111111111',
          'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
        ],
        err: null,
        preTokenBalances: [
          {
            accountIndex: 0,
            mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', // USDC
            uiTokenAmount: { amount: '1000000', decimals: 6, uiAmount: 1 },
          },
          {
            accountIndex: 1,
            mint: 'So11111111111111111111111111111111111111112', // SOL
            uiTokenAmount: { amount: '0', decimals: 9, uiAmount: 0 },
          },
        ],
        postTokenBalances: [
          {
            accountIndex: 0,
            mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
            uiTokenAmount: { amount: '0', decimals: 6, uiAmount: 0 },
          },
          {
            accountIndex: 1,
            mint: 'So11111111111111111111111111111111111111112',
            uiTokenAmount: { amount: '1000000000', decimals: 9, uiAmount: 1 },
          },
        ],
        logMessages: ['Program log: swap instruction'],
      };

      const result = classifyTransaction(tx);
      
      expect(result.type).toBe('swap');
    });
  });

  describe('generateDescription', () => {
    it('should generate swap description with token symbols', () => {
      const classification = {
        type: 'swap' as const,
        confidence: 'high' as const,
        reason: 'Jupiter swap',
        subType: 'jupiter_v6',
      };

      const tokenChanges = [
        { mint: 'usdc', symbol: 'USDC', direction: 'out' as const, uiAmount: 100 },
        { mint: 'sol', symbol: 'SOL', direction: 'in' as const, uiAmount: 1 },
      ];

      const description = generateDescription(classification, [], tokenChanges);
      
      expect(description).toBe('Swapped USDC for SOL');
    });

    it('should generate transfer description', () => {
      const classification = {
        type: 'transfer' as const,
        confidence: 'high' as const,
        reason: 'Token transfer',
        subType: 'token_transfer',
      };

      const tokenChanges = [
        { mint: 'usdc', symbol: 'USDC', direction: 'in' as const, uiAmount: 50 },
      ];

      const description = generateDescription(classification, [], tokenChanges);
      
      expect(description).toBe('Received USDC');
    });

    it('should generate SOL transfer description', () => {
      const classification = {
        type: 'transfer' as const,
        confidence: 'high' as const,
        reason: 'SOL transfer',
        subType: 'sol_transfer',
      };

      const description = generateDescription(classification, []);
      
      expect(description).toBe('SOL transfer');
    });

    it('should generate stake description', () => {
      const classification = {
        type: 'stake' as const,
        confidence: 'high' as const,
        reason: 'Staking',
        subType: 'delegate',
      };

      const description = generateDescription(classification, []);
      
      expect(description).toBe('Stake delegation');
    });

    it('should generate NFT description', () => {
      const classification = {
        type: 'nft' as const,
        confidence: 'high' as const,
        reason: 'NFT operation',
        subType: 'nft_mint',
      };

      const description = generateDescription(classification, []);
      
      expect(description).toBe('NFT minted');
    });

    it('should generate vote description', () => {
      const classification = {
        type: 'vote' as const,
        confidence: 'high' as const,
        reason: 'Vote',
      };

      const description = generateDescription(classification, []);
      
      expect(description).toBe('Validator vote');
    });
  });
});
