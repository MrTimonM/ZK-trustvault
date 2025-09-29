import { useDAOStore, StrategyCondition } from '../state/store';
import { getMarketSnapshot } from './marketData';
import { generateMockProof } from './zk';

function compare(op: StrategyCondition['operator'], left: number, right: number){
  switch(op){
    case '>': return left > right;
    case '<': return left < right;
    case '>=': return left >= right;
    case '<=': return left <= right;
    default: return false;
  }
}

// Basic front-running baseline simulation: assume public mempool leak causes a pre-move
function simulateFrontRunningImpact(): number {
  // returns percentage adverse move (1-5%) to compare with savedPct
  return 1 + Math.random()*4;
}

// This simulates the AI agent cycle: monitor -> decide -> execute -> prove
export function mockRunAgentTick(){
  const { strategies, startExecution, completeExecution, log, pushPricePoint } = useDAOStore.getState();
  const snapshot = getMarketSnapshot();
  log({ strategyId: 'system', message: `Market: ETH=${snapshot.price} vol=${snapshot.volatility}` });
  pushPricePoint(snapshot);
  strategies.filter(s=>s.status==='approved').forEach(s=>{
    const priceCond = s.conditions.find(c=>c.type==='price');
    const volCond = s.conditions.find(c=>c.type==='volatility');
    const priceOk = priceCond ? compare(priceCond.operator, snapshot.price, priceCond.value) : true;
    const volOk = volCond ? compare(volCond.operator, snapshot.volatility, volCond.value) : true;
    if(priceOk && volOk){
      startExecution(s.id);
      const frBaseline = simulateFrontRunningImpact();
      log({ strategyId: s.id, message: `Conditions met -> executing privately (baseline FR impact ~${frBaseline.toFixed(2)}%)`, private: true });
      const proof = generateMockProof(s.id + snapshot.price);
      const savedPct = frBaseline; // we claim full avoidance for demo
      completeExecution(s.id, proof, savedPct);
      log({ strategyId: s.id, message: `Execution complete. Proof=${proof} Saved=${savedPct.toFixed(2)}%` });
    }
  });
  // Advance relay stages for executed strategies
  const state = useDAOStore.getState();
  const now = Date.now();
  const relayUpdated = state.strategies.map(st => {
    if(st.status==='executed' && st.relay && !st.relay.complete){
      const next = st.relay.stages.find(s=>!s.timestamp);
      if(next && Math.random() > 0.6){ // probabilistic progression
        next.timestamp = now;
        if(st.relay.stages.every(s=>s.timestamp)) st.relay.complete = true;
        log({ strategyId: st.id, message: `Relay stage advanced: ${next.name}` });
      }
    }
    return st;
  });
  if(relayUpdated !== state.strategies){
    // force state update to rerender relay (immutability not strictly preserved earlier)
    // Reassign new array
    useDAOStore.setState({ strategies: [...relayUpdated] });
  }
}
