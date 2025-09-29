import React from 'react';
import { useDAOStore } from '../state/store';
import { computeStrategyHash } from '../contracts/registry';
import { StrategySigner } from '../components/StrategySigner';

export default function Voting(){
  const { strategies, vote, approveIfThreshold } = useDAOStore();
  const handleVote = (id:string, support:boolean)=>{ vote(id,support); approveIfThreshold(id); };
  return (
    <div className="py-10 space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-black gradient-text tracking-tight">Governance Voting</h1>
          <p className="text-xs text-[var(--text-faint)] mt-1 uppercase tracking-wide">Proposals requiring quorum ≥ 2</p>
        </div>
        <div className="text-xs text-[var(--text-faint)]">Active: {strategies.filter(s=>['voting','approved'].includes(s.status)).length}</div>
      </div>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
        {strategies.filter(s=>['voting','approved'].includes(s.status)).map(s=>(
          <div key={s.id} className="glass glass-hover p-5 flex flex-col gap-4">
            <div className="flex justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <p className="font-semibold text-[var(--text-primary)] truncate">{s.name}</p>
                <p className="text-[11px] text-[var(--text-faint)] line-clamp-2">{s.description}</p>
              </div>
              <div className="text-[10px] text-right text-[var(--text-secondary)] space-y-1">
                <p><span className="badge">For</span> {s.votesFor}</p>
                <p><span className="badge" style={{background:'var(--panel-bg)', color:'var(--danger)'}}>Agst</span> {s.votesAgainst}</p>
                <p>Status: <span className="text-[var(--accent)] font-semibold">{s.status}</span></p>
              </div>
            </div>
            {s.status!=='voting' && <p className="text-[10px] font-mono text-[var(--text-faint)] break-all">Hash: {computeStrategyHash(s)}</p>}
            {s.status==='voting' && (
              <div className="flex gap-2">
                <button onClick={()=>handleVote(s.id,true)} className="flex-1 btn" style={{background:'linear-gradient(120deg,#d1fae5,#a7f3d0)', color:'#065f46', borderColor:'#6ee7b7'}}>Approve</button>
                <button onClick={()=>handleVote(s.id,false)} className="flex-1 btn-ghost border text-[var(--danger)]" style={{borderColor:'rgba(220,38,38,0.35)'}}>Reject</button>
              </div>
            )}
            {s.status==='approved' && <p className="text-xs text-[var(--success)] font-medium">Approved - awaiting execution</p>}
            {s.status==='approved' && <StrategySigner id={s.id} />}
          </div>
        ))}
      </div>
      {strategies.filter(s=>['voting','approved'].includes(s.status)).length===0 && <p className="text-[var(--text-faint)] text-sm">No active proposals.</p>}
    </div>
  );
}
