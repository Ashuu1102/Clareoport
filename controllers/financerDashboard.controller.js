import Investment from '../models/Investment.model.js';
import InvestmentParticipation from '../models/InvestmentParticipation.model.js';
import FundAllocation from '../models/FundAllocation.model.js';
import InvestmentClosure from '../models/InvestmentClosure.model.js';
import Meeting from '../models/Meeting.js';
import dayjs from 'dayjs';

export const getFinancerDashboardStats = async (req, res) => {
  try {
    const financerId = req.userId;

    // Step 1: Get all investments by this financer
    const investments = await Investment.find({ financer_id: financerId });
    const investmentIds = investments.map(inv => inv._id);

    // Step 2: Get participations
    const participations = await InvestmentParticipation.find({
      investment_id: { $in: investmentIds },
      status: 'Approved'
    });

    // Step 3: Total Investment Amount
    const totalInvestedAmount = participations.reduce((sum, p) => sum + p.amount_invested, 0);

    // Step 4: Active Investors Count
    const uniqueInvestorIds = new Set(participations.map(p => p.investor_id.toString()));
    const activeInvestorCount = uniqueInvestorIds.size;

    // Step 5: Upcoming Meetings
    const upcomingMeetings = await Meeting.find({
      financer_id: financerId,
      status: 'Scheduled',
      meeting_date: { $gte: new Date() }
    }).sort('meeting_date');

    // Step 6: Fund Received This Month
    const startOfMonth = dayjs().startOf('month').toDate();
    const endOfMonth = dayjs().endOf('month').toDate();

    const thisMonthFunds = await FundAllocation.aggregate([
      {
        $match: {
          financer_id: financerId,
          status: 'Received',
          created_at: { $gte: startOfMonth, $lte: endOfMonth }
        }
      },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);
    const fundsReceivedThisMonth = thisMonthFunds[0]?.totalAmount || 0;

    // Step 7: Monthly Profit Report
    const profitData = await InvestmentClosure.aggregate([
      {
        $match: {
          financer_id: financerId,
          is_payout_done: true
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$closure_date' },
            month: { $month: '$closure_date' }
          },
          profit: { $sum: '$final_profit_amount' }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    const monthlyProfitReport = profitData.map(entry => ({
      month: `${entry._id.month}-${entry._id.year}`,
      profit: entry.profit
    }));

    // Step 8: Fund Allocation Breakdown by Investment
    const allocationData = await FundAllocation.aggregate([
      {
        $match: { financer_id: financerId }
      },
      {
        $group: {
          _id: '$investment_id',
          totalAllocated: { $sum: '$amount' }
        }
      }
    ]);

    const fundAllocationPie = await Promise.all(
      allocationData.map(async (entry) => {
        const inv = await Investment.findById(entry._id);
        return {
          investment_title: inv?.investment_title || 'Untitled',
          totalAllocated: entry.totalAllocated
        };
      })
    );

    // Step 9: Recent Activities
    const recentActivities = await InvestmentParticipation.find({
      investment_id: { $in: investmentIds }
    })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('investment_id investor_id');

    // Step 10: Top Performing Investments
    const topPerformingInvestments = await Investment.find({
      financer_id: financerId,
      actual_roi: { $ne: null }
    })
      .sort({ actual_roi: -1 })
      .limit(3);

    res.json({
      success: true,
      data: {
        total_invested_amount: totalInvestedAmount,
        active_investors: activeInvestorCount,
        upcoming_meetings: upcomingMeetings,
        funds_received_this_month: fundsReceivedThisMonth,
        monthly_profit_report: monthlyProfitReport,
        fund_allocation_breakdown: fundAllocationPie,
        recent_investment_activities: recentActivities,
        top_performing_investments: topPerformingInvestments
      }
    });
  } catch (err) {
    console.error('Financer dashboard error:', err.message);
    res.status(500).json({ error: 'Failed to load dashboard data' });
  }
};
