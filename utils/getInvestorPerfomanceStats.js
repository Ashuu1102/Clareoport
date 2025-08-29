import InvestmentParticipation from '../models/InvestmentParticipation.model.js';


export const getInvestorPerformanceStats = async (investorId) => {
  const participations = await InvestmentParticipation.find({ investor_id: investorId })
    .populate('investment_id'); // for access to actual_roi, title, etc.

  if (!participations.length) return {
    topPerforming: null,
    worstPerforming: null,
    mostAllocated: null
  };

  let topPerforming = null;
  let worstPerforming = null;
  let mostAllocated = null;

  participations.forEach(part => {
    const roi = part.investment_id?.actual_roi || part.investment_id?.expected_roi || 0;
    const invested = part.amount_invested;

    // Top ROI
    if (roi !== undefined && roi !== null) {
      if (!topPerforming || roi > topPerforming.investment_id.actual_roi) {
        topPerforming = part;
      }

      if (!worstPerforming || roi < worstPerforming.investment_id.actual_roi) {
        worstPerforming = part;
      }
    }

    // Most allocated
    if (!mostAllocated || invested > mostAllocated.amount_invested) {
      mostAllocated = part;
    }
  });

  return {
    topPerforming: topPerforming
      ? {
          investment_id: topPerforming.investment_id._id,
          investment_title: topPerforming.investment_id.investment_title,
          amount_invested: topPerforming.amount_invested,
          actual_roi: topPerforming.investment_id.actual_roi || topPerforming.investment_id.expected_roi
        }
      : null,
    worstPerforming: worstPerforming
      ? {
          investment_id: worstPerforming.investment_id._id,
          investment_title: worstPerforming.investment_id.investment_title,
          amount_invested: worstPerforming.amount_invested,
          actual_roi: worstPerforming.investment_id.actual_roi || worstPerforming.investment_id.expected_roi
        }
      : null,
    mostAllocated: mostAllocated
      ? {
          investment_id: mostAllocated.investment_id._id,
          investment_title: mostAllocated.investment_id.investment_title,
          amount_invested: mostAllocated.amount_invested,
          actual_roi: mostAllocated.investment_id.actual_roi || mostAllocated.investment_id.expected_roi,
        }
      : null
  };
};
