import React from 'react';

export default function Comparison(){
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold text-primary">Before vs After</h1>
      <p className="text-sm text-tertiary">Illustrates traditional public execution vs private ZK-verified execution.</p>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-panel rounded p-4 border border-danger">
          <h2 className="font-semibold text-rose-400 mb-2">Before (Public)</h2>
          <ul className="text-xs space-y-1 list-disc pl-4">
            <li>Strategy broadcast to mempool</li>
            <li>Arbitrage bots detect intent</li>
            <li>Price moves adversely 5% before fill</li>
            <li>DAO realizes slippage + worse VWAP</li>
          </ul>
        </div>
        <div className="bg-panel rounded p-4 border border-success">
          <h2 className="font-semibold text-emerald-400 mb-2">After (ZK-TrustVault)</h2>
            <ul className="text-xs space-y-1 list-disc pl-4">
              <li>Strategy registered publicly (conditions known)</li>
              <li>Execution details kept private on Midnight layer</li>
              <li>AI agent triggers private liquidation stream</li>
              <li>ZK proof attests compliance without leaking timing/amount granularity</li>
              <li>Treasury avoids front-running impact</li>
            </ul>
        </div>
      </div>
      <div className="mt-6 bg-panel p-4 rounded border border-panel text-xs">
        <p className="mb-1 font-semibold text-accent">Narrative (Use in Demo Script):</p>
        <p>We first show the old world: a large ETH liquidation leaks to the public mempool and gets sandwiched. The DAO loses ~5% value. Then we enable TrustVault. The strategy is still auditable, but the actual execution path is shielded. Only after completion do we reveal a succinct ZK proof verifying all on-chain governance constraints were satisfied. No observable pre-trade movement — savings preserved for members.</p>
      </div>
    </div>
  );
}
