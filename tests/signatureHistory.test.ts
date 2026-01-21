/**
 * Tests for Signature History SDK
 * 
 * Note: These tests use mocked responses since we don't want to make
 * actual API calls during testing. Integration tests with real API
 * calls should be run separately.
 */

import {
  SignatureHistory,
  SignatureHistoryConfig,
  SignatureHistoryOptions,
  SignatureHistoryError,
  SignatureHistoryErrorCode,
} from '../src';

// Mock fetch globally
const mockFetch = jest.fn();
global.fetch = mockFetch;

describe('SignatureHistory', () => {
  const testConfig: SignatureHistoryConfig = {
    apiKey: 'test-api-key',
    cluster: 'mainnet-beta',
  };

  let signatureHistory: SignatureHistory;

  beforeEach(() => {
    signatureHistory = new SignatureHistory(testConfig);
    mockFetch.mockReset();
  });

  describe('constructor', () => {
    it('should create instance with minimal config', () => {
      const instance = new SignatureHistory({ apiKey: 'test-key' });
      expect(instance).toBeInstanceOf(SignatureHistory);
    });

    it('should create instance with full config', () => {
      const instance = new SignatureHistory({
        apiKey: 'test-key',
        cluster: 'devnet',
        timeout: 60000,
        debug: true,
      });
      expect(instance).toBeInstanceOf(SignatureHistory);
    });
  });

  describe('getSignatureHistoryForAddress', () => {
    const validAddress = 'DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK';

    it('should throw error for invalid address', async () => {
      await expect(
        signatureHistory.getSignatureHistoryForAddress('invalid-address')
      ).rejects.toThrow(SignatureHistoryError);

      await expect(
        signatureHistory.getSignatureHistoryForAddress('invalid-address')
      ).rejects.toMatchObject({
        code: SignatureHistoryErrorCode.INVALID_ADDRESS,
      });
    });

    it('should fetch signatures with default options', async () => {
      const mockResponse = {
        jsonrpc: '2.0',
        id: 1,
        result: [
          {
            signature: 'sig1',
            slot: 123456789,
            blockTime: 1700000000,
            confirmationStatus: 'finalized',
            err: null,
            memo: null,
          },
          {
            signature: 'sig2',
            slot: 123456790,
            blockTime: 1700000001,
            confirmationStatus: 'finalized',
            err: null,
            memo: null,
          },
        ],
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await signatureHistory.getSignatureHistoryForAddress(validAddress);

      expect(result.signatures).toHaveLength(2);
      expect(result.signatures[0].signature).toBe('sig1');
      expect(result.signatures[1].signature).toBe('sig2');
      expect(result.meta.address).toBe(validAddress);
      expect(result.meta.detailLevel).toBe('signatures');
    });

    it('should apply status filter', async () => {
      const mockResponse = {
        jsonrpc: '2.0',
        id: 1,
        result: [
          {
            signature: 'sig1',
            slot: 123456789,
            blockTime: 1700000000,
            confirmationStatus: 'finalized',
            err: null,
            memo: null,
          },
          {
            signature: 'sig2',
            slot: 123456790,
            blockTime: 1700000001,
            confirmationStatus: 'finalized',
            err: { InstructionError: [0, 'SomeError'] },
            memo: null,
          },
        ],
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await signatureHistory.getSignatureHistoryForAddress(validAddress, {
        filters: {
          status: 'succeeded',
        },
      });

      // Only the successful signature should be returned
      expect(result.signatures).toHaveLength(1);
      expect(result.signatures[0].signature).toBe('sig1');
      expect(result.signatures[0].err).toBeNull();
    });

    it('should apply time range filter', async () => {
      const mockResponse = {
        jsonrpc: '2.0',
        id: 1,
        result: [
          {
            signature: 'sig1',
            slot: 123456789,
            blockTime: 1700000000,
            confirmationStatus: 'finalized',
            err: null,
            memo: null,
          },
          {
            signature: 'sig2',
            slot: 123456790,
            blockTime: 1705000000,
            confirmationStatus: 'finalized',
            err: null,
            memo: null,
          },
        ],
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await signatureHistory.getSignatureHistoryForAddress(validAddress, {
        filters: {
          blockTime: {
            gte: 1704000000,
            lte: 1706000000,
          },
        },
      });

      // Only sig2 should match the time filter
      expect(result.signatures).toHaveLength(1);
      expect(result.signatures[0].signature).toBe('sig2');
    });

    it('should use getTransactionsForAddress for program filtering', async () => {
      const mockResponse = {
        jsonrpc: '2.0',
        id: 1,
        result: {
          transactions: [
            {
              signature: 'swap-sig',
              slot: 123456789,
              blockTime: 1700000000,
              confirmationStatus: 'finalized',
              err: null,
              transaction: {
                message: {
                  accountKeys: [
                    { pubkey: 'JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4', signer: false, writable: false },
                    { pubkey: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA', signer: false, writable: false },
                  ],
                  instructions: [
                    { programIdIndex: 0, accounts: [], data: '' },
                  ],
                  recentBlockhash: 'hash',
                },
                signatures: ['swap-sig'],
              },
              meta: {
                fee: 5000,
                preBalances: [1000000000],
                postBalances: [999995000],
                preTokenBalances: [],
                postTokenBalances: [],
              },
            },
          ],
          paginationToken: undefined,
        },
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await signatureHistory.getSignatureHistoryForAddress(validAddress, {
        filters: {
          programs: ['JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4'],
        },
      });

      // Should use getTransactionsForAddress method
      const requestBody = JSON.parse(mockFetch.mock.calls[0][1].body);
      expect(requestBody.method).toBe('getTransactionsForAddress');
    });

    it('should fetch enriched metadata when requested', async () => {
      const mockResponse = {
        jsonrpc: '2.0',
        id: 1,
        result: {
          transactions: [
            {
              signature: 'swap-sig',
              slot: 123456789,
              blockTime: 1700000000,
              confirmationStatus: 'finalized',
              err: null,
              transaction: {
                message: {
                  accountKeys: [
                    { pubkey: validAddress, signer: true, writable: true },
                    { pubkey: 'JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4', signer: false, writable: false },
                    { pubkey: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA', signer: false, writable: false },
                  ],
                  instructions: [
                    { programIdIndex: 1, accounts: [], data: '' },
                  ],
                  recentBlockhash: 'hash',
                },
                signatures: ['swap-sig'],
              },
              meta: {
                fee: 5000,
                preBalances: [1000000000, 0, 0],
                postBalances: [999995000, 0, 0],
                preTokenBalances: [
                  {
                    accountIndex: 0,
                    mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
                    uiTokenAmount: { amount: '1000000', decimals: 6, uiAmount: 1 },
                    owner: validAddress,
                  },
                ],
                postTokenBalances: [
                  {
                    accountIndex: 0,
                    mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
                    uiTokenAmount: { amount: '0', decimals: 6, uiAmount: 0 },
                    owner: validAddress,
                  },
                ],
                logMessages: ['Program JUP log: swap'],
              },
            },
          ],
          paginationToken: undefined,
        },
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await signatureHistory.getSignatureHistoryForAddress(validAddress, {
        detailLevel: 'enriched',
      });

      expect(result.signatures[0].enriched).toBeDefined();
      expect(result.signatures[0].enriched?.txType).toBe('swap');
      expect(result.signatures[0].enriched?.programsInvolved).toContain('JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4');
      expect(result.signatures[0].enriched?.fee).toBe(5000);
    });

    it('should handle RPC errors', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          jsonrpc: '2.0',
          id: 1,
          error: {
            code: -32600,
            message: 'Invalid Request',
          },
        }),
      });

      await expect(
        signatureHistory.getSignatureHistoryForAddress(validAddress)
      ).rejects.toThrow(SignatureHistoryError);
    });

    it('should handle network errors', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      await expect(
        signatureHistory.getSignatureHistoryForAddress(validAddress)
      ).rejects.toThrow(SignatureHistoryError);
    });

    it('should handle HTTP errors', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      });

      await expect(
        signatureHistory.getSignatureHistoryForAddress(validAddress)
      ).rejects.toThrow(SignatureHistoryError);
    });
  });

  describe('countSignatures', () => {
    const validAddress = 'DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK';

    it('should count signatures correctly', async () => {
      // First page
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          jsonrpc: '2.0',
          id: 1,
          result: Array(100).fill({
            signature: 'sig',
            slot: 123456789,
            blockTime: 1700000000,
            confirmationStatus: 'finalized',
            err: null,
            memo: null,
          }),
        }),
      });

      // Second page (empty, no more results)
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          jsonrpc: '2.0',
          id: 1,
          result: [],
        }),
      });

      const count = await signatureHistory.countSignatures(validAddress);

      expect(count).toBe(100);
    });
  });

  describe('pagination', () => {
    const validAddress = 'DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK';

    it('should return pagination token when more results available', async () => {
      const signatures = Array(100).fill(null).map((_, i) => ({
        signature: `sig${i}`,
        slot: 123456789 + i,
        blockTime: 1700000000 + i,
        confirmationStatus: 'finalized',
        err: null,
        memo: null,
      }));

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          jsonrpc: '2.0',
          id: 1,
          result: signatures,
        }),
      });

      const result = await signatureHistory.getSignatureHistoryForAddress(validAddress, {
        limit: 100,
      });

      expect(result.hasMore).toBe(true);
      expect(result.paginationToken).toBeDefined();
    });

    it('should use pagination token in subsequent requests', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          jsonrpc: '2.0',
          id: 1,
          result: [
            {
              signature: 'sig1',
              slot: 123456789,
              blockTime: 1700000000,
              confirmationStatus: 'finalized',
              err: null,
              memo: null,
            },
          ],
        }),
      });

      await signatureHistory.getSignatureHistoryForAddress(validAddress, {
        paginationToken: 'some-previous-signature',
      });

      const requestBody = JSON.parse(mockFetch.mock.calls[0][1].body);
      expect(requestBody.params[1].before).toBe('some-previous-signature');
    });
  });

  describe('address validation', () => {
    it('should accept valid base58 addresses', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          jsonrpc: '2.0',
          id: 1,
          result: [],
        }),
      });

      // This should not throw
      const result = await signatureHistory.getSignatureHistoryForAddress(
        'DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK'
      );
      expect(result.signatures).toHaveLength(0);
    });

    it('should reject addresses with invalid characters', async () => {
      await expect(
        signatureHistory.getSignatureHistoryForAddress('0OIl') // Contains 0, O, I, l
      ).rejects.toThrow(SignatureHistoryError);
    });

    it('should reject addresses that are too short', async () => {
      await expect(
        signatureHistory.getSignatureHistoryForAddress('short')
      ).rejects.toThrow(SignatureHistoryError);
    });

    it('should reject addresses that are too long', async () => {
      await expect(
        signatureHistory.getSignatureHistoryForAddress('a'.repeat(50))
      ).rejects.toThrow(SignatureHistoryError);
    });
  });
});
