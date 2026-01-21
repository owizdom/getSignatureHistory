/**
 * getSignatureHistory
 * 
 * Enhanced Helius RPC method that bridges the gap between
 * lightweight getSignaturesForAddress and heavy getTransactionsForAddress.
 * 
 * @example
 * ```typescript
 * import { SignatureHistory } from 'helius-signature-history';
 * 
 * const history = new SignatureHistory({
 *   apiKey: 'your-helius-api-key',
 * });
 * 
 * // Get signatures with program filtering
 * const result = await history.getSignatureHistoryForAddress(
 *   'DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK',
 *   {
 *     limit: 100,
 *     detailLevel: 'enriched',
 *     filters: {
 *       programs: ['JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4'], // Jupiter
 *       status: 'succeeded',
 *     },
 *   }
 * );
 * 
 * for (const sig of result.signatures) {
 *   console.log(`${sig.signature}: ${sig.enriched?.description}`);
 * }
 * ```
 * 
 * @packageDocumentation
 */

// Main class
export { SignatureHistory } from './signatureHistory';

// Types
export {
  // Config
  SignatureHistoryConfig,
  
  // Request types
  SignatureHistoryRequest,
  SignatureHistoryOptions,
  SignatureHistoryFilters,
  RangeFilter,
  
  // Response types
  SignatureHistoryResponse,
  SignatureEntry,
  EnrichedMetadata,
  TokenChange,
  SolChange,
  
  // Enums and unions
  TransactionType,
  TransactionStatus,
  DetailLevel,
  SortOrder,
  
  // Errors
  SignatureHistoryError,
  SignatureHistoryErrorCode,
  
  // Utility types
  KnownProgram,
} from './types/signatureHistory';

// Utilities
export {
  // Transaction classifier
  classifyTransaction,
  generateDescription,
  ClassificationResult,
  TransactionForClassification,
  
  // Known programs
  getProgramInfo,
  getProgramName,
  getMintInfo,
  isDexProgram,
  isNftProgram,
  isStakeProgram,
  isTokenProgram,
  getProgramsByCategory,
  
  // Program constants
  ALL_KNOWN_PROGRAMS,
  SYSTEM_PROGRAMS,
  TOKEN_PROGRAMS,
  DEX_PROGRAMS,
  NFT_PROGRAMS,
  DEFI_PROGRAMS,
  KNOWN_MINTS,
} from './utils';
