import React, { useEffect, useState } from 'react';

interface Step { label: string; }
const steps: Step[] = [
  { label: 'Collect Conditions' },
  { label: 'Private Execution' },
  { label: 'Generate Witness' },
  { label: 'Produce ZK Proof' },
  { label: 'On-chain Verification' }
];

export const ProofAnimation: React.FC<{ running: boolean; onComplete?: ()=>void; }> = ({ running, onComplete }) => {
  const [index,setIndex]=useState(0);
  useEffect(()=>{
    if(!running){ setIndex(0); return; }
    if(index>=steps.length){ onComplete?.(); return; }
    const t = setTimeout(()=> setIndex(i=>i+1), 700);
    return ()=>clearTimeout(t);
  },[running,index,onComplete]);
  return (
    <div className="flex gap-2 items-center flex-wrap text-xs">
      {steps.map((s,i)=>{
        const active = i<index;
        return <div key={i} className={`px-2 py-1 rounded border ${active? 'bg-success border-success text-white':'border-panel text-tertiary'} transition`}>{s.label}</div>;
      })}
    </div>
  );
};
