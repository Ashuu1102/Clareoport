import InvestmentParticipation from '../models/InvestmentParticipation.model.js';

export const getInvestmentBreakdown = async (investorId) => {
  const participations = await InvestmentParticipation.find({
    investor_id: investorId,
    status: 'Approved'
  }).populate('investment_id');

  const total = participations.reduce((sum, p) => sum + p.amount_invested, 0);

  const breakdownMap = new Map();

  participations.forEach((p) => {
    if (!p.investment_id) return;
    const id = p.investment_id._id.toString();
    const title = p.investment_id.investment_title;
    const roi = p.investment_id.actual_roi || 0;

    if (!breakdownMap.has(id)) {
      breakdownMap.set(id, {
        investment_id: id,
        investment_title: title,
        total_invested: 0,
        total_profit: 0,
      });
    }

    const entry = breakdownMap.get(id);
    entry.total_invested += p.amount_invested;
    entry.total_profit += (p.amount_invested * roi) / 100;
  });

  const breakdown = Array.from(breakdownMap.values());

  return {
    breakdown: breakdown.map(item => ({
      investment_id: item.investment_id,
      investment_title: item.investment_title,
      amount: item.total_invested,
      percentage: parseFloat(((item.total_invested / total) * 100).toFixed(2))
    })),
    highest_dividend: breakdown.reduce((top, curr) => {
      return (!top || curr.total_profit > top.total_profit) ? curr : top;
    }, null)
  };
};
