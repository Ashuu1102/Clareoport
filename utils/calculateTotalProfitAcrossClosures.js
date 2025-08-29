/**
 * Calculate total profit across closures
 * @param {Array} closures - Array of InvestmentClosure docs
 * @returns {Number} Total profit
 */
export const calculateTotalProfitFromClosures = (closures = []) => {
  return closures.reduce((sum, c) => {
    if (c.closure_status === 'Completed' && typeof c.final_profit_amount === 'number') {
      return sum + c.final_profit_amount;
    }
    return sum;
  }, 0);
};
