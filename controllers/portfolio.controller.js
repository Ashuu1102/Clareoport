// controllers/portfolio.controller.js

import InvestmentParticipation from '../models/InvestmentParticipation.model.js';
import User from '../models/user.model.js';
import updateInvestorInvestmentSummary from '../utils/updateInvestorInvestmentSummary.js';
import { getInvestorPerformanceStats } from '../utils/getInvestorPerfomanceStats.js';
import { getUpcomingExits } from '../utils/getUpcomingExits.js';
import { calculatePortfolioValue } from '../utils/calculatePortfolioValue.js';
import { getInvestmentBreakdown } from '../utils/getInvestmentBreakdown.js';

export const getPortfolioOverviewStats = async (req, res) => {
  try {
    const investorId = req.userId;

    // Step 1: Update investment summary first (for consistent numbers)
    await updateInvestorInvestmentSummary(investorId);

    // Step 2: Fetch summary from User model
    const user = await User.findById(investorId).select('investment_summary');
    if (!user) {
      return res.status(404).json({ error: 'Investor not found' });
    }
    const summary = user.investment_summary || {};

    // Step 3: Fetch active investments and filter by populated investment_id
    const participations = await InvestmentParticipation.find({
      investor_id: investorId,
      status: 'Approved'
    }).populate('investment_id');
    const validParticipations = participations.filter(p => p.investment_id);

    // Step 4: Portfolio value (optional display)
    const portfolio_value = calculatePortfolioValue(validParticipations);

    // Step 5: Top/Bottom ROI + Most Allocated
    const performance = await getInvestorPerformanceStats(investorId);

    // Step 6: Upcoming exits
    const upcoming_exits = await getUpcomingExits(investorId);

    // Step 7: Investment breakdown
    const breakdownData = await getInvestmentBreakdown(investorId);

    res.json({
      success: true,
      data: {
        total_invested: summary.total_invested,
        average_roi: summary.average_roi,
        average_risk_level: summary.average_risk_level,
        active_investments: summary.total_investments,
        portfolio_value,
        performance,
        upcoming_exits,
        investment_allocation: breakdownData.breakdown,
        highest_dividend_investment: breakdownData.highest_dividend
      }
    });
  } catch (err) {
    console.error('Portfolio stats error:', err.message);
    res.status(500).json({ error: 'Failed to load portfolio overview' });
  }
};
