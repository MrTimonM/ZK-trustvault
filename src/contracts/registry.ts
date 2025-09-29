// Mock Strategy Registry & Hashing
import { createHash } from './utilHash';
import { Strategy } from '../state/store';

export interface RegisteredStrategyMeta {
  strategyId: string;
  hash: string;
  registeredAt: number;
  governanceQuorum: number;
}

const registry: Record<string, RegisteredStrategyMeta> = {};

export function computeStrategyHash(s: Strategy): string {
  const base = JSON.stringify({ name: s.name, conditions: s.conditions, actions: s.actions });
  return 'strat_' + createHash(base).slice(0,32);
}

export function registerStrategy(s: Strategy): RegisteredStrategyMeta {
  const hash = computeStrategyHash(s);
  if(!registry[hash]){
    registry[hash] = { strategyId: s.id, hash, registeredAt: Date.now(), governanceQuorum: 2 };
  }
  return registry[hash];
}

export function getStrategyMeta(hash: string){ return registry[hash]; }
