import React from 'react';
import { useDAOStore } from '../state/store';
import { computeStrategyHash } from '../contracts/registry';

export const StrategySigner: React.FC<{ id: string }> = ({ id }) => {
  const { strategies, signStrategy } = useDAOStore();
  const strat = strategies.find(s=>s.id===id);
  if(!strat) return null;
  const disabled: boolean = !!strat.signature || strat.status!=='approved';
  const hash = computeStrategyHash(strat);
  const doSign = ()=>{
    const mockSig = 'sig_' + hash.slice(6,18) + '_' + Math.random().toString(16).slice(2,10);
    signStrategy(id, mockSig);
  };
  return (
    <div className="mt-2 text-[10px]">
      <p className="text-tertiary">Strategy Hash: <span className="font-mono">{hash}</span></p>
  <button disabled={disabled} onClick={doSign} className={`mt-1 px-2 py-1 rounded ${disabled? 'bg-panel cursor-not-allowed':'bg-accent hover:bg-accent text-white'} text-[10px]`}>{strat.signature ? 'Signed' : 'Sign Strategy'}</button>
      {strat.signature && <p className="text-emerald-400 mt-1 break-all">Signature: {strat.signature}</p>}
    </div>
  );
};
