import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { nanoid } from 'nanoid';
import { registerStrategy, computeStrategyHash } from '../contracts/registry';
import { applyStrategyExecution, getBalances, totalUSD } from '../contracts/treasuryVault';

export type StrategyCondition = {
  type: 'price' | 'volatility' | 'time';
  asset: string;
  operator: '>' | '<' | '>=' | '<=';
  value: number;
};

export type StrategyAction = {
  type: 'sell' | 'buy' | 'swap';
  asset: string;
  percent: number;
  timeframeHours: number;
  executionStyle?: 'single' | 'twap' | 'pov'; // advanced execution mode
  slices?: number; // for twap
  participationRate?: number; // for pov (% of volume)
};

export interface Strategy {
  id: string;
  name: string;
  description: string;
  conditions: StrategyCondition[];
  actions: StrategyAction[];
  status: 'proposed' | 'voting' | 'approved' | 'executing' | 'executed';
  votesFor: number;
  votesAgainst: number;
  createdAt: number;
  approvedAt?: number;
  executedAt?: number;
  executionProof?: string; // mock ZK proof hash
  frontRunSavedPct?: number; // comparison metric
  strategyHash?: string;
  signature?: string;
  relay?: { stages: { name: string; timestamp?: number }[]; complete?: boolean };
  compliance?: { requirement: string; satisfied: boolean }[];
}

export interface ExecutionLogEntry {
  id: string;
  timestamp: number;
  strategyId: string;
  message: string;
  private?: boolean;
}

interface TreasuryBreakdown { asset: string; percent: number; amountUSD: number; }

interface DAOState {
  daoName: string;
  treasuryUSD: number;
  treasury: TreasuryBreakdown[];
  strategies: Strategy[];
  executionLogs: ExecutionLogEntry[];
  priceHistory: { timestamp: number; price: number; volatility: number }[];
  addStrategy: (partial: Omit<Strategy,'id'|'status'|'votesFor'|'votesAgainst'|'createdAt'>) => string;
  vote: (id: string, support: boolean) => void;
  approveIfThreshold: (id: string) => void;
  startExecution: (id: string) => void;
  completeExecution: (id: string, proof: string, savedPct: number) => void;
  log: (entry: Omit<ExecutionLogEntry,'id'|'timestamp'>) => void;
  pushPricePoint: (p: { timestamp: number; price: number; volatility: number }) => void;
  signStrategy: (id: string, signature: string) => void;
}

export const useDAOStore = create<DAOState>()(persist((set,get)=>({
  daoName: 'Crypto Innovators DAO',
  treasuryUSD: 15000000,
  treasury: [
    { asset: 'ETH', percent: 60, amountUSD: 9000000 },
    { asset: 'USDC', percent: 25, amountUSD: 3750000 },
    { asset: 'DAI', percent: 15, amountUSD: 2250000 }
  ],
  strategies: [],
  executionLogs: [],
  priceHistory: [],
  addStrategy: (partial) => {
    const id = nanoid();
    const strategy: Strategy = { id, status: 'voting', votesFor:0, votesAgainst:0, createdAt: Date.now(), ...partial };
    set(s=>({ strategies: [...s.strategies, strategy] }));
    return id;
  },
  vote: (id, support) => set(s=>({ strategies: s.strategies.map(st => st.id===id ? { ...st, votesFor: st.votesFor + (support?1:0), votesAgainst: st.votesAgainst + (!support?1:0)}:st)})),
  approveIfThreshold: (id) => set(s=>({ strategies: s.strategies.map(st => {
      if(st.id===id && st.votesFor>=2 && st.status==='voting'){
        // register strategy on approval
        registerStrategy(st);
        return { ...st, status:'approved', approvedAt: Date.now() };
      }
      return st;
    })})),
  startExecution: (id) => set(s=>({ strategies: s.strategies.map(st => st.id===id ? { ...st, status:'executing'}:st)})),
  completeExecution: (id, proof, savedPct) => set(s=>{
    const updated = s.strategies.map(st => {
      if(st.id===id){
        // mutate treasury balances
        applyStrategyExecution(st);
        const newBalances = getBalances();
        const total = totalUSD();
        const treasury = newBalances.map(b=>({ asset: b.asset, amountUSD: b.amountUSD, percent: +(b.amountUSD/total*100).toFixed(2) }));
        const relay = { stages: [
          { name: 'Proof Generated', timestamp: Date.now() },
          { name: 'Relaying to Settlement' },
          { name: 'L1 Verification' },
          { name: 'Finalized' }
        ], complete: false };
        const compliance = [
          { requirement: 'Quorum ≥ 2', satisfied: st.votesFor >= 2 },
          { requirement: 'Conditions Pre-Disclosed', satisfied: true },
          { requirement: 'Actions Within Mandate', satisfied: true }
        ];
        return { ...st, status:'executed', executedAt: Date.now(), executionProof: proof, frontRunSavedPct: savedPct, relay, compliance };
      }
      return st;
    });
    // recompute treasury after loop using current underlying
    const newBalances = getBalances();
    const total = totalUSD();
    const treasury = newBalances.map(b=>({ asset: b.asset, amountUSD: b.amountUSD, percent: +(b.amountUSD/total*100).toFixed(2) }));
    return { strategies: updated, treasury } as Partial<DAOState> as DAOState;
  }),
  log: (entry) => set(s=>({ executionLogs: [...s.executionLogs, { id: nanoid(), timestamp: Date.now(), ...entry }] })),
  pushPricePoint: (p) => set(s=>({ priceHistory: [...s.priceHistory.slice(-500), p] })),
  signStrategy: (id, signature) => set(s=>({ strategies: s.strategies.map(st=> st.id===id ? { ...st, signature } : st) }))
}), { name: 'dao-state' }));
