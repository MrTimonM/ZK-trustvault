import React from 'react';
import { Strategy } from '../state/store';

export const RelayTimeline: React.FC<{ strategy: Strategy }> = ({ strategy }) => {
  if(!strategy.relay) return null;
  return (
    <div className="flex flex-col gap-2 text-[10px] mt-2">
      {strategy.relay.stages.map((s,i)=>{
        const done = !!s.timestamp;
        return (
          <div key={i} className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${done? 'bg-success':'bg-quaternary animate-pulse'}`}></div>
            <div className="flex-1 flex justify-between">
              <span className={done?'text-success':'text-tertiary'}>{s.name}</span>
              <span className="text-quaternary ml-4">{done? new Date(s.timestamp!).toLocaleTimeString(): '...'}</span>
            </div>
          </div>
        );
      })}
      {strategy.relay.complete && <p className="text-emerald-400">Relay complete ✔</p>}
    </div>
  );
};
