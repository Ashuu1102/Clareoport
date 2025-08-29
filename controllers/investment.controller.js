import Investment from '../models/Investment.model.js';
import InvestmentDocument from '../models/InvestmentDocument.model.js';
import InvestmentType from '../models/InvestmentType.model.js';
import InvestmentParticipation from '../models/InvestmentParticipation.model.js';
import User from '../models/user.model.js';
import sendNotification from '../utils/sendNotification.js';
import { monthsSince } from '../utils/dateUtil.js';

// add new investment

export const createInvestment = async (req, res) => {
  try {
    const {
      investment_title,
      investment_type_id,
      minimum_investment,
      expected_roi,
      tenure_months,
      risk_level,
      investment_description
    } = req.body;

    if (!investment_title || !investment_type_id || !minimum_investment || !expected_roi || !tenure_months || !risk_level) {
      return res.status(400).json({ error: 'All required fields must be filled.' });
    }

    const newInvestment = await Investment.create({
      financer_id: req.userId,
      investment_title,
      investment_type_id,
      minimum_investment,
      expected_roi,
      tenure_months,
      risk_level,
      investment_description
    });

    console.log("new investments----------", newInvestment);

    await InvestmentType.findByIdAndUpdate(
      investment_type_id,
      { $push: { investments: newInvestment._id } },
      { new: true }
    );

    
    //  Notify all active investors
    const investors = await User.find({ role: 'investor', is_active: true }).select('_id');

    const notifications = investors.map(investor =>
      sendNotification(investor._id, {
        type: 'investment',
        title: 'New Investment Opportunity!',
        message: `A new investment titled "${investment_title}" is now available.`
      })
    );

    await Promise.all(notifications);

    res.status(201).json({ success: true, data: newInvestment });
  } catch (err) {
    console.error('🔥 Investment creation failed:', err);
    res.status(500).json({ error: err.message });
  }
};


// upload investment document

