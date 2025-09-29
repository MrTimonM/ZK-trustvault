// Mock Treasury Vault that tracks balances and applies strategy actions
import { Strategy } from '../state/store';

interface Balance { asset: string; amountUSD: number; }

let balances: Balance[] = [
  { asset: 'ETH', amountUSD: 9000000 },
  { asset: 'USDC', amountUSD: 3750000 },
  { asset: 'DAI', amountUSD: 2250000 }
];

export function getBalances(){ return balances.map(b=>({ ...b })); }
export function totalUSD(){ return balances.reduce((a,b)=>a+b.amountUSD,0); }

export function applyStrategyExecution(s: Strategy){
  s.actions.forEach(a=>{
    if(a.type==='sell'){
      const bal = balances.find(b=>b.asset===a.asset);
      if(bal){
        const delta = bal.amountUSD*(a.percent/100);
        bal.amountUSD -= delta; // sold portion
        const stable = balances.find(b=>b.asset==='USDC') || balances.find(b=>b.asset==='DAI');
        if(stable) stable.amountUSD += delta; // assume proceeds to stable
      }
    }
  });
}
