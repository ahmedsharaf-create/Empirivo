/**
 * Core business formulas used by the simulation, the dashboard and the Academy.
 * Every function is pure and guards against invalid input (NaN, Infinity, division by zero).
 */

/** Replace NaN / ±Infinity with a fallback so bad maths never reaches the UI or the save. */
export function safe(n: number, fallback = 0): number {
  return Number.isFinite(n) ? n : fallback;
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, safe(n, min)));
}

/** Revenue = Units Sold × Selling Price */
export function revenue(unitsSold: number, price: number): number {
  return safe(unitsSold * price);
}

/** COGS (Cost of Goods Sold) = Units Sold × Unit Cost */
export function cogs(unitsSold: number, unitCost: number): number {
  return safe(unitsSold * unitCost);
}

/** Gross Profit = Revenue − COGS */
export function grossProfit(rev: number, costOfGoods: number): number {
  return safe(rev - costOfGoods);
}

/** Operating Profit = Gross Profit − Operating Expenses (rent, salaries…) */
export function operatingProfit(gross: number, operatingExpenses: number): number {
  return safe(gross - operatingExpenses);
}

/**
 * Profit Margin = (Profit / Revenue) × 100.
 * Returns 0 when there is no revenue (margin is undefined, not infinite).
 */
export function profitMargin(profit: number, rev: number): number {
  if (!Number.isFinite(rev) || rev <= 0) return 0;
  return safe((profit / rev) * 100);
}

/**
 * Break-even Units = Fixed Costs / (Selling Price − Variable Cost per Unit).
 * The denominator is the "contribution margin" of each unit.
 * Returns null when every unit loses money (price ≤ variable cost): break-even is impossible.
 */
export function breakEvenUnits(fixedCosts: number, price: number, variableCost: number): number | null {
  const contribution = price - variableCost;
  if (!Number.isFinite(contribution) || contribution <= 0) return null;
  return safe(Math.max(0, fixedCosts) / contribution);
}

/**
 * Price → demand curve (constant elasticity).
 * demand = baseDemand × (referencePrice / price)^elasticity
 * At the reference price the factor is 1. Raising the price lowers demand,
 * lowering it raises demand, but the bonus is capped (only so many people want coffee).
 */
export const PRICE_ELASTICITY = 2.2;
export const MAX_LOW_PRICE_BOOST = 2;

export function priceDemandFactor(price: number, referencePrice: number, elasticity = PRICE_ELASTICITY): number {
  if (!(price > 0) || !(referencePrice > 0)) return 0;
  return clamp(Math.pow(referencePrice / price, elasticity), 0, MAX_LOW_PRICE_BOOST);
}

/** Cost of the next purchase for geometric price growth: base × growth^owned. */
export function scaledCost(baseCost: number, growth: number, owned: number): number {
  return Math.round(safe(baseCost * Math.pow(growth, Math.max(0, owned))));
}
