// Mock execution verifier that checks a proof shape and strategy hash presence
import { verifyMockProof } from '../services/zk';
import { getStrategyMeta } from './registry';

export interface VerificationRecord {
  proof: string;
  strategyHash: string;
  verifiedAt: number;
  valid: boolean;
}

const records: VerificationRecord[] = [];

export function submitProof(strategyHash: string, proof: string): VerificationRecord {
  const meta = getStrategyMeta(strategyHash);
  const valid = !!meta && verifyMockProof(proof);
  const rec: VerificationRecord = { proof, strategyHash, verifiedAt: Date.now(), valid };
  records.push(rec);
  return rec;
}

export function listProofs(){ return records.slice().reverse(); }
