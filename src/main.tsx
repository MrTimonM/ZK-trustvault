import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes, Link } from 'react-router-dom';
import { NotificationsProvider } from './components/Notifications';
import { WalletConnect } from './components/WalletConnect';
import { ThemeToggle } from './components/ThemeToggle';
import './index.css';
const Dashboard = React.lazy(()=>import('./pages/Dashboard'));
const StrategyBuilder = React.lazy(()=>import('./pages/StrategyBuilder'));
const Voting = React.lazy(()=>import('./pages/Voting'));
const AgentMonitor = React.lazy(()=>import('./pages/AgentMonitor'));
const Proofs = React.lazy(()=>import('./pages/Proofs'));
const Comparison = React.lazy(()=>import('./pages/Comparison'));
const PriceImpact = React.lazy(()=>import('./pages/PriceImpact'));

const Nav = () => (
  <nav className="sticky top-0 z-50 border-b border-[var(--panel-border)] bg-[var(--panel-bg)]/80 backdrop-blur-xl">
    <div className="mx-auto max-w-7xl px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="text-xl font-bold gradient-text tracking-tight">
            ZK-TrustVault
          </Link>
          <div className="hidden md:flex items-center gap-6">
            <Link to="/strategies/new" className="nav-link">Strategy Builder</Link>
            <Link to="/voting" className="nav-link">Governance</Link>
            <Link to="/agent" className="nav-link">AI Monitor</Link>
            <Link to="/proofs" className="nav-link">Proofs</Link>
            <Link to="/comparison" className="nav-link">Analytics</Link>
            <Link to="/price-impact" className="nav-link">Impact</Link>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <WalletConnect />
        </div>
      </div>
    </div>
  </nav>
);

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <NotificationsProvider>
        <Nav />
        <React.Suspense fallback={
          <div className="flex items-center justify-center min-h-[50vh]">
            <div className="text-center space-y-4">
              <div className="w-12 h-12 bg-accent rounded-full animate-pulse mx-auto"></div>
              <p className="text-tertiary text-sm font-medium">Loading module...</p>
            </div>
          </div>
        }>
          <main className="max-w-7xl mx-auto px-6 pb-32 min-h-screen">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/strategies/new" element={<StrategyBuilder />} />
              <Route path="/voting" element={<Voting />} />
              <Route path="/agent" element={<AgentMonitor />} />
              <Route path="/proofs" element={<Proofs />} />
              <Route path="/comparison" element={<Comparison />} />
              <Route path="/price-impact" element={<PriceImpact />} />
            </Routes>
          </main>
        </React.Suspense>
      </NotificationsProvider>
    </BrowserRouter>
  </React.StrictMode>
);
