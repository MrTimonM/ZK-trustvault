import React, { useState } from 'react';
import { useDAOStore } from '../state/store';
import { generateMockProof } from '../services/zk';
import { ProofAnimation } from '../components/ProofAnimation';
import { RelayTimeline } from '../components/RelayTimeline';
import { useNotify } from '../components/Notifications';

export default function Proofs(){
  const { strategies } = useDAOStore();
  const notify = useNotify();
  const [anim,setAnim]=useState(false);
  const startAnim=()=>{ setAnim(true); setTimeout(()=>setAnim(false), 3800); };
  return (
    <div className="py-10 space-y-6">
      <div>
        <h1 className="text-3xl font-black gradient-text">ZK Proofs</h1>
        <p className="text-xs text-tertiary mt-1 tracking-wide">Mock zero-knowledge execution proofs with hashed transcript + signature simulation.</p>
      </div>
      <div className="space-y-3">
        {strategies.filter(s=>s.executionProof).map(s=> (
          <div key={s.id} className="glass glass-hover p-5 relative overflow-hidden">
            <h2 className="font-semibold text-accent">{s.name}</h2>
            <p className="text-xs text-tertiary">Proof Hash: {s.executionProof}</p>
            <p className="text-xs text-emerald-400">Saved {s.frontRunSavedPct?.toFixed(2)}% vs public execution</p>
            {s.compliance && (
              <div className="mt-2 text-[10px] space-y-1">
                <p className="text-tertiary font-semibold">Compliance Checks:</p>
                {s.compliance.map((c,i)=>(<div key={i} className="flex gap-2"><span className={c.satisfied?'text-success':'text-danger'}>{c.satisfied?'✔':'✖'}</span><span className="text-secondary">{c.requirement}</span></div>))}
              </div>
            )}
            <RelayTimeline strategy={s} />
            <button onClick={()=>notify({ title:'Verification', message:'Proof verified via mock verifier ✅', type:'success'})} className="mt-3 px-3 py-1.5 bg-secondary rounded text-xs">Verify Proof</button>
          </div>
        ))}
        {strategies.filter(s=>s.executionProof).length===0 && <p className="text-quaternary text-sm">No proofs yet.</p>}
      </div>
      <div className="mt-10 space-y-3">
        <h2 className="font-semibold text-primary">Proof Lifecycle Animation</h2>
        <ProofAnimation running={anim} />
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-accent rounded text-sm" onClick={()=>{ startAnim(); notify({ title:'Lifecycle', message:'Replay started', type:'info'}); }}>Replay Animation</button>
          <button className="px-4 py-2 bg-secondary rounded text-sm" onClick={()=>notify({ title:'Sample Proof', message:generateMockProof('demo').slice(0,22)+'…', type:'info'})}>Generate Sample Proof</button>
        </div>
      </div>
    </div>
  );
}
