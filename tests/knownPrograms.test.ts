/**
 * Tests for Known Programs Utility
 */

import {
  getProgramInfo,
  getProgramName,
  getMintInfo,
  isDexProgram,
  isNftProgram,
  isStakeProgram,
  isTokenProgram,
  getProgramsByCategory,
  ALL_KNOWN_PROGRAMS,
  DEX_PROGRAMS,
  NFT_PROGRAMS,
  TOKEN_PROGRAMS,
  KNOWN_MINTS,
} from '../src/utils/knownPrograms';

describe('Known Programs', () => {
  describe('getProgramInfo', () => {
    it('should return info for System Program', () => {
      const info = getProgramInfo('11111111111111111111111111111111');
      
      expect(info).toBeDefined();
      expect(info?.name).toBe('System Program');
      expect(info?.category).toBe('system');
    });

    it('should return info for Token Program', () => {
      const info = getProgramInfo('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA');
      
      expect(info).toBeDefined();
      expect(info?.name).toBe('Token Program');
      expect(info?.category).toBe('token');
    });

    it('should return info for Jupiter v6', () => {
      const info = getProgramInfo('JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4');
      
      expect(info).toBeDefined();
      expect(info?.name).toBe('Jupiter v6');
      expect(info?.category).toBe('dex');
    });

    it('should return info for Raydium AMM', () => {
      const info = getProgramInfo('675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8');
      
      expect(info).toBeDefined();
      expect(info?.name).toBe('Raydium AMM');
      expect(info?.category).toBe('dex');
    });

    it('should return info for Metaplex', () => {
      const info = getProgramInfo('metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s');
      
      expect(info).toBeDefined();
      expect(info?.name).toBe('Metaplex Token Metadata');
      expect(info?.category).toBe('nft');
    });

    it('should return undefined for unknown program', () => {
      const info = getProgramInfo('UnknownProgram111111111111111111111111111');
      
      expect(info).toBeUndefined();
    });
  });

  describe('getProgramName', () => {
    it('should return name for known program', () => {
      const name = getProgramName('JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4');
      
      expect(name).toBe('Jupiter v6');
    });

    it('should return program ID for unknown program', () => {
      const unknownId = 'UnknownProgram111111111111111111111111111';
      const name = getProgramName(unknownId);
      
      expect(name).toBe(unknownId);
    });
  });

  describe('isDexProgram', () => {
    it('should return true for Jupiter', () => {
      expect(isDexProgram('JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4')).toBe(true);
    });

    it('should return true for Raydium', () => {
      expect(isDexProgram('675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8')).toBe(true);
    });

    it('should return true for Orca Whirlpool', () => {
      expect(isDexProgram('whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc')).toBe(true);
    });

    it('should return true for Phoenix', () => {
      expect(isDexProgram('PhoeNiXZ8ByJGLkxNfZRnkUfjvmuYqLR89jjFHGqdXY')).toBe(true);
    });

    it('should return true for Meteora', () => {
      expect(isDexProgram('LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo')).toBe(true);
    });

    it('should return false for Token Program', () => {
      expect(isDexProgram('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA')).toBe(false);
    });

    it('should return false for System Program', () => {
      expect(isDexProgram('11111111111111111111111111111111')).toBe(false);
    });
  });

  describe('isNftProgram', () => {
    it('should return true for Metaplex Token Metadata', () => {
      expect(isNftProgram('metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s')).toBe(true);
    });

    it('should return true for Bubblegum', () => {
      expect(isNftProgram('BGUMAp9Gq7iTEuizy4pqaxsTyUCBK68MDfK752saRPUY')).toBe(true);
    });

    it('should return true for Magic Eden', () => {
      expect(isNftProgram('M2mx93ekt1fmXSVkTrUL9xVFHkmME8HTUi5Cyc5aF7K')).toBe(true);
    });

    it('should return true for Tensor Swap', () => {
      expect(isNftProgram('TSWAPaqyCSx2KABk68Shruf4rp7CxcNi8hAsbdwmHbN')).toBe(true);
    });

    it('should return false for DEX programs', () => {
      expect(isNftProgram('JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4')).toBe(false);
    });
  });

  describe('isStakeProgram', () => {
    it('should return true for native Stake Program', () => {
      expect(isStakeProgram('Stake11111111111111111111111111111111111111')).toBe(true);
    });

    it('should return true for Jito Staking', () => {
      expect(isStakeProgram('Jito4APyf642JPZPx3hGc6WWJ8zPKtRbRs4P815Awbb')).toBe(true);
    });

    it('should return true for Sanctum', () => {
      expect(isStakeProgram('SP12tWFxD9oJsVWNavTTBZvMbA6gkAmxtVgxdqvyvhY')).toBe(true);
    });

    it('should return false for DEX programs', () => {
      expect(isStakeProgram('JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4')).toBe(false);
    });
  });

  describe('isTokenProgram', () => {
    it('should return true for Token Program', () => {
      expect(isTokenProgram('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA')).toBe(true);
    });

    it('should return true for Token-2022', () => {
      expect(isTokenProgram('TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb')).toBe(true);
    });

    it('should return true for ATA Program', () => {
      expect(isTokenProgram('ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL')).toBe(true);
    });

    it('should return false for System Program', () => {
      expect(isTokenProgram('11111111111111111111111111111111')).toBe(false);
    });
  });

  describe('getProgramsByCategory', () => {
    it('should return all DEX programs', () => {
      const dexPrograms = getProgramsByCategory('dex');
      
      expect(dexPrograms.length).toBeGreaterThan(0);
      expect(dexPrograms.every(p => p.category === 'dex')).toBe(true);
    });

    it('should return all NFT programs', () => {
      const nftPrograms = getProgramsByCategory('nft');
      
      expect(nftPrograms.length).toBeGreaterThan(0);
      expect(nftPrograms.every(p => p.category === 'nft')).toBe(true);
    });

    it('should return all stake programs', () => {
      const stakePrograms = getProgramsByCategory('stake');
      
      expect(stakePrograms.length).toBeGreaterThan(0);
      expect(stakePrograms.every(p => p.category === 'stake')).toBe(true);
    });
  });

  describe('getMintInfo', () => {
    it('should return info for USDC', () => {
      const info = getMintInfo('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v');
      
      expect(info).toBeDefined();
      expect(info?.symbol).toBe('USDC');
      expect(info?.decimals).toBe(6);
    });

    it('should return info for USDT', () => {
      const info = getMintInfo('Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB');
      
      expect(info).toBeDefined();
      expect(info?.symbol).toBe('USDT');
      expect(info?.decimals).toBe(6);
    });

    it('should return info for wrapped SOL', () => {
      const info = getMintInfo('So11111111111111111111111111111111111111112');
      
      expect(info).toBeDefined();
      expect(info?.symbol).toBe('SOL');
      expect(info?.decimals).toBe(9);
    });

    it('should return info for mSOL', () => {
      const info = getMintInfo('mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So');
      
      expect(info).toBeDefined();
      expect(info?.symbol).toBe('mSOL');
      expect(info?.decimals).toBe(9);
    });

    it('should return info for JitoSOL', () => {
      const info = getMintInfo('J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn');
      
      expect(info).toBeDefined();
      expect(info?.symbol).toBe('JitoSOL');
      expect(info?.decimals).toBe(9);
    });

    it('should return info for BONK', () => {
      const info = getMintInfo('DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263');
      
      expect(info).toBeDefined();
      expect(info?.symbol).toBe('BONK');
      expect(info?.decimals).toBe(5);
    });

    it('should return undefined for unknown mint', () => {
      const info = getMintInfo('UnknownMint11111111111111111111111111111111');
      
      expect(info).toBeUndefined();
    });
  });

  describe('ALL_KNOWN_PROGRAMS', () => {
    it('should contain all DEX programs', () => {
      for (const id of Object.keys(DEX_PROGRAMS)) {
        expect(ALL_KNOWN_PROGRAMS[id]).toBeDefined();
      }
    });

    it('should contain all NFT programs', () => {
      for (const id of Object.keys(NFT_PROGRAMS)) {
        expect(ALL_KNOWN_PROGRAMS[id]).toBeDefined();
      }
    });

    it('should contain all Token programs', () => {
      for (const id of Object.keys(TOKEN_PROGRAMS)) {
        expect(ALL_KNOWN_PROGRAMS[id]).toBeDefined();
      }
    });

    it('should have valid program structure', () => {
      for (const [id, program] of Object.entries(ALL_KNOWN_PROGRAMS)) {
        expect(program.id).toBe(id);
        expect(program.name).toBeTruthy();
        expect(['dex', 'nft', 'defi', 'stake', 'system', 'token', 'other']).toContain(program.category);
      }
    });
  });
});
