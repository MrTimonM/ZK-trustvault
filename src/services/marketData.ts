// Mock market data with slight random walk for ETH price and volatility
let price = 3400;
let volatility = 0.12;

export interface MarketSnapshot { price: number; volatility: number; timestamp: number; }

export function getMarketSnapshot(): MarketSnapshot {
  price += (Math.random()-0.5)*20; // small movements
  volatility += (Math.random()-0.5)*0.01;
  price = Math.max(1000, price);
  volatility = Math.min(Math.max(volatility, 0.05), 0.5);
  return { price: Number(price.toFixed(2)), volatility: Number(volatility.toFixed(3)), timestamp: Date.now() };
}
