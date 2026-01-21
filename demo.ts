/**
 * getSignatureHistory - Side by Side Comparison
 */

import { classifyTransaction, generateDescription } from './src/utils/txClassifier';
import { getProgramName } from './src/utils/knownPrograms';

const HELIUS_RPC = `https://mainnet.helius-rpc.com/?api-key=a76ad86d-5ef0-4e4a-bba1-a19ad7d80bf7`;
const TEST_WALLET = 'CyZuD7RPDcrqCGbNvLCyqk6Py9cEZTKmNKujfPi3ynDd';

interface Signature { signature: string; slot: number; blockTime: number | null; err: unknown; }
interface ParsedTx {
  transaction: { message: { accountKeys: Array<{ pubkey: string }>; instructions: Array<{ programId: string }> } };
  meta: { preTokenBalances?: Array<{ accountIndex: number; mint: string; uiTokenAmount: { amount: string; decimals: number; uiAmount: number | null }; owner?: string }>; 
         postTokenBalances?: Array<{ accountIndex: number; mint: string; uiTokenAmount: { amount: string; decimals: number; uiAmount: number | null }; owner?: string }>;
         logMessages?: string[]; preBalances?: number[]; postBalances?: number[] };
}

async function rpc<T>(method: string, params: unknown[]): Promise<T> {
  const res = await fetch(HELIUS_RPC, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  const data = await res.json() as { result: T };
  return data.result;
}

function pad(str: string, len: number): string {
  return str.length >= len ? str.slice(0, len) : str + ' '.repeat(len - str.length);
}

async function main() {
  console.log('\n');
  console.log('  ╔═══════════════════════════════════════════════════════════════════════╗');
  console.log('  ║            getSignatureHistory - SIDE BY SIDE COMPARISON                 ║');
  console.log('  ╚═══════════════════════════════════════════════════════════════════════╝\n');
  
  const sigs = await rpc<Signature[]>('getSignaturesForAddress', [TEST_WALLET, { limit: 10 }]);
  
  // ==================== OLD WAY ====================
  console.log('  ┌─────────────────────────────────────────────────────────────────────────┐');
  console.log('  │  OLD WAY: Raw getSignaturesForAddress Output                           │');
  console.log('  └─────────────────────────────────────────────────────────────────────────┘\n');
  
  console.log('  Result of getSignaturesForAddress:\n');
  console.log(`  ${pad('#', 3)} ${pad('SIGNATURE', 45)} ${pad('SLOT', 12)} ERR`);
  console.log('  ' + '-'.repeat(75));
  
  for (let i = 0; i < sigs.length; i++) {
    const s = sigs[i];
    console.log(`  ${pad(String(i+1), 3)} ${pad(s.signature.slice(0,43) + '..', 45)} ${pad(String(s.slot), 12)} ${s.err ? 'YES' : 'null'}`);
  }
  
  
  // ==================== NEW WAY ====================
  console.log('  ┌─────────────────────────────────────────────────────────────────────────┐');
  console.log('  │  NEW WAY: getSignatureHistory                                           │');
  console.log('  └─────────────────────────────────────────────────────────────────────────┘\n');
  
  console.log('  Result of getSignatureHistory:\n');
  console.log(`  ${pad('#', 3)} ${pad('SLOT', 12)} ${pad('TYPE', 15)} ${pad('CONFIDENCE', 12)} DESCRIPTION`);
  console.log('  ' + '-'.repeat(80));
  
  const stats: Record<string, number> = {};
  
  for (let i = 0; i < sigs.length; i++) {
    const sig = sigs[i];
    try {
      const tx = await rpc<ParsedTx>('getTransaction', [sig.signature, { encoding: 'jsonParsed', maxSupportedTransactionVersion: 0 }]);
      if (!tx?.transaction?.message) continue;
      
      const programIds = [...new Set(tx.transaction.message.instructions.map(ix => ix.programId).filter(Boolean))];
      const accountKeys = tx.transaction.message.accountKeys.map(k => k.pubkey);
      
      const result = classifyTransaction({
        programIds, err: null, accountKeys,
        preTokenBalances: tx.meta?.preTokenBalances,
        postTokenBalances: tx.meta?.postTokenBalances,
        logMessages: tx.meta?.logMessages,
      });
      
      const desc = generateDescription(result, programIds);
      stats[result.type] = (stats[result.type] || 0) + 1;
      
      console.log(`  ${pad(String(i+1), 3)} ${pad(String(sig.slot), 12)} ${pad(result.type.toUpperCase(), 15)} ${pad(result.confidence, 12)} ${desc}`);
      
    } catch { /* skip */ }
    await new Promise(r => setTimeout(r, 60));
  }
  
  
  
}

main().catch(console.error);
