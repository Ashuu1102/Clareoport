import InvestmentParticipation from '../models/InvestmentParticipation.model.js';

export const getTotalInvestedAmount = async (investorId) => {
  const participations = await InvestmentParticipation.find({
    investor_id: investorId,
    status: 'Approved'
  });

  const total = participations.reduce((sum, p) => sum + (p.amount_invested || 0), 0);

  return parseFloat(total.toFixed(2));
};
