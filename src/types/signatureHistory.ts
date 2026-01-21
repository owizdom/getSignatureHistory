/**
 * Helius Enhanced Signature History Types
 * 
 * These types define the request/response structures for the new
 * getSignatureHistoryForAddress API that bridges the gap between
 * lightweight getSignaturesForAddress and heavy getTransactionsForAddress.
 */

// ============================================================================
// Common Types
// ============================================================================

/**
 * Range filter for numeric values (slots, timestamps)
 */
export interface RangeFilter {
  /** Greater than or equal to */
  gte?: number;
  /** Less than or equal to */
  lte?: number;
}

/**
 * Transaction status filter options
 */
export type TransactionStatus = 'succeeded' | 'failed' | 'all';

/**
 * Detail level for response data
 * - 'signatures': Minimal data, just signatures and basic metadata
 * - 'enriched': Includes transaction type hints, programs involved, token changes
 * - 'full': Complete transaction data (delegates to getTransactionsForAddress)
 */
export type DetailLevel = 'signatures' | 'enriched' | 'full';

/**
 * Sort order for results
 */
export type SortOrder = 'asc' | 'desc';

/**
 * Transaction type classification
 */
export type TransactionType = 
  | 'transfer'      // SOL or SPL token transfer
  | 'swap'          // DEX swap (Jupiter, Raydium, Orca, etc.)
  | 'stake'         // Staking operations
  | 'nft'           // NFT mint, transfer, or marketplace action
  | 'program_call'  // Generic program interaction
  | 'vote'          // Validator vote transaction
  | 'create_account'// Account creation
  | 'close_account' // Account closure
  | 'unknown';      // Unclassified

// ============================================================================
// Request Types
// ============================================================================

/**
 * Filter options for signature history queries
 */
export interface SignatureHistoryFilters {
  /**
   * Filter by block time range (Unix timestamp in seconds)
   * Example: { gte: 1700000000, lte: 1705000000 }
   */
  blockTime?: RangeFilter;

  /**
   * Filter by slot range
   * Example: { gte: 200000000, lte: 250000000 }
   */
  slot?: RangeFilter;

  /**
   * Filter by transaction status
   * @default 'all'
   */
  status?: TransactionStatus;

  /**
   * Filter by program IDs involved in the transaction
   * Only returns signatures where at least one of these programs was invoked
   * Example: ['JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4'] // Jupiter
   */
  programs?: string[];

  /**
   * Filter by SPL token mints involved in the transaction
   * Only returns signatures where the specified token(s) were transferred
   * Example: ['EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'] // USDC
   */
  tokenMints?: string[];
}

/**
 * Options for signature history request
 */
export interface SignatureHistoryOptions {
  /**
   * Maximum number of signatures to return
   * @default 100
   * @max 1000
   */
  limit?: number;

  /**
   * Sort order for results
   * @default 'desc' (newest first)
   */
  sortOrder?: SortOrder;

  /**
   * Pagination token from previous response
   * Use this to fetch the next page of results
   */
  paginationToken?: string;

  /**
   * Filters to apply to the query
   */
  filters?: SignatureHistoryFilters;

  /**
   * Level of detail to include in response
   * @default 'signatures'
   */
  detailLevel?: DetailLevel;

  /**
   * Commitment level for the query
   * @default 'finalized'
   */
  commitment?: 'confirmed' | 'finalized';
}

/**
 * Complete request structure for getSignatureHistoryForAddress
 */
export interface SignatureHistoryRequest {
  /** The Solana address to query (wallet, program, token account, etc.) */
  address: string;
  /** Query options */
  options?: SignatureHistoryOptions;
}

// ============================================================================
// Response Types
// ============================================================================

/**
 * Token change information for enriched responses
 */
export interface TokenChange {
  /** Token mint address */
  mint: string;
  /** Token symbol (if available) */
  symbol?: string;
  /** Amount changed (as string to preserve precision) */
  amount: string;
  /** Decimal places for the token */
  decimals: number;
  /** Direction of the change relative to the queried address */
  direction: 'in' | 'out';
  /** UI-friendly formatted amount */
  uiAmount?: number;
}

/**
 * SOL balance change information
 */