export const uploadInvestmentDocuments = async (req, res) => {
  try {
    const { investment_id, documentsMeta } = req.body; // JSON string

    if (!investment_id || !req.files || !documentsMeta) {
      return res.status(400).json({ error: 'Missing data.' });
    }

    const parsedMeta = JSON.parse(documentsMeta); // Must be JSON.stringify-ed on frontend

    const docs = await Promise.all(
      req.files.map((file, index) => {
        const meta = parsedMeta[index];

        if (!meta || !['Financial_Report', 'Company_Presentation', 'Company_Overview'].includes(meta.document_type)) {
          throw new Error(`Invalid document type for file: ${file.originalname}`);
        }

        return InvestmentDocument.create({
          investment_id,
          document_type: meta.document_type,
          file_name: file.originalname,
          file_path: file.path,
          file_size: file.size
        });
      })
    );

    res.status(201).json({ success: true, documents: docs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// edit investment

export const updateInvestment = async (req, res) => {
  try {
    const { id } = req.params;

    const updated = await Investment.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    });

    if (!updated) return res.status(404).json({ error: 'Investment not found.' });

    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// delete investment

export const deleteInvestment = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Investment.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ error: 'Investment not found.' });

    await InvestmentDocument.deleteMany({ investment_id: id });

    res.json({ success: true, message: 'Investment and documents deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// change investment status

export const changeInvestmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['Draft', 'Live', 'Close'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status.' });
    }

    const updated = await Investment.findByIdAndUpdate(id, { status }, { new: true });
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// get all investments

export const listInvestments = async (req, res) => {
  try {
    const { page = 1, type, status, search, sort = 'desc' } = req.query;

    const filter = {};
    if (type) filter.investment_type_id = type;
    if (status) filter.status = status;
    if (search) {
      filter.investment_title = { $regex: search, $options: 'i' };
    }

    const limit = 5;
    const skip = (page - 1) * limit;

    const [investments, total] = await Promise.all([
      Investment.find(filter)
        .sort({ createdAt: sort === 'asc' ? 1 : -1 })
        .skip(skip)
        .limit(limit)
        .populate('investment_type_id', 'type_name'),
      Investment.countDocuments(filter)
    ]);

    // Grab all investment IDs from this page
    const investmentIds = investments.map(inv => inv._id);

    // Fetch all documents related to these investments
    const documents = await InvestmentDocument.find({
      investment_id: { $in: investmentIds }
    });

    // Group documents by investment_id
    const docsMap = {};
    for (const doc of documents) {
      const invId = doc.investment_id.toString();
      if (!docsMap[invId]) docsMap[invId] = [];
      docsMap[invId].push(doc);
    }

    // Inject documents into each investment
    const investmentsWithDocs = investments.map(inv => {
      const invObj = inv.toObject(); // Convert Mongoose doc to plain object
      invObj.documents = docsMap[inv._id.toString()] || [];
      return invObj;
    });

    res.json({
      success: true,
      data: investmentsWithDocs,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    console.error('Error in listInvestments:', err);
    res.status(500).json({ error: err.message });
  }
};


export const updateInvestmentROIController = async (req, res) => {
  try {
    const { investmentId } = req.params;
    const { actual_roi } = req.body;

    const investment = await Investment.findById(investmentId);
    if (!investment) return res.status(404).json({ error: 'Investment not found' });

    const expectedROI = investment.expected_roi;

    let performance_status = 'On Track';
    if (actual_roi > expectedROI) performance_status = 'Overperforming';
    else if (actual_roi < expectedROI) performance_status = 'Underperforming';

    investment.actual_roi = actual_roi;
    investment.performance_status = performance_status;
    investment.last_roi_update = new Date();

    await investment.save();

    // Update summaries of all investors who participated in this investment
    const participants = await InvestmentParticipation.find({ investment_id: investmentId });

    for (const participant of participants) {
      await updateInvestorInvestmentSummary(participant.investor_id);
    }

    res.json({ message: 'ROI updated', data: investment });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const showInterestInInvestmentController = async (req, res) => {
  try {
    const investorId = req.userId; // assuming you're using authMiddleware
    const { investmentId } = req.params;

    const investment = await Investment.findById(investmentId);
    if (!investment) {
      return res.status(404).json({ error: 'Investment not found' });
    }

    // Check if investor already showed interest
    const alreadyInterested = investment.interested_investors.some(
      (entry) => entry.investor_id.toString() === investorId
    );

    if (alreadyInterested) {
      return res.status(400).json({ message: 'You already showed interest in this investment.' });
    }

    // Push new interest
    investment.interested_investors.push({
      investor_id: investorId,
      shown_at: new Date()
    });

    await investment.save();

    res.status(200).json({ message: 'Interest recorded successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Util function
const calculatePerformance = (expectedROI, actualROI) => {
  if (!expectedROI) return actualROI === 0 ? 100 : 0;
  return ((actualROI / expectedROI) * 100).toFixed(2);
};
// Get actve investments for investor dashboard

export const getMyActiveInvestmentsController = async (req, res) => {
  try {
    const investorId = req.userId; // Authenticated investor

    // Step 1: Find all approved participations
    const participations = await InvestmentParticipation.find({
      investor_id: investorId,
      // status: 'Approved'
    }).populate({
      path: 'investment_id',
      populate: [
        { path: 'investment_type_id', select: 'name' },
        { path: 'financer_id', select: 'name email' }
      ]
    });

    console.log("backend first---",participations)

    // Step 2: Format the response
    const investmentsData = participations.map(part => {
      const inv = part.investment_id;
      const expectedROI = inv?.expected_roi || 0;
      const actualROI = inv?.actual_roi || 0;

      return {
        investment_id: inv._id,
        investment_title: inv.investment_title,
        investment_type: inv.investment_type_id?.name || 'N/A',
        financer: inv.financer_id?.name || 'N/A',
        amount_invested: part.amount_invested,
        bought_date: part.joined_at,
        tenure_months: inv.tenure_months,
        remaining_months: inv.tenure_months - monthsSince(part.joined_at),
        expected_roi: expectedROI,
        actual_roi: actualROI,
        performance_percent: calculatePerformance(expectedROI, actualROI),
        performance_status: inv.performance_status || 'N/A',
        last_roi_update: inv.last_roi_update
      };
    }
    
  );
      console.log("backend second---",participations)


    res.json({ success: true, data: investmentsData });
  } catch (err) {
    console.error("Error in getMyActiveInvestmentsController:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};


// get top performing investments

export const getTopInvestments = async (req, res) => {
  try {
    const financerId = req.userId;

    // Only get Live investments by this financer that have actual ROI
    const topInvestments = await Investment.find({
      financer_id: financerId,
      status: 'Live',
      actual_roi: { $ne: null }
    })
      .sort({ actual_roi: -1 }) // Highest ROI first
      .limit(2)
      .select('investment_title actual_roi expected_roi tenure_months risk_level');

    // Fallback: if less than 2 with actual ROI, fetch with expected ROI
    if (topInvestments.length < 2) {
      const fillCount = 2 - topInvestments.length;

      const fallbackInvestments = await Investment.find({
        financer_id: financerId,
        status: 'Live',
        actual_roi: null
      })
        .sort({ expected_roi: -1 })
        .limit(fillCount)
        .select('investment_title actual_roi expected_roi tenure_months risk_level investment_description');

      topInvestments.push(...fallbackInvestments);
    }

    res.status(200).json({
      success: true,
      data: topInvestments
    });
  } catch (err) {
    console.error('Top Investments Error:', err.message);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch top investments'
    });
  }
};