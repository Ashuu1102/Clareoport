// ----- controllers/investorUpdateController.js -----
import InvestorUpdate from '../models/InvestorUpdate.js';
import UpdateDocument from '../models/UpdateDocument.js';
import sendNotification from '../utils/sendNotification.js';
import Investment from '../models/Investment.model.js';
import User from '../models/user.model.js';


// for financer

export const getInterestedInvestorsByFinancer = async (req, res) => {
  try {
    const financerId = req.userId; // assuming authMiddleware adds this

    // Get all investments by this financer that have interested investors
    const investments = await Investment.find({ 
      financer_id: financerId,
      interested_investors: { $exists: true, $not: { $size: 0 } }
    })
    .populate('interested_investors', 'name email')
    .select('investment_title interested_investors');

    const results = investments.map(investment => ({
      investment_title: investment.investment_title,
      investors: investment.interested_investors.map(inv => ({
        _id: inv._id,
        name: inv.name,
        email: inv.email
      }))
    }));

    res.json({ success: true, data: results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const createInvestorUpdateController = async (req, res) => {
  try {
    const { investor_ids, update_description, investment_id } = req.body;
    const financer_id = req.userId;
    const files = req.files;

    const results = [];
    for (const investor_id of investor_ids) {
      const update = await InvestorUpdate.create({ financer_id, investor_id, update_description, investment_id });

      if (files && files.length > 0) {
        for (const file of files) {
          await UpdateDocument.create({
            update_id: update._id,
            file_name: file.originalname,
            file_path: file.path
          });
        }
      }
      //Send notification to investor
      await sendNotification(investor_id, {
        type: 'investment_update',
        title: 'You have a new update!',
        message: 'A financer has shared a new update with you. Check your dashboard for details.'
      });

      results.push(update);
    }

    res.status(201).json({ message: 'Investor updates created', data: results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// ------all the updates that investor got from the financer he can fetch from here with the paging system so response will not have extra load of fetching all at once
export const getInvestorUpdateHistoryController = async (req, res) => {
  try {
    const { investorId, page, limit } = req.params;
    const pageInt = parseInt(page);
    const limitInt = parseInt(limit);
    const skip = (pageInt - 1) * limitInt;

    const total = await InvestorUpdate.countDocuments({ investor_id: investorId });

    if (skip >= total) {
      return res.status(404).json({
        message: "Page not found",
        data: [],
        pagination: {
          total,
          page: pageInt,
          limit: limitInt,
          pages: Math.ceil(total / limitInt)
        }
      });
    }

    const updates = await InvestorUpdate.find({ investor_id: investorId })
      .sort({ update_time: -1 })
      .skip(skip)
      .limit(limitInt);

    res.json({
      message: 'Investor updates fetched successfully',
      data: updates,
      pagination: {
        total,
        page: pageInt,
        limit: limitInt,
        pages: Math.ceil(total / limitInt)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};




//  for investor

export const getInvestmentsWithUpdatesForInvestor = async (req, res) => {
  try {
    const investorId = req.userId;

    const updates = await InvestorUpdate.find({ investor_id: investorId })
      .populate('investment_id', 'investment_title');

    const investmentMap = {};

    updates.forEach(update => {
      const inv = update.investment_id;
      if (inv && !investmentMap[inv._id]) {
        investmentMap[inv._id] = {
          _id: inv._id,
          title: inv.investment_title
        };
      }
    });

    res.json({
      success: true,
      data: Object.values(investmentMap)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const getUpdatesByInvestmentIdForInvestor = async (req, res) => {
  try {
    const investorId = req.userId;
    const { investmentId } = req.params;

    const updates = await InvestorUpdate.find({
      investor_id: investorId,
      investment_id: investmentId
    })
    .sort({ created_at: -1 })
    .populate('financer_id', 'name')
    .populate('investment_id', 'investment_title');

    res.json({
      success: true,
      data: updates
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

