import React, { useState } from 'react';

export const WalletConnect: React.FC = () => {
  const [connected,setConnected]=useState(false);
  const [address,setAddress]=useState<string>('');
  const connect=()=>{
    // Mock address (would integrate with wagmi/ethers)
    setAddress('0xDAO' + Math.random().toString(16).slice(2,8));
    setConnected(true);
  };
  
  if (connected) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 bg-[var(--success-bg)] border border-[var(--success-border)] rounded-lg px-3 py-2">
          <div className="w-2 h-2 bg-[var(--success)] rounded-full animate-pulse"></div>
          <span className="font-mono text-sm text-[var(--success)] font-medium">
            {address.slice(0, 6)}...{address.slice(-4)}
          </span>
        </div>
        <button 
          onClick={() => { setConnected(false); setAddress(''); }}
          className="btn-ghost text-sm"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <button onClick={connect} className="btn">
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
      Connect Wallet
    </button>
  );
};
