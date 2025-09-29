import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export interface Notice {
  id: string;
  title?: string;
  message: string;
  type?: 'info' | 'success' | 'error' | 'warning';
  ttl?: number; // ms
}

interface Ctx { push: (n: Omit<Notice,'id'>) => void; }
const NotifCtx = createContext<Ctx | null>(null);
export const useNotify = () => {
  const ctx = useContext(NotifCtx); if(!ctx) throw new Error('Notify provider missing'); return ctx.push;
};

const getNotificationStyles = (type: string) => {
  switch (type) {
    case 'success':
      return 'bg-[var(--success-bg)] border-[var(--success-border)] text-[var(--success)]';
    case 'error':
      return 'bg-[var(--danger-bg)] border-[var(--danger-border)] text-[var(--danger)]';
    case 'warning':
      return 'bg-[var(--warning-bg)] border-[var(--warning-border)] text-[var(--warning)]';
    default:
      return 'bg-[var(--accent-bg)] border-[var(--accent-border)] text-[var(--accent-primary)]';
  }
};

const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'success':
      return (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      );
    case 'error':
      return (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      );
    case 'warning':
      return (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L5.036 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      );
    default:
      return (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
  }
};

export const NotificationsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items,setItems]=useState<Notice[]>([]);
  const push = useCallback((n: Omit<Notice,'id'>) => {
    const id = Math.random().toString(36).slice(2);
    const ttl = n.ttl ?? 4200;
    setItems(prev => [...prev, { id, ...n }]);
    setTimeout(()=> setItems(prev => prev.filter(i=>i.id!==id)), ttl);
  },[]);
  return (
    <NotifCtx.Provider value={{ push }}>
      {children}
      {createPortal(
        <div className="fixed z-50 top-4 right-4 w-96 flex flex-col gap-4 pointer-events-none">
          {items.map(it => (
            <div key={it.id} className={`pointer-events-auto relative backdrop-blur-xl shadow-xl rounded-xl border-2 p-5 overflow-hidden animate-fade-in glass ${getNotificationStyles(it.type||'info')}`}> 
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 mt-0.5">
                  {getNotificationIcon(it.type||'info')}
                </div>
                <div className="flex-1 min-w-0">
                  {it.title && (
                    <p className="text-sm font-bold tracking-wide mb-2">
                      {it.title}
                    </p>
                  )}
                  <p className="text-sm leading-relaxed opacity-90">
                    {it.message}
                  </p>
                </div>
                <button 
                  onClick={()=> setItems(prev=>prev.filter(p=>p.id!==it.id))} 
                  className="flex-shrink-0 p-1 rounded-full hover:bg-current/10 transition-colors"
                  aria-label="Close notification"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="h-1 mt-4 rounded-full overflow-hidden bg-current/20">
                <div className="h-full bg-current/60 origin-left animate-notice-bar" />
              </div>
            </div>
          ))}
        </div>, document.body)
      }
    </NotifCtx.Provider>
  );
};
