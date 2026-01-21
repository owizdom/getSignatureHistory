/**
 * getSignatureHistory
 * 
 * Enhanced Helius RPC method that bridges the gap between
 * lightweight getSignaturesForAddress and heavy getTransactionsForAddress.
 * 
 * Key features:
 * - Program/token filtering (not available in native APIs)
 * - Transaction type classification
 * - Lightweight enriched metadata option
 * - Cost-efficient for common wallet/dashboard use cases
 */

import {
  SignatureHistoryConfig,
  SignatureHistoryOptions,
  SignatureHistoryResponse,
  SignatureHistoryFilters,
  SignatureEntry,
  EnrichedMetadata,
  TokenChange,
  SolChange,
  DetailLevel,
  SignatureHistoryError,
  SignatureHistoryErrorCode,
} from './types/signatureHistory';

import {
  classifyTransaction,
  generateDescription,
  TransactionForClassification,
} from './utils/txClassifier';

import {
  getProgramInfo,
  getProgramName,
  getMintInfo,
  ALL_KNOWN_PROGRAMS,
} from './utils/knownPrograms';

/**
 * Raw transaction data from Helius getTransactionsForAddress
 */
interface HeliusTransaction {
  signature: string;
  slot: number;
  blockTime: number | null;
  confirmationStatus: string;
  err: Record<string, unknown> | null;
  memo?: string;
  transaction?: {
    message: {
      accountKeys: Array<{ pubkey: string; signer: boolean; writable: boolean }>;
      instructions: Array<{
        programIdIndex: number;
        accounts: number[];
        data: string;
      }>;
      recentBlockhash: string;
    };
    signatures: string[];
  };
  meta?: {
    fee: number;
    preBalances: number[];
    postBalances: number[];
    preTokenBalances?: Array<{
      accountIndex: number;
      mint: string;
      uiTokenAmount: {
        amount: string;
        decimals: number;
        uiAmount: number | null;
      };
      owner?: string;
    }>;
    postTokenBalances?: Array<{
      accountIndex: number;
      mint: string;
      uiTokenAmount: {
        amount: string;
        decimals: number;
        uiAmount: number | null;
      };
      owner?: string;
    }>;
    logMessages?: string[];
    innerInstructions?: unknown[];
  };
}

/**
 * Response from Helius getTransactionsForAddress
 */
interface HeliusGetTransactionsResponse {
  transactions: HeliusTransaction[];
  paginationToken?: string;
}

/**
 * Response from standard getSignaturesForAddress
 */
interface StandardSignature {
  signature: string;
  slot: number;
  blockTime: number | null;
  confirmationStatus: string;
  err: Record<string, unknown> | null;
  memo: string | null;
}

/**
 * Main SignatureHistory class
 * 
 * Provides enhanced signature history queries with filtering and enrichment
 */
export class SignatureHistory {
  private config: Required<SignatureHistoryConfig>;
  private baseUrl: string;

  constructor(config: SignatureHistoryConfig) {
    this.config = {
      apiKey: config.apiKey,
      cluster: config.cluster ?? 'mainnet-beta',
      rpcUrl: config.rpcUrl ?? this.getDefaultRpcUrl(config.apiKey, config.cluster ?? 'mainnet-beta'),
      timeout: config.timeout ?? 30000,
      debug: config.debug ?? false,
    };
    this.baseUrl = this.config.rpcUrl;
  }

  /**
   * Get the default Helius RPC URL
   */
  private getDefaultRpcUrl(apiKey: string, cluster: string): string {
    const subdomain = cluster === 'devnet' ? 'devnet' : 'mainnet';
    return `https://${subdomain}.helius-rpc.com/?api-key=${apiKey}`;
  }

  /**
   * Log debug messages if debug mode is enabled
   */
  private log(...args: unknown[]): void {
    if (this.config.debug) {
      console.log('[SignatureHistory]', ...args);
    }
  }

