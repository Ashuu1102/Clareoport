/**
 * Calculate profit from amount invested and ROI
 * @param {Number} amount - Amount invested
 * @param {Number} roi - ROI in %
 * @returns {Number} profit
 */
export const calculateProfitFromROI = (amount, roi) => {
  if (typeof amount !== 'number' || typeof roi !== 'number') return 0;
  return parseFloat(((amount * roi) / 100).toFixed(2));
};
