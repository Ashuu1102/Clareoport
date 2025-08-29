import InvestmentParticipation from '../models/InvestmentParticipation.model.js';
import Investment from '../models/Investment.model.js';
import User from '../models/user.model.js';
// import calculateWeightedAverageROI from './calculateAverageROI.js';

const RISK_LEVEL_MAP = {
  Low: 1,
  Medium: 2,
  High: 3
};

const RISK_LEVEL_REVERSE_MAP = {
  1: 'Low',
  2: 'Medium',
  3: 'High'
};

/**
 * Calculates the weighted average ROI.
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

/**
 * Calculates average risk level
 */
const calculateAverageRiskLevel = (investments) => {
  const validRisks = investments
    .map(inv => RISK_LEVEL_MAP[inv?.investment_id?.risk_level])
    .filter(val => !!val);

  if (!validRisks.length) return 'Unknown';

  const avg = validRisks.reduce((a, b) => a + b, 0) / validRisks.length;
  const rounded = Math.round(avg);
  return RISK_LEVEL_REVERSE_MAP[rounded] || 'Unknown';
};

/**
 * Updates the investment summary for a given investor.
 * @param {String} investorId - MongoDB ObjectId of the investor
 */
const updateInvestorInvestmentSummary = async (investorId) => {
  try {
    const participations = await InvestmentParticipation.find({
      investor_id: investorId,
      status: 'Approved'
    }).populate('investment_id');

    if (!participations.length) {
      await User.findByIdAndUpdate(investorId, {
        investment_summary: {
          total_invested: 0,
          average_roi: 0,
          weighted_roi: 0,
          average_tenure_months: 0,
          total_investments: 0,
          average_risk_level: 'Unknown'
        }
      });
      return;
    }

    let totalInvested = 0;
    let totalTenure = 0;
    let totalInvestments = participations.length;

    const roiInputs = [];

    participations.forEach((p) => {
      const amount = p.amount_invested || 0;
      const invest = p.investment_id;
      const roi = invest?.actual_roi || invest?.expected_roi || 0;
      const tenure = invest?.tenure_months || 0;

      totalInvested += amount;
      totalTenure += tenure;

      roiInputs.push({
        amount_invested: amount,
        actual_roi: roi
      });
    });

    const weightedROI = calculateWeightedAverageROI(roiInputs);
    const averageTenure = totalInvestments > 0 ? totalTenure / totalInvestments : 0;
    const averageRiskLevel = calculateAverageRiskLevel(participations);

    await User.findByIdAndUpdate(investorId, {
      investment_summary: {
        total_invested: totalInvested,
        average_roi: weightedROI,
        weighted_roi: weightedROI,
        average_tenure_months: parseFloat(averageTenure.toFixed(2)),
        total_investments: totalInvestments,
        average_risk_level: averageRiskLevel
      }
    });
  } catch (err) {
    console.error('❌ Failed to update investment summary:', err.message);
  }
};

export default updateInvestorInvestmentSummary;