  /**
   * Make an RPC request to Helius
   */
  private async rpcRequest<T>(method: string, params: unknown[]): Promise<T> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.config.timeout);

    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: Date.now(),
          method,
          params,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new SignatureHistoryError(
          SignatureHistoryErrorCode.RPC_ERROR,
          `RPC request failed: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json() as { error?: { message?: string }; result: T };
      
      if (data.error) {
        throw new SignatureHistoryError(
          SignatureHistoryErrorCode.RPC_ERROR,
          data.error.message ?? 'RPC error',
          data.error
        );
      }

      return data.result;
    } catch (error) {
      if (error instanceof SignatureHistoryError) throw error;
      if ((error as Error).name === 'AbortError') {
        throw new SignatureHistoryError(
          SignatureHistoryErrorCode.TIMEOUT,
          'Request timed out'
        );
      }
      throw new SignatureHistoryError(
        SignatureHistoryErrorCode.RPC_ERROR,
        `RPC request failed: ${(error as Error).message}`,
        error
      );
    } finally {
      clearTimeout(timeout);
    }
  }

  /**
   * Get signature history for an address with filtering and enrichment
   * 
   * @param address - The Solana address to query
   * @param options - Query options including filters and detail level
   * @returns Promise<SignatureHistoryResponse>
   */
  async getSignatureHistoryForAddress(
    address: string,
    options: SignatureHistoryOptions = {}
  ): Promise<SignatureHistoryResponse> {
    const startTime = Date.now();
    
    // Validate address
    if (!this.isValidSolanaAddress(address)) {
      throw new SignatureHistoryError(
        SignatureHistoryErrorCode.INVALID_ADDRESS,
        `Invalid Solana address: ${address}`
      );
    }

    // Set defaults
    const limit = Math.min(options.limit ?? 100, 1000);
    const detailLevel = options.detailLevel ?? 'signatures';
    const filters = options.filters ?? {};

    this.log(`Querying signatures for ${address} with limit=${limit}, detailLevel=${detailLevel}`);

    // Determine which API to use based on detail level and filters
    const needsFullData = detailLevel !== 'signatures' || 
                          filters.programs?.length || 
                          filters.tokenMints?.length;

    let signatures: SignatureEntry[];
    let paginationToken: string | undefined;
    let hasMore: boolean;

    if (needsFullData) {
      // Use getTransactionsForAddress for full data access
      const result = await this.fetchWithTransactionsApi(address, options, limit);
      signatures = result.signatures;
      paginationToken = result.paginationToken;
      hasMore = result.hasMore;
    } else {
      // Use standard getSignaturesForAddress for lightweight queries
      const result = await this.fetchWithSignaturesApi(address, options, limit);
      signatures = result.signatures;
      paginationToken = result.paginationToken;
      hasMore = result.hasMore;
    }

    const processingTimeMs = Date.now() - startTime;
    this.log(`Returned ${signatures.length} signatures in ${processingTimeMs}ms`);

    return {
      signatures,
      paginationToken,
      hasMore,
      meta: {
        address,
        appliedFilters: filters,
        detailLevel,
        returnedCount: signatures.length,
        processingTimeMs,
      },
    };
  }

  /**
   * Fetch signatures using the standard getSignaturesForAddress API
   */
  private async fetchWithSignaturesApi(
    address: string,
    options: SignatureHistoryOptions,
    limit: number
  ): Promise<{ signatures: SignatureEntry[]; paginationToken?: string; hasMore: boolean }> {
    const params: Record<string, unknown> = {
      limit,
      commitment: options.commitment ?? 'finalized',
    };

    // Handle pagination
    if (options.paginationToken) {
      params.before = options.paginationToken;
    }

    const result = await this.rpcRequest<StandardSignature[]>(
      'getSignaturesForAddress',
      [address, params]
    );

    const signatures: SignatureEntry[] = result.map(sig => ({
      signature: sig.signature,
      slot: sig.slot,
      blockTime: sig.blockTime,
      err: sig.err,
      confirmationStatus: sig.confirmationStatus as 'processed' | 'confirmed' | 'finalized',
      memo: sig.memo ?? undefined,
    }));

    // Apply client-side filters (status, time)
    const filtered = this.applyClientSideFilters(signatures, options.filters);

    // Determine pagination token (last signature)
    const lastSig = result[result.length - 1];
    const paginationToken = lastSig?.signature;

    return {
      signatures: filtered,
      paginationToken,
      hasMore: result.length === limit,
    };
  }

  /**
   * Fetch data using Helius getTransactionsForAddress API
   */
  private async fetchWithTransactionsApi(
    address: string,
    options: SignatureHistoryOptions,
    limit: number
  ): Promise<{ signatures: SignatureEntry[]; paginationToken?: string; hasMore: boolean }> {
    const detailLevel = options.detailLevel ?? 'signatures';
    const filters = options.filters ?? {};

    // Build request params for getTransactionsForAddress
    const params: Record<string, unknown> = {
      limit: Math.min(limit, detailLevel === 'full' ? 100 : 1000),
      commitment: options.commitment ?? 'finalized',
    };

    // Add pagination token
    if (options.paginationToken) {
      params.paginationToken = options.paginationToken;
    }

    // Add sort order
    if (options.sortOrder) {
      params.sortOrder = options.sortOrder;
    }

    // Add time-based filters
    if (filters.blockTime) {
      params.blockTime = {};
      if (filters.blockTime.gte !== undefined) {
        (params.blockTime as Record<string, unknown>).gte = filters.blockTime.gte;
      }
      if (filters.blockTime.lte !== undefined) {
        (params.blockTime as Record<string, unknown>).lte = filters.blockTime.lte;
      }
    }

    // Add slot filters
    if (filters.slot) {
      params.slot = {};
      if (filters.slot.gte !== undefined) {
        (params.slot as Record<string, unknown>).gte = filters.slot.gte;
      }
      if (filters.slot.lte !== undefined) {
        (params.slot as Record<string, unknown>).lte = filters.slot.lte;
      }
    }

    // Add status filter
    if (filters.status && filters.status !== 'all') {
      params.transactionStatus = filters.status;
    }

    // Request full transaction data if needed for enrichment or program/token filtering
    const needsFullTransaction = detailLevel !== 'signatures' || 
                                  filters.programs?.length || 
                                  filters.tokenMints?.length;
    
    if (needsFullTransaction) {
      params.transactionDetails = 'full';
    }

    this.log('Calling getTransactionsForAddress with params:', params);

    const result = await this.rpcRequest<HeliusGetTransactionsResponse>(
      'getTransactionsForAddress',
      [address, params]
    );

    // Process and filter transactions
    let signatures: SignatureEntry[] = [];

    for (const tx of result.transactions) {
      // Apply program filter
      if (filters.programs?.length && tx.transaction) {
        const accountKeys = tx.transaction.message.accountKeys.map(k => k.pubkey);
        const txPrograms = tx.transaction.message.instructions
          .map(ix => accountKeys[ix.programIdIndex])
          .filter(Boolean);
        
        const matchesProgram = filters.programs.some(p => txPrograms.includes(p));
        if (!matchesProgram) continue;
      }

      // Apply token mint filter
      if (filters.tokenMints?.length && tx.meta) {
        const allBalances = [
          ...(tx.meta.preTokenBalances ?? []),
          ...(tx.meta.postTokenBalances ?? []),
        ];
        const txMints = [...new Set(allBalances.map(b => b.mint))];
        
        const matchesMint = filters.tokenMints.some(m => txMints.includes(m));
        if (!matchesMint) continue;
      }

      // Build signature entry
      const entry: SignatureEntry = {
        signature: tx.signature,
        slot: tx.slot,
        blockTime: tx.blockTime,
        err: tx.err,
        confirmationStatus: tx.confirmationStatus as 'processed' | 'confirmed' | 'finalized',
        memo: tx.memo,
      };

      // Add enriched metadata if requested
      if (detailLevel === 'enriched' || detailLevel === 'full') {
        entry.enriched = this.extractEnrichedMetadata(tx, address);
      }

      // Add full transaction data if requested
      if (detailLevel === 'full') {
        entry.transaction = tx;
      }

      signatures.push(entry);
    }

    return {
      signatures,
      paginationToken: result.paginationToken,
      hasMore: !!result.paginationToken,
    };
  }

  /**
   * Apply client-side filters to signature entries
   */
  private applyClientSideFilters(
    signatures: SignatureEntry[],
    filters?: SignatureHistoryFilters
  ): SignatureEntry[] {
    if (!filters) return signatures;

    return signatures.filter(sig => {
      // Status filter
      if (filters.status && filters.status !== 'all') {
        const succeeded = sig.err === null;
        if (filters.status === 'succeeded' && !succeeded) return false;
        if (filters.status === 'failed' && succeeded) return false;
      }

      // Time filter
      if (filters.blockTime && sig.blockTime !== null) {
        if (filters.blockTime.gte !== undefined && sig.blockTime < filters.blockTime.gte) {
          return false;
        }
        if (filters.blockTime.lte !== undefined && sig.blockTime > filters.blockTime.lte) {
          return false;
        }
      }

      // Slot filter
      if (filters.slot) {
        if (filters.slot.gte !== undefined && sig.slot < filters.slot.gte) {
          return false;
        }
        if (filters.slot.lte !== undefined && sig.slot > filters.slot.lte) {
          return false;
        }
      }

      return true;
    });
  }

  /**
   * Extract enriched metadata from a transaction
   */
  private extractEnrichedMetadata(tx: HeliusTransaction, queriedAddress: string): EnrichedMetadata {
    const accountKeys = tx.transaction?.message.accountKeys.map(k => k.pubkey) ?? [];
    
    // Get program IDs
    const programIds = tx.transaction?.message.instructions
      .map(ix => accountKeys[ix.programIdIndex])
      .filter((id): id is string => !!id) ?? [];
    
    const uniquePrograms = [...new Set(programIds)];

    // Classify transaction
    const txForClassification: TransactionForClassification = {
      programIds: uniquePrograms,
      err: tx.err,
      preTokenBalances: tx.meta?.preTokenBalances,
      postTokenBalances: tx.meta?.postTokenBalances,
      preBalances: tx.meta?.preBalances,
      postBalances: tx.meta?.postBalances,
      accountKeys,
      logMessages: tx.meta?.logMessages,
    };

    const classification = classifyTransaction(txForClassification);

    // Calculate token changes
    const tokenChanges = this.calculateTokenChanges(
      tx.meta?.preTokenBalances ?? [],
      tx.meta?.postTokenBalances ?? [],
      queriedAddress
    );

    // Calculate SOL changes
    const solChange = this.calculateSolChange(
      tx.meta?.preBalances ?? [],
      tx.meta?.postBalances ?? [],
      accountKeys,
      queriedAddress
    );

    // Get program names
    const programNames = uniquePrograms
      .map(p => getProgramInfo(p)?.name)
      .filter((n): n is string => !!n);

    // Generate description
    const description = generateDescription(
      classification,
      uniquePrograms,
      tokenChanges.map(tc => ({
        mint: tc.mint,
        symbol: tc.symbol,
        direction: tc.direction,
        uiAmount: tc.uiAmount,
      }))
    );

    // Check for priority fee
    const hasPriorityFee = uniquePrograms.includes('ComputeBudget111111111111111111111111111111');

    // Get fee payer (first signer)
    const feePayer = tx.transaction?.message.accountKeys.find(k => k.signer)?.pubkey ?? accountKeys[0] ?? '';

    return {
      txType: classification.type,
      programsInvolved: uniquePrograms,
      programNames: programNames.length > 0 ? programNames : undefined,
      tokenChanges: tokenChanges.length > 0 ? tokenChanges : undefined,
      solChange: solChange ?? undefined,
      fee: tx.meta?.fee ?? 0,
      feePayer,
      instructionCount: tx.transaction?.message.instructions.length ?? 0,
      hasPriorityFee,
      description,
    };
  }

  /**
   * Calculate token balance changes for a specific address
   */
  private calculateTokenChanges(
    preBalances: NonNullable<HeliusTransaction['meta']>['preTokenBalances'],
    postBalances: NonNullable<HeliusTransaction['meta']>['postTokenBalances'],
    address: string
  ): TokenChange[] {
    if (!preBalances || !postBalances) return [];

    const changes: TokenChange[] = [];
    const preMap = new Map<string, bigint>();
    const postMap = new Map<string, bigint>();
    const mintDecimals = new Map<string, number>();

    // Build pre-balance map for the queried address
    for (const bal of preBalances) {
      if (bal.owner === address) {
        preMap.set(bal.mint, BigInt(bal.uiTokenAmount.amount));
        mintDecimals.set(bal.mint, bal.uiTokenAmount.decimals);
      }
    }

    // Build post-balance map for the queried address
    for (const bal of postBalances) {
      if (bal.owner === address) {
        postMap.set(bal.mint, BigInt(bal.uiTokenAmount.amount));
        mintDecimals.set(bal.mint, bal.uiTokenAmount.decimals);
      }
    }

    // Find all mints
    const allMints = new Set([...preMap.keys(), ...postMap.keys()]);

    // Calculate changes
    for (const mint of allMints) {
      const pre = preMap.get(mint) ?? BigInt(0);
      const post = postMap.get(mint) ?? BigInt(0);
      const diff = post - pre;

      if (diff !== BigInt(0)) {
        const decimals = mintDecimals.get(mint) ?? 0;
        const absDiff = diff > 0 ? diff : -diff;
        const mintInfo = getMintInfo(mint);

        changes.push({
          mint,
          symbol: mintInfo?.symbol,
          amount: absDiff.toString(),
          decimals,
          direction: diff > 0 ? 'in' : 'out',
          uiAmount: Number(absDiff) / Math.pow(10, decimals),
        });
      }
    }

    return changes;
  }

  /**
   * Calculate SOL balance change for a specific address
   */
  private calculateSolChange(
    preBalances: number[],
    postBalances: number[],
    accountKeys: string[],
    address: string
  ): SolChange | null {
    const addressIndex = accountKeys.indexOf(address);
    if (addressIndex === -1) return null;

    const pre = preBalances[addressIndex] ?? 0;
    const post = postBalances[addressIndex] ?? 0;
    const diff = post - pre;

    if (diff === 0) return null;

    const absDiff = Math.abs(diff);
    return {
      lamports: absDiff.toString(),
      direction: diff > 0 ? 'in' : 'out',
      sol: absDiff / 1e9,
    };
  }

  /**
   * Validate a Solana address (basic base58 check)
   */
  private isValidSolanaAddress(address: string): boolean {
    // Basic validation: should be 32-44 characters of base58
    const base58Regex = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
    return base58Regex.test(address);
  }

  /**
   * Get all signatures for an address (auto-paginate)
   * 
   * Warning: This can be expensive for addresses with many transactions.
   * Use with caution and consider setting a maxResults limit.
   * 
   * @param address - The Solana address to query
   * @param options - Query options
   * @param maxResults - Maximum total results to fetch (default: 10000)
   */
  async getAllSignatures(
    address: string,
    options: SignatureHistoryOptions = {},
    maxResults: number = 10000
  ): Promise<SignatureEntry[]> {
    const allSignatures: SignatureEntry[] = [];
    let paginationToken: string | undefined;
    let iterations = 0;
    const maxIterations = Math.ceil(maxResults / (options.limit ?? 100));

    do {
      const result = await this.getSignatureHistoryForAddress(address, {
        ...options,
        paginationToken,
      });

      allSignatures.push(...result.signatures);
      paginationToken = result.paginationToken;
      iterations++;

      if (allSignatures.length >= maxResults) {
        this.log(`Reached maxResults limit of ${maxResults}`);
        break;
      }

      if (iterations >= maxIterations) {
        this.log(`Reached maxIterations limit of ${maxIterations}`);
        break;
      }
    } while (paginationToken);

    return allSignatures.slice(0, maxResults);
  }

  /**
   * Count signatures for an address matching filters
   * 
   * @param address - The Solana address to query
   * @param filters - Filters to apply
   */
  async countSignatures(
    address: string,
    filters?: SignatureHistoryFilters
  ): Promise<number> {
    // For a simple count, we can use signatures-only mode and paginate
    let count = 0;
    let paginationToken: string | undefined;
    const maxIterations = 100; // Safety limit
    let iterations = 0;

    do {
      const result = await this.getSignatureHistoryForAddress(address, {
        limit: 1000,
        detailLevel: 'signatures',
        filters,
        paginationToken,
      });

      count += result.signatures.length;
      paginationToken = result.paginationToken;
      iterations++;

      if (iterations >= maxIterations) {
        this.log(`Count exceeded ${maxIterations * 1000} signatures, returning partial count`);
        break;
      }
    } while (paginationToken);

    return count;
  }
}
