/**
 * Calculate portfolio value from active investments
 * @param {Array} participations - Array of { amount_invested, investment: { actual_roi } }
 * @returns {Number} Total portfolio value
 */
import { calculateInvestmentValue } from './calculateInvestmentValue.js';

export const calculatePortfolioValue = (participations = []) => {
  let total = 0;

  participations.forEach((p) => {
    const amount = p.amount_invested;
    const roi = p.investment?.actual_roi || 0;
    total += calculateInvestmentValue(amount, roi);
  });

  return parseFloat(total.toFixed(2));
};
