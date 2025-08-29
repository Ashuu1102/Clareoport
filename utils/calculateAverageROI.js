/**
 * Calculate the weighted average ROI.
 * @param {Array} investments - Array of objects with amount_invested and actual_roi
 * @returns {Number} Weighted average ROI (in %)
 */
const calculateWeightedAverageROI = (investments) => {
  if (!investments || investments.length === 0) return 0;

  let totalWeightedROI = 0;
  let totalAmount = 0;

  investments.forEach(({ amount_invested, actual_roi }) => {
    if (typeof amount_invested === 'number' && typeof actual_roi === 'number') {
      totalWeightedROI += amount_invested * actual_roi;
      totalAmount += amount_invested;
    }
  });

  return totalAmount > 0 ? parseFloat((totalWeightedROI / totalAmount).toFixed(2)) : 0;
};

export default calculateWeightedAverageROI;