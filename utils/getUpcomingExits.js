import InvestmentParticipation from '../models/InvestmentParticipation.model.js';
import dayjs from 'dayjs'; // Assuming you're using dayjs or similar

export const getUpcomingExits = async (investorId) => {
  const now = dayjs();
  const nextWeek = now.add(7, 'day');

  const participations = await InvestmentParticipation.find({
    investor_id: investorId,
    status: 'Approved'
  }).populate('investment_id');

  const upcoming = participations.filter(p => {
    const invest = p.investment_id;
    if (!invest?.tenure_months || !p.joined_at) return false;

    const expectedExit = dayjs(p.joined_at).add(invest.tenure_months, 'month');
    return expectedExit.isAfter(now) && expectedExit.isBefore(nextWeek);
  });

  // Optionally map to something prettier
  return upcoming.map(p => ({
    investment_id: p.investment_id._id,
    investment_title: p.investment_id.investment_title,
    expected_exit_date: dayjs(p.joined_at).add(p.investment_id.tenure_months, 'month').toISOString()
  }));
};
