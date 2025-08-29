/**
 * Calculate current value of investment
 * @param {Number} amount - Initial amount
 * @param {Number} roi - ROI in %
 * @returns {Number} Total value (principal + profit)
 */
import { calculateProfitFromROI } from './calculateProfitFromROI.js';

export const calculateInvestmentValue = (amount, roi) => {
  const profit = calculateProfitFromROI(amount, roi);
  return parseFloat((amount + profit).toFixed(2));
};
