import User from '../models/user.model.js';

const classifyInvestorType = (summary) => {
  const roi = summary?.average_roi || 0;
  const risk = summary?.average_risk_level || 'Unknown';

  if (roi < 10 && risk === 'Low') return 'Conservative';
  if (roi >= 10 && roi <= 18 && risk === 'Medium') return 'Balanced';
  if (roi > 18 && risk === 'High') return 'Aggressive';
  return 'Unclassified';
};

const getDiversificationLabel = (totalInvestments) => {
  if (totalInvestments >= 6) return 'Very High';
  if (totalInvestments >= 4) return 'High';
  if (totalInvestments >= 2) return 'Medium';
  return 'Low';
};

export const getPortfolioComparisonStats = async (req, res) => {
  try {
    const investorId = req.userId;
    const allInvestors = await User.find({ role: 'investor' }, 'investment_summary');

    const yourData = allInvestors.find((i) => i._id.toString() === investorId.toString());
    const yourSummary = yourData?.investment_summary || {};

    const segments = {
      Conservative: [],
      Balanced: [],
      Aggressive: [],
      TopPerformers: [],
      All: []
    };

    allInvestors.forEach((user) => {
      const summary = user.investment_summary;
      if (!summary || summary.average_roi === 0) return;

      const type = classifyInvestorType(summary);
      if (type !== 'Unclassified') segments[type].push(summary);
      if (summary.average_roi >= 22) segments.TopPerformers.push(summary);
      segments.All.push(summary);
    });

    const calcAvgROI = (arr) => {
      if (!arr.length) return 0;
      return parseFloat((arr.reduce((sum, i) => sum + (i.average_roi || 0), 0) / arr.length).toFixed(2));
    };

    const response = {
      investorTypeComparison: [
        {
          type: 'Your Portfolio',
          avg_roi: yourSummary.average_roi || 0,
          risk_level: yourSummary.average_risk_level || 'Unknown',
          diversification: getDiversificationLabel(yourSummary.total_investments || 0),
          comparison: '-'
        },
        ...['Conservative', 'Balanced', 'Aggressive', 'TopPerformers'].map((type) => {
          const roi = calcAvgROI(segments[type]);
          const diff = (yourSummary.average_roi || 0) - roi;
          return {
            type: `${type} Investors`,
            avg_roi: roi,
            risk_level:
              segments[type][0]?.average_risk_level || 'Unknown',
            diversification: getDiversificationLabel(segments[type][0]?.total_investments || 0),
            comparison: `${diff >= 0 ? '+' : ''}${diff.toFixed(2)}%`
          };
        })
      ],
      performanceMetrics: {
        your_portfolio: yourSummary.average_roi || 0,
        market_average: calcAvgROI(segments.All),
        top_25_percent:
          calcAvgROI(
            segments.All.sort((a, b) => b.average_roi - a.average_roi).slice(
              0,
              Math.ceil(segments.All.length * 0.25)
            )
          )
      }
    };

    res.json({ success: true, data: response });
  } catch (err) {
    console.error('Comparison Stats Error:', err.message);
    res.status(500).json({ error: 'Failed to load portfolio comparisons' });
  }
};
