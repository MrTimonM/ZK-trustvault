import React, { useMemo } from 'react';
import { useDAOStore } from '../state/store';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts';

// Simulate a hypothetical public execution slippage path vs private
function buildComparison(priceHistory: { timestamp:number; price:number; volatility:number }[]){
  if(priceHistory.length===0) return [];
  const base = priceHistory[0].price;
  return priceHistory.map((p,i)=>{
    const publicSlip = p.price * (1 - Math.min(0.0005*i, 0.05)); // up to 5% adverse
    const privateExec = p.price * (1 - Math.min(0.00015*i, 0.015)); // max 1.5%
    return { time: new Date(p.timestamp).toLocaleTimeString(), market: p.price, publicPath: +publicSlip.toFixed(2), privatePath: +privateExec.toFixed(2) };
  });
}

export default function PriceImpact(){
  const { priceHistory } = useDAOStore();
  const data = useMemo(()=>buildComparison(priceHistory.slice(-120)),[priceHistory]);
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold text-primary">Execution Price Impact</h1>
      <p className="text-xs text-tertiary">Simulated comparison: public (front-run susceptible) vs private protected path.</p>
      <div className="h-80 bg-panel p-4 rounded border border-panel">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top:10, left: 0, right: 10, bottom: 0 }}>
            <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
            <XAxis dataKey="time" hide interval={15} />
            <YAxis domain={['dataMin', 'dataMax']} tick={{ fontSize: 10 }} />
            <Tooltip contentStyle={{ background:'#0f172a', border:'1px solid #334155', fontSize:12 }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line type="monotone" dataKey="market" stroke="#38bdf8" strokeWidth={2} dot={false} name="Market" />
            <Line type="monotone" dataKey="publicPath" stroke="#f43f5e" strokeWidth={2} dot={false} name="Public" />
            <Line type="monotone" dataKey="privatePath" stroke="#10b981" strokeWidth={2} dot={false} name="Private" />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="text-xs text-tertiary max-w-prose leading-relaxed">
        <p>The red curve shows a hypothetical adverse slippage profile if the strategy were publicly observable before execution (e.g., sandwich attacks). The green curve represents a private execution path where order slicing and concealment minimize market impact, preserving value.</p>
      </div>
    </div>
  );
}
