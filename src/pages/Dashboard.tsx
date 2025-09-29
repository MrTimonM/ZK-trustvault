import React from 'react';
import { Link } from 'react-router-dom';
import { useDAOStore } from '../state/store';
import { TreasuryPie } from '../components/TreasuryPie';
import { useNotify } from '../components/Notifications';

export default function Dashboard(){
  const { daoName, treasuryUSD, treasury, strategies, executionLogs } = useDAOStore();
  const notify = useNotify();
  return (
    <div className="py-12 space-y-12">
      <header className="space-y-6">
        <div className="space-y-3">
          <h1 className="text-5xl font-black gradient-text tracking-tight">{daoName} Treasury</h1>
          <p className="text-lg text-[var(--text-tertiary)]">
            Total Value Secured{' '}
            <span className="text-[var(--text-primary)] font-bold text-2xl">
              ${treasuryUSD.toLocaleString()}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={()=>notify({ title:'Environment Info', message:'Live data is simulated for demo purposes', type:'info'})} 
            className="badge bg-[var(--accent-bg)] border-[var(--accent-border)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-white transition-all"
          >
            Demo Environment
          </button>
          <button 
            onClick={()=>notify({ title:'Optimization Tip', message:'Private execution reduces MEV and slippage by up to 40%', type:'success'})} 
            className="badge bg-[var(--success-bg)] border-[var(--success-border)] text-[var(--success)] hover:bg-[var(--success)] hover:text-white transition-all"
          >
            💡 Privacy Benefits
          </button>
        </div>
      </header>
      <section className="grid lg:grid-cols-4 gap-8 items-stretch">
        <div className="lg:col-span-1 glass glass-hover p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[var(--text-primary)] tracking-wide">Portfolio Allocation</h3>
            <div className="w-2 h-2 rounded-full bg-[var(--success)]"></div>
          </div>
          <div className="flex-1">
            <TreasuryPie />
          </div>
        </div>
        {treasury.map(t => (
          <div key={t.asset} className="card-metric">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-[var(--text-primary)] text-xl">{t.asset}</h3>
                <span className="text-[var(--text-quaternary)] text-sm font-mono">
                  {t.percent.toFixed(1)}%
                </span>
              </div>
              <div>
                <p className="text-3xl font-black text-[var(--accent-primary)] mb-1">
                  ${t.amountUSD.toLocaleString()}
                </p>
                <p className="text-sm text-[var(--text-tertiary)]">Portfolio Value</p>
              </div>
              <div className="h-2 bg-[var(--panel-border)] rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] transition-all duration-1000"
                  style={{ width: `${t.percent}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </section>
      <section className="grid md:grid-cols-5 gap-8">
        <div className="md:col-span-3 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-[var(--text-primary)]">Active Strategies</h2>
            <Link to="/strategies/new" className="btn">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New Strategy
            </Link>
          </div>
          <div className="space-y-4">
            {strategies.map(s=> (
              <div key={s.id} className="glass glass-hover p-6">
                <div className="flex justify-between items-start">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className={`status-dot status-${s.status === 'executing' || s.status === 'approved' ? 'active' : s.status === 'voting' || s.status === 'proposed' ? 'pending' : 'inactive'}`}></div>
                      <h3 className="font-semibold text-[var(--text-primary)] text-lg">{s.name}</h3>
                    </div>
                    <p className="text-sm text-[var(--text-tertiary)] uppercase tracking-wider font-medium">
                      Status: <span className="text-[var(--text-secondary)]">{s.status}</span>
                    </p>
                  </div>
                  {s.executionProof && (
                    <div className="text-right space-y-2">
                      <div className="font-mono text-sm text-[var(--text-tertiary)] bg-[var(--panel-bg)] px-3 py-1 rounded border">
                        {s.executionProof.slice(0,14)}…
                      </div>
                      <p className="text-[var(--success)] font-bold">
                        ↗ Saved {s.frontRunSavedPct?.toFixed(2)}%
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {strategies.length===0 && (
              <div className="glass p-8 text-center">
                <div className="space-y-3">
                  <div className="w-12 h-12 bg-[var(--accent-bg)] rounded-full flex items-center justify-center mx-auto">
                    <svg className="w-6 h-6 text-[var(--accent-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p className="text-[var(--text-tertiary)]">No active strategies yet</p>
                  <Link to="/strategies/new" className="btn">Create Your First Strategy</Link>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="md:col-span-2 space-y-6">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Execution Logs</h2>
          <div className="glass p-6 max-h-96 overflow-auto">
            <div className="space-y-3 font-mono text-sm">
              {executionLogs.slice().reverse().map(l => (
                <div key={l.id} className="flex items-start gap-3 p-3 bg-[var(--panel-bg)] rounded border border-[var(--panel-border)]">
                  <div className="text-[var(--text-quaternary)] text-xs mt-0.5 min-w-max">
                    {new Date(l.timestamp).toLocaleTimeString()}
                  </div>
                  <div className="flex-1">
                    {l.private && (
                      <span className="inline-block bg-[var(--accent-bg)] text-[var(--accent-primary)] px-2 py-0.5 rounded text-xs font-bold mr-2 border border-[var(--accent-border)]">
                        PRIVATE
                      </span>
                    )}
                    <span className="text-[var(--text-secondary)]">{l.message}</span>
                  </div>
                </div>
              ))}
              {executionLogs.length===0 && (
                <div className="text-center py-8">
                  <p className="text-[var(--text-tertiary)]">No execution logs yet</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