export interface SolChange {
  /** Amount in lamports */
  lamports: string;
  /** Direction of the change */
  direction: 'in' | 'out';
  /** UI-friendly amount in SOL */
  sol: number;
}

/**
 * Enriched metadata for a signature (when detailLevel is 'enriched')
 */
export interface EnrichedMetadata {
  /** Classified transaction type */
  txType: TransactionType;

  /** List of program IDs invoked in this transaction */
  programsInvolved: string[];

  /** Human-readable program names (if known) */
  programNames?: string[];

  /** Token balance changes for the queried address */
  tokenChanges?: TokenChange[];

  /** SOL balance change for the queried address */
  solChange?: SolChange;

  /** Transaction fee in lamports */
  fee: number;

  /** Fee payer address */
  feePayer: string;

  /** Number of instructions in the transaction */
  instructionCount: number;

  /** Whether this transaction involves a compute budget instruction */
  hasPriorityFee: boolean;

  /** Brief description of what happened */
  description?: string;
}

/**
 * Individual signature entry in the response
 */
export interface SignatureEntry {
  /** Transaction signature (base58 encoded) */
  signature: string;

  /** Slot number when the transaction was processed */
  slot: number;

  /** Unix timestamp of the block (null if not available) */
  blockTime: number | null;

  /** Error object if transaction failed, null if succeeded */
  err: Record<string, unknown> | null;

  /** Confirmation status of the transaction */
  confirmationStatus: 'processed' | 'confirmed' | 'finalized';

  /** Memo data if present in the transaction */
  memo?: string;

  /**
   * Enriched metadata (only present when detailLevel is 'enriched' or 'full')
   */
  enriched?: EnrichedMetadata;

  /**
   * Full transaction data (only present when detailLevel is 'full')
   * This matches the structure from getTransactionsForAddress
   */
  transaction?: unknown;
}

/**
 * Response from getSignatureHistoryForAddress
 */
export interface SignatureHistoryResponse {
  /** Array of signature entries */
  signatures: SignatureEntry[];

  /**
   * Pagination token for fetching the next page
   * Undefined if there are no more results
   */
  paginationToken?: string;

  /** Whether more results are available */
  hasMore: boolean;

  /** Total count of matching signatures (approximate, may not always be available) */
  totalCount?: number;

  /** Query metadata */
  meta: {
    /** Address that was queried */
    address: string;
    /** Filters that were applied */
    appliedFilters: SignatureHistoryFilters;
    /** Detail level of the response */
    detailLevel: DetailLevel;
    /** Number of signatures returned in this response */
    returnedCount: number;
    /** Processing time in milliseconds */
    processingTimeMs: number;
  };
}

// ============================================================================
// Error Types
// ============================================================================

/**
 * Error codes specific to signature history operations
 */
export enum SignatureHistoryErrorCode {
  INVALID_ADDRESS = 'INVALID_ADDRESS',
  INVALID_PROGRAM_ID = 'INVALID_PROGRAM_ID',
  INVALID_MINT = 'INVALID_MINT',
  INVALID_PAGINATION_TOKEN = 'INVALID_PAGINATION_TOKEN',
  RATE_LIMITED = 'RATE_LIMITED',
  TIMEOUT = 'TIMEOUT',
  RPC_ERROR = 'RPC_ERROR',
  ENRICHMENT_FAILED = 'ENRICHMENT_FAILED',
}

/**
 * Custom error for signature history operations
 */
export class SignatureHistoryError extends Error {
  constructor(
    public code: SignatureHistoryErrorCode,
    message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'SignatureHistoryError';
  }
}

// ============================================================================
// Utility Types
// ============================================================================

/**
 * Known program IDs for transaction classification
 */
export interface KnownProgram {
  id: string;
  name: string;
  category: 'dex' | 'nft' | 'defi' | 'stake' | 'system' | 'token' | 'other';
}

/**
 * Configuration for the SignatureHistory class
 */
export interface SignatureHistoryConfig {
  /** Helius API key */
  apiKey: string;
  /** Cluster to use */
  cluster?: 'mainnet-beta' | 'devnet';
  /** Custom RPC URL (optional, uses Helius by default) */
  rpcUrl?: string;
  /** Request timeout in milliseconds */
  timeout?: number;
  /** Enable debug logging */
  debug?: boolean;
}
