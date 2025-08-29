import Investment from "../models/Investment.model.js";
import User from "../models/user.model.js";
import FundAllocation from "../models/FundAllocation.model.js";
import sendNotification from "../utils/sendNotification.js";
import InvestmentParticipation from '../models/InvestmentParticipation.model.js';
import updateInvestorInvestmentSummary from "../utils/updateInvestorInvestmentSummary.js";

export const getInvestorInvestmentDropdownController = async (req, res) => {
  try {
    const financerId = req.userId; // from auth middleware

    // Get all investments by financer that have interested investors
    const investments = await Investment.find({
      financer_id: financerId,
      interested_investors: { $exists: true, $not: { $size: 0 } }
    })
      .populate('interested_investors.investor_id', 'name email')
      .select('investment_title interested_investors');
    const dropdown = [];
    for (const inv of investments) {
      for (const interestedInvestor of inv.interested_investors) {
        // Check if the investor_id was properly populated
        if (interestedInvestor.investor_id) {
          dropdown.push({
            investor_id: interestedInvestor.investor_id._id,
            investor_name: interestedInvestor.investor_id.name,
            investment_id: inv._id,
            investment_title: inv.investment_title
          });
        }
      }
    }
    res.json({ success: true, data: dropdown });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};



export const recordFundReceivedController = async (req, res) => {
  try {
    const {
      financer_id,
      investor_id,
      investment_id,
      amount,
      payment_reference
    } = req.body;

    const receiptFile = req.file?.path;

    const record = await FundAllocation.create({
      financer_id,
      investor_id,
      investment_id,
      amount,
      payment_reference,
      receipt_file: receiptFile,
      status: 'Received'
    });

    // Check for existing participation
    const existingParticipation = await InvestmentParticipation.findOne({
      investor_id,
      investment_id
    });

    if (existingParticipation) {
      // Add to existing investment amount
      existingParticipation.amount_invested += Number(amount);
      if (!existingParticipation.proof_file_url && receiptFile) {
        existingParticipation.proof_file_url = receiptFile;
      }
      await existingParticipation.save();
    } else {
      // Create new participation
      await InvestmentParticipation.create({
        investor_id,
        investment_id,
        amount_invested: Number(amount),
        proof_file_url: receiptFile,
        status: 'Approved' // or 'Pending' if you want a review flow
      });
    }
    await updateInvestorInvestmentSummary(investor_id);


    //  Send notification to investor
    await sendNotification(investor_id, {
      type: 'fund',
      title: 'Fund Received',
      message: `Your payment of $${amount} has been recorded for the investment and fund allocation is complete.`
    });

    res.status(201).json({ message: 'Fund received and participation updated.', data: record });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};



export const uploadFundReportsController = async (req, res) => {
  try {
    const {
      financer_id,
      investor_id,
      investment_id,
      report_month,
      report_year
    } = req.body;

    const files = req.files;

    const existingRecord = await FundAllocation.findOne({
      financer_id,
      investor_id,
      investment_id
    });

    if (!existingRecord) {
      return res.status(404).json({ message: 'Fund record not found for given investor and investment.' });
    }

    if (report_month) existingRecord.report_month = report_month;
    if (report_year) existingRecord.report_year = Number(report_year);

    const documentsToPush = [];

    if (files?.fund_allocation_report?.[0]) {
      documentsToPush.push({
        uploaded_by: financer_id,
        document_type: 'Fund_Allocation_Report',
        file_path: files.fund_allocation_report[0].path,
        file_name: files.fund_allocation_report[0].originalname
      });
    }

    if (files?.company_profit_report?.[0]) {
      documentsToPush.push({
        uploaded_by: financer_id,
        document_type: 'Company_Profit_Report',
        file_path: files.company_profit_report[0].path,
        file_name: files.company_profit_report[0].originalname
      });
    }

    if (files?.balance_sheet?.[0]) {
      documentsToPush.push({
        uploaded_by: financer_id,
        document_type: 'Balance_Sheet',
        file_path: files.balance_sheet[0].path,
        file_name: files.balance_sheet[0].originalname
      });
    }

    if (documentsToPush.length > 0) {
      existingRecord.supporting_documents.push(...documentsToPush);
    }

    await existingRecord.save();

    res.status(200).json({ message: 'Reports uploaded and saved.', data: existingRecord });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};




export const getFundAllocationHistoryController = async (req, res) => {
  try {
    const financer_id = req.userId; // from auth
    const { month, year } = req.query;

    const filters = { financer_id };
    if (month) filters.report_month = month;
    if (year) filters.report_year = Number(year);

    const history = await FundAllocation.find(filters)
      .populate('investor_id', 'name email')
      .populate({
        path: 'investment_id',
        select: 'investment_title investment_type_id',
        populate: { path: 'investment_type_id', select: 'name' }
      })
      .sort({ created_at: -1 });

    res.json({
      message: 'Fund allocation history fetched successfully.',
      data: history
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const getInvestmentDocumentsForInvestor = async (req, res) => {
  try {
    const investorId = req.userId;
    const { investment_id } = req.query;

    if (!investment_id) {
      return res.status(400).json({ message: 'investment_id is required' });
    }

    const record = await FundAllocation.findOne({
      investor_id: investorId,
      investment_id
    }).populate('supporting_documents.uploaded_by', 'name email');

    if (!record) {
      return res.status(404).json({ message: 'No fund allocation found for this investment' });
    }

    res.json({
      success: true,
      documents: record.supporting_documents
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const investorUploadDocumentController = async (req, res) => {
  try {
    const investorId = req.userId;
    const { investment_id, document_type } = req.body;

    if (!investment_id || !document_type || !req.file?.path) {
      return res.status(400).json({ message: 'Missing required fields or file' });
    }

    const fundAllocation = await FundAllocation.findOne({
      investor_id: investorId,
      investment_id
    });

    if (!fundAllocation) {
      return res.status(404).json({ message: 'Fund allocation not found for this investment' });
    }

    const newDoc = {
      uploaded_by: investorId,
      document_type,
      file_path: req.file.path,
      file_name: req.file.originalname
    };

    fundAllocation.supporting_documents.push(newDoc);
    await fundAllocation.save();

    res.status(201).json({ message: 'Document uploaded successfully', document: newDoc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};