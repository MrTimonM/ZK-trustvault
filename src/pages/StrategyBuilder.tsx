import React, { useEffect, useMemo, useState } from 'react';
import { useDAOStore, StrategyCondition, StrategyAction } from '../state/store';
import { useNavigate } from 'react-router-dom';
import { useNotify } from '../components/Notifications';

export default function StrategyBuilder(){
  const addStrategy = useDAOStore(s=>s.addStrategy);
  const notify = useNotify();
  const navigate = useNavigate();
  const [step,setStep]=useState(1);
  const [name,setName]=useState('ETH Risk Off Sell 10%');
  const [description,setDescription]=useState('If ETH price > $3500 AND volatility > 0.15, sell 10% over 48h');
  const [conditions,setConditions]=useState<StrategyCondition[]>([
    { type:'price', asset:'ETH', operator: '>', value: 3500 },
    { type:'volatility', asset:'ETH', operator: '>', value: 0.15 }
  ]);
  const [newCondition,setNewCondition]=useState<StrategyCondition>({ type:'price', asset:'ETH', operator:'>', value:3500 });
  const [actions,setActions]=useState<StrategyAction[]>([
    { type:'sell', asset:'ETH', percent:10, timeframeHours:48, executionStyle:'twap', slices:12 }
  ]);
  const [newAction,setNewAction]=useState<StrategyAction>({ type:'sell', asset:'ETH', percent:5, timeframeHours:24, executionStyle:'single' });

  // draft persistence
  useEffect(()=>{
    const raw = localStorage.getItem('strategy-draft');
    if(raw){
      try { const d = JSON.parse(raw); setName(d.name||name); setDescription(d.description||description); setConditions(d.conditions||conditions); setActions(d.actions||actions); } catch(e){/* ignore */}
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(()=>{
    const payload = JSON.stringify({ name, description, conditions, actions });
    localStorage.setItem('strategy-draft', payload);
  }, [name, description, conditions, actions]);

  const next=()=> setStep(s=>Math.min(4,s+1));
  const prev=()=> setStep(s=>Math.max(1,s-1));
  const submit=()=>{ const id = addStrategy({ name, description, conditions, actions }); navigate('/voting'); };
  const hasVolatility = conditions.some(c=>c.type==='volatility');
  const canNext = ()=>{
    if(step===1) return name.trim().length>3 && description.trim().length>10;
    if(step===2) return conditions.length>0;
    if(step===3) return actions.length>0;
    return true;
  };

  // estimated impact preview (very rough heuristic)
  const impact = useMemo(()=>{
    const totalPct = actions.reduce((sum,a)=> sum + a.percent,0);
    const avgTime = actions.reduce((sum,a)=> sum + a.timeframeHours,0) / (actions.length||1);
    // heuristic: higher percent & shorter time => higher slippage risk; twap/pov reduce it
    let base = totalPct * (50/avgTime); // percent * factor
    actions.forEach(a=>{
      if(a.executionStyle==='twap') base *= 0.7;
      if(a.executionStyle==='pov') base *= 0.6;
    });
    return {
      projectedSlippagePct: +(Math.min(base,5)).toFixed(2),
      savedIfPrivatePct: +(Math.min(base*0.4,2)).toFixed(2)
    };
  }, [actions]);

  return (
    <div className="py-10 space-y-10 max-w-6xl">
      <header className="space-y-3">
        <h1 className="text-4xl font-black tracking-tight gradient-text">Strategy Creation Wizard</h1>
        <p className="text-sm text-[var(--text-faint)] max-w-2xl leading-relaxed">Design, parameterize and governance‑wrap a treasury execution plan. Private execution tooling minimizes market footprint while preserving verifiability.</p>
        <div className="relative">
          <div className="h-2 w-full rounded-full bg-[var(--panel-bg)] border border-[var(--panel-border)] overflow-hidden flex">
            {[1,2,3,4].map(s=> (
              <div key={s} className={`flex-1 transition-all ${s<=step? 'bg-[var(--accent)]':'bg-[var(--panel-border)]/40'}`}></div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[10px] tracking-wider text-[var(--text-faint)]">
            <span>DETAILS</span><span>CONDITIONS</span><span>ACTIONS</span><span>REVIEW</span>
          </div>
        </div>
      </header>
      {step===1 && (
        <div className="panel space-y-4">
          <p className="text-xs font-semibold tracking-wide text-[var(--text-faint)]">TEMPLATES</p>
          <div className="flex flex-wrap gap-3">
            {[{
              label:'ETH Risk Off (Baseline)',
              name:'ETH Risk Off Sell 10%',
              desc:'If ETH price > $3500 AND volatility > 0.15, sell 10% over 48h (TWAP)',
              conditions:[{ type:'price', asset:'ETH', operator:'>', value:3500 }, { type:'volatility', asset:'ETH', operator:'>', value:0.15 }],
              actions:[{ type:'sell', asset:'ETH', percent:10, timeframeHours:48, executionStyle:'twap', slices:12 }]
            }, {
              label:'Stablecoin Rebalance',
              name:'Rebalance to 40% Stables',
              desc:'If volatility > 0.2, shift 5% ETH to USDC single block',
              conditions:[{ type:'volatility', asset:'ETH', operator:'>', value:0.2 }],
              actions:[{ type:'sell', asset:'ETH', percent:5, timeframeHours:1, executionStyle:'single' }]
            }, {
              label:'Momentum Accumulation',
              name:'Gradual ETH Accumulation',
              desc:'If price < 3000 & volatility < 0.12, buy 4% over 24h POV 12% vol',
              conditions:[{ type:'price', asset:'ETH', operator:'<', value:3000 }, { type:'volatility', asset:'ETH', operator:'<', value:0.12 }],
              actions:[{ type:'buy', asset:'ETH', percent:4, timeframeHours:24, executionStyle:'pov', participationRate:12 }]
            }].map(t => (
              <button key={t.label} onClick={()=>{ setName(t.name); setDescription(t.desc); setConditions(t.conditions as any); setActions(t.actions as any); notify({ title:'Template Applied', message:t.label, type:'success'}); }} className="btn-ghost text-xs px-3 py-2 rounded-md border border-[var(--panel-border)] hover:border-[var(--accent)]/40">
                {t.label}
              </button>
            ))}
            <button onClick={()=>{ setName(''); setDescription(''); setConditions([]); setActions([]); notify({title:'Cleared', message:'Template cleared', type:'warning'}); }} className="text-[11px] px-3 py-2 rounded-md border border-[var(--danger)]/40 text-[var(--danger)] hover:bg-[var(--danger)]/5">Clear</button>
            <button onClick={()=>{ localStorage.removeItem('strategy-draft'); notify({title:'Draft Reset', message:'Local draft removed', type:'info'}); }} className="text-[11px] px-3 py-2 rounded-md border border-[var(--panel-border)] hover:border-[var(--accent)]/40">Reset Draft</button>
          </div>
        </div>
      )}
      {step===1 && (
        <div className="grid md:grid-cols-2 gap-8">
          <div className="panel space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-semibold tracking-wide text-[var(--text-faint)]">STRATEGY NAME</label>
              <input value={name} onChange={e=>setName(e.target.value)} className="w-full rounded-md border border-[var(--panel-border)] bg-white/70 px-3 py-2 text-sm" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold tracking-wide text-[var(--text-faint)]">DESCRIPTION</label>
              <textarea value={description} onChange={e=>setDescription(e.target.value)} className="w-full rounded-md border border-[var(--panel-border)] bg-white/70 px-3 py-2 text-sm h-32 resize-none" />
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--text-faint)]">Provide rationale, risk controls, and intended execution style. This becomes part of the audit trail.</p>
          </div>
          <div className="panel space-y-4">
            <p className="text-xs font-semibold tracking-wide text-[var(--text-faint)]">SUMMARY</p>
            <ul className="text-[11px] space-y-1 text-[var(--text-secondary)]">
              <li>Draft autosaves locally</li>
              <li>Execution proofs will hide order slicing granularity</li>
              <li>Governance must sign before activation</li>
            </ul>
            <div className="rounded-lg border border-[var(--panel-border)] bg-gradient-to-br from-[var(--accent-soft)] to-white p-4 text-[11px]">
              <p className="font-semibold text-[var(--accent)] mb-1">Why Private Execution?</p>
              <p className="text-[var(--text-secondary)] leading-relaxed">Reduces information leakage, mitigating sandwich & anticipatory trading while retaining verifiability via succinct proofs.</p>
            </div>
          </div>
        </div>
      )}
      {step===2 && (
        <div className="panel space-y-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <h2 className="font-semibold text-xl tracking-tight">Trigger Conditions</h2>
            {!hasVolatility && <div className="text-[10px] px-3 py-1.5 rounded-full bg-amber-100 text-amber-700 border border-amber-300">Add a volatility guard for safer execution.</div>}
          </div>
          <div className="flex flex-wrap gap-2 text-[11px]">
            {conditions.map((c,i)=>(
              <div key={i} className="group flex items-center gap-2 pl-3 pr-2 py-1 rounded-full border border-[var(--panel-border)] bg-white/70 hover:bg-white shadow-sm">
                <span className="font-mono">{c.type}:{c.asset}{c.operator}{c.value}</span>
                <button aria-label="Remove" onClick={()=>{ setConditions(cs=>cs.filter((_,j)=>j!==i)); notify({ title:'Condition Removed', message:`${c.type} ${c.operator} ${c.value}`, type:'warning'}); }} className="text-[10px] text-[var(--danger)] opacity-70 hover:opacity-100">✕</button>
              </div>
            ))}
            {conditions.length===0 && <p className="text-[11px] text-[var(--text-faint)]">No conditions yet.</p>}
          </div>
          <div className="grid md:grid-cols-6 gap-3 text-[11px] items-end">
            <div className="space-y-1">
              <label className="block text-[10px] font-medium text-[var(--text-faint)]">TYPE</label>
              <select value={newCondition.type} onChange={e=>setNewCondition(n=>({...n, type:e.target.value as any}))} className="border rounded-md px-2 py-1 bg-white/80 border-[var(--panel-border)]">
                <option value="price">price</option>
                <option value="volatility">volatility</option>
                <option value="time">time</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-[10px] font-medium text-[var(--text-faint)]">ASSET</label>
              <input value={newCondition.asset} onChange={e=>setNewCondition(n=>({...n, asset:e.target.value}))} className="border rounded-md px-2 py-1 bg-white/80 border-[var(--panel-border)]" />
            </div>
            <div className="space-y-1">
              <label className="block text-[10px] font-medium text-[var(--text-faint)]">OP</label>
              <select value={newCondition.operator} onChange={e=>setNewCondition(n=>({...n, operator:e.target.value as any}))} className="border rounded-md px-2 py-1 bg-white/80 border-[var(--panel-border)]">
                <option>{'>'}</option><option>{'<'}</option><option>{'>='}</option><option>{'<='}</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-[10px] font-medium text-[var(--text-faint)]">VALUE</label>
              <input type="number" value={newCondition.value} onChange={e=>setNewCondition(n=>({...n, value: parseFloat(e.target.value)}))} className="border rounded-md px-2 py-1 bg-white/80 border-[var(--panel-border)]" />
            </div>
            <div className="md:col-span-2 flex gap-2">
              <button onClick={()=>{ setConditions(cs=>[...cs, newCondition]); notify({ title:'Condition Added', message:`${newCondition.type} ${newCondition.operator} ${newCondition.value}`, type:'success'}); }} className="flex-1 btn text-[11px] justify-center">Add Condition</button>
              <button onClick={()=>setNewCondition({ type:'price', asset:'ETH', operator:'>', value:3500 })} className="px-3 py-1.5 rounded-md border border-[var(--panel-border)] text-[10px] bg-white/70">Reset</button>
            </div>
          </div>
        </div>
      )}
      {step===3 && (
        <div className="panel space-y-8">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <h2 className="font-semibold text-xl tracking-tight">Actions</h2>
            <p className="text-[11px] text-[var(--text-faint)]">Define how assets shift & pacing model.</p>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px]">
            {actions.map((a,i)=>(
              <div key={i} className="flex items-center gap-2 pl-3 pr-2 py-1 rounded-full border border-[var(--panel-border)] bg-white/70 shadow-sm">
                <span className="font-mono">{a.type} {a.percent}% {a.asset} / {a.timeframeHours}h {a.executionStyle && `· ${a.executionStyle}`}</span>
                <button onClick={()=>{ setActions(ac=>ac.filter((_,j)=>j!==i)); notify({ title:'Action Removed', message:`${a.type} ${a.percent}%`, type:'warning'}); }} className="text-[10px] text-[var(--danger)] opacity-70 hover:opacity-100">✕</button>
              </div>
            ))}
            {actions.length===0 && <p className="text-[11px] text-[var(--text-faint)]">No actions yet.</p>}
          </div>
          <div className="grid xl:grid-cols-10 md:grid-cols-8 gap-3 text-[11px] items-end">
            <select value={newAction.type} onChange={e=>setNewAction(a=>({...a, type:e.target.value as any}))} className="border rounded-md px-2 py-1 bg-white/80 border-[var(--panel-border)]">
              <option value="sell">sell</option>
              <option value="buy">buy</option>
              <option value="swap">swap</option>
            </select>
            <input value={newAction.asset} onChange={e=>setNewAction(a=>({...a, asset:e.target.value}))} className="border rounded-md px-2 py-1 bg-white/80 border-[var(--panel-border)]" placeholder="Asset" />
            <input type="number" value={newAction.percent} onChange={e=>setNewAction(a=>({...a, percent: parseFloat(e.target.value)}))} className="border rounded-md px-2 py-1 bg-white/80 border-[var(--panel-border)]" placeholder="%" />
            <input type="number" value={newAction.timeframeHours} onChange={e=>setNewAction(a=>({...a, timeframeHours: parseInt(e.target.value)}))} className="border rounded-md px-2 py-1 bg-white/80 border-[var(--panel-border)]" placeholder="hrs" />
            <select value={newAction.executionStyle} onChange={e=>setNewAction(a=>({...a, executionStyle:e.target.value as any }))} className="border rounded-md px-2 py-1 bg-white/80 border-[var(--panel-border)]">
              <option value="single">single</option>
              <option value="twap">twap</option>
              <option value="pov">pov</option>
            </select>
            {newAction.executionStyle==='twap' && <input type="number" value={newAction.slices||6} onChange={e=>setNewAction(a=>({...a, slices: parseInt(e.target.value)}))} className="border rounded-md px-2 py-1 bg-white/80 border-[var(--panel-border)]" placeholder="slices" />}
            {newAction.executionStyle==='pov' && <input type="number" value={newAction.participationRate||10} onChange={e=>setNewAction(a=>({...a, participationRate: parseFloat(e.target.value)}))} className="border rounded-md px-2 py-1 bg-white/80 border-[var(--panel-border)]" placeholder="%vol" />}
            <div className="col-span-2 flex gap-2">
              <button onClick={()=>{ setActions(a=>[...a, newAction]); notify({ title:'Action Added', message:`${newAction.type} ${newAction.percent}%`, type:'success'}); }} className="flex-1 btn justify-center">Add Action</button>
              <button onClick={()=>{ setNewAction({ type:'sell', asset:'ETH', percent:5, timeframeHours:24, executionStyle:'single' }); }} className="px-3 py-1.5 rounded-md border border-[var(--panel-border)] bg-white/70">Reset</button>
            </div>
          </div>
          <div className="rounded-xl border border-[var(--panel-border)] bg-gradient-to-br from-white to-[var(--accent-soft)] p-5 text-[11px] grid md:grid-cols-3 gap-4">
            <div>
              <p className="font-semibold text-[var(--text-primary)] mb-1">Impact Heuristic</p>
              <p className="text-[var(--text-secondary)] leading-snug">Approximate slippage risk based on size, pacing & execution style modifiers.</p>
            </div>
            <div className="flex flex-col justify-center items-start gap-1">
              <p className="text-[10px] tracking-wide font-semibold text-[var(--text-faint)]">PUBLIC SLIPPAGE</p>
              <p className="text-lg font-bold text-rose-500">~{impact.projectedSlippagePct}%</p>
            </div>
            <div className="flex flex-col justify-center items-start gap-1">
              <p className="text-[10px] tracking-wide font-semibold text-[var(--text-faint)]">SAVED PRIVATE</p>
              <p className="text-lg font-bold text-[var(--success)]">{impact.savedIfPrivatePct}%</p>
            </div>
          </div>
        </div>
      )}
      {step===4 && (
        <div className="panel space-y-8">
          <h2 className="font-semibold text-xl tracking-tight">Review & Submit</h2>
          <div className="grid md:grid-cols-2 gap-8 text-[11px]">
            <div className="space-y-4">
              <div className="space-y-1">
                <p className="text-[10px] font-semibold tracking-wide text-[var(--text-faint)]">NAME</p>
                <p className="text-sm font-medium text-[var(--text-primary)]">{name}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-semibold tracking-wide text-[var(--text-faint)]">DESCRIPTION</p>
                <p className="leading-relaxed text-[var(--text-secondary)]">{description}</p>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-semibold tracking-wide text-[var(--text-faint)]">CONDITIONS</p>
                <ul className="space-y-1">
                  {conditions.map((c,i)=>(<li key={i} className="flex items-center gap-2"><span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--accent)]"></span><span className="font-mono">{c.type} {c.asset} {c.operator} {c.value}</span></li>))}
                </ul>
              </div>
            </div>
            <div className="space-y-6">
              <div className="space-y-2">
                <p className="text-[10px] font-semibold tracking-wide text-[var(--text-faint)]">ACTIONS</p>
                <ul className="space-y-1">
                  {actions.map((a,i)=>(<li key={i} className="font-mono text-[var(--text-secondary)]">{a.type} {a.percent}% {a.asset} / {a.timeframeHours}h {a.executionStyle && `(${a.executionStyle}${a.executionStyle==='twap' && a.slices? ` ${a.slices} slices`:''}${a.executionStyle==='pov' && a.participationRate? ` ${a.participationRate}% vol`:''})`}</li>))}
                </ul>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-lg border border-[var(--panel-border)] bg-white/70 p-3 text-center">
                  <p className="text-[9px] tracking-wide font-semibold text-[var(--text-faint)]">PUBLIC SLIPPAGE</p>
                  <p className="text-rose-500 text-lg font-bold">{impact.projectedSlippagePct}%</p>
                </div>
                <div className="rounded-lg border border-[var(--panel-border)] bg-white/70 p-3 text-center">
                  <p className="text-[9px] tracking-wide font-semibold text-[var(--text-faint)]">SAVED PRIVATE</p>
                  <p className="text-[var(--success)] text-lg font-bold">{impact.savedIfPrivatePct}%</p>
                </div>
                <div className="rounded-lg border border-[var(--panel-border)] bg-white/70 p-3 text-center">
                  <p className="text-[9px] tracking-wide font-semibold text-[var(--text-faint)]">NET BENEFIT</p>
                  <p className="text-[var(--accent)] text-lg font-bold">{(impact.projectedSlippagePct - impact.savedIfPrivatePct).toFixed(2)}%</p>
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-end">
            <button disabled={!canNext()} onClick={()=>{ submit(); notify({ title:'Strategy Proposed', message:name, type:'success'}); }} className="btn text-xs px-6 py-3 disabled:opacity-40">Propose Strategy</button>
          </div>
        </div>
      )}
      <div className="flex justify-between items-center pt-2">
        <button disabled={step===1} onClick={prev} className="px-4 py-2 rounded-md border border-[var(--panel-border)] bg-white/70 text-[11px] disabled:opacity-30">Back</button>
        {step<4 && <button disabled={!canNext()} onClick={next} className="btn text-[11px] disabled:opacity-30">Next Step</button>}
      </div>
    </div>
  );
}
