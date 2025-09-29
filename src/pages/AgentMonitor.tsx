import React, { useEffect } from 'react';
import { useDAOStore } from '../state/store';
import { mockRunAgentTick } from '../services/agentSimulation';

export default function AgentMonitor(){
  const { strategies, executionLogs } = useDAOStore();
  useEffect(()=>{
    const id = setInterval(()=>mockRunAgentTick(), 4000);
    return ()=>clearInterval(id);
  },[]);
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold text-accent">AI Agent Monitor</h1>
      <p className="text-xs text-tertiary">Simulated monitoring / execution loop (every 4s)</p>
      <section>
        <h2 className="text-lg font-semibold mb-2">Strategies</h2>
        <div className="space-y-2 text-sm">
          {strategies.map(s=> <div key={s.id} className="bg-panel p-2 rounded">{s.name} - {s.status}</div>)}
        </div>
      </section>
      <section>
        <h2 className="text-lg font-semibold mb-2">Agent Logs</h2>
        <div className="space-y-1 max-h-72 overflow-auto text-xs font-mono">
          {executionLogs.slice().reverse().map(l=>(<div key={l.id} className="text-secondary">[{new Date(l.timestamp).toLocaleTimeString()}] {l.message}</div>))}
        </div>
      </section>
    </div>
  );
}
