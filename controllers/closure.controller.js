import ClosureDocument from "../models/ClosureDocument.model.js";
import InvestmentClosure from "../models/InvestmentClosure.model.js";
import InvestmentParticipation from "../models/InvestmentParticipation.model.js";
import updateInvestorInvestmentSummary from "../utils/updateInvestorInvestmentSummary.js";
import sendNotification from "../utils/sendNotification.js";
import Investment from "../models/Investment.model.js";
import dayjs from "dayjs";

// get all participations for a financer
export const getParticipationsForFinancer = async (req, res) => {
  try {
    const financerId = req.userId;

    // Step 1: Get all investments owned by this financer
    const investments = await Investment.find(
      { financer_id: financerId },
      "_id"
    );
    const investmentIds = investments.map((inv) => inv._id);

    if (!investmentIds.length) {
      return res
        .status(200)
        .json({ message: "No investments found for this financer.", data: [] });
    }

    // Step 2: Get all participations under those investments
    const participations = await InvestmentParticipation.find({
      investment_id: { $in: investmentIds },
    })
      .populate("investment_id")
      .populate("investor_id");

    // Step 3: Map each participation with time left
    const data = participations.map((p) => {
      const investment = p.investment_id;
      const investor = p.investor_id;

      const joinedAt = dayjs(p.joined_at);
      const endDate = joinedAt.add(investment?.tenure_months || 0, "month");
      const now = dayjs();
      const monthsLeft = endDate.diff(now, "month", true); // fractional months

      return {
        participation_id: p._id,
        investment_id: investment._id,
        investment_title: investment.investment_title,
        investor_id: investor._id,
        investor_name: investor.name,
        investor_email: investor.email,
        amount_invested: p.amount_invested,
        status: p.status,
        joined_at: p.joined_at,
        tenure_months: investment.tenure_months,
        time_left:
          monthsLeft > 0 ? `${monthsLeft.toFixed(1)} months left` : "Completed",
      };
    });

    console.log("data of participations :---", participations)

    res.json({ success: true, data });
  } catch (err) {
    console.error("Error fetching participations:", err.message);
    res.status(500).json({ error: "Server error fetching participations" });
  }
};

// initiate a closure

export const initiateClosure = async (req, res) => {
  try {
    const { investor_id, investment_id } = req.body;
    console.log("the bdy f initate ", investor_id, investment_id );
    const financer_id = req.userId;
    if (!financer_id || !investor_id || !investment_id) {
      return res.status(400).json({ error: "All fields are required." });
    }
    console.log("initate closreu firsts step........");
    const existingClosure = await InvestmentClosure.findOne({
      investor_id,
      investment_id,
      is_cancelled: false,
    });

    console.log("exist ot ny--------", existingClosure);

    if (existingClosure) {
      return res
        .status(400)
        .json({
          error: "Closure already initiated for this investment and investor.",
        });
    }

    const closure = await InvestmentClosure.create({
      financer_id,
      investor_id,
      investment_id,
    });
    console.log("cloooooo-------", closure);
    res.status(201).json({ message: "Closure initiated", closure });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// cancel initiate closure 
export const cancelInitiatedClosure = async (req, res) => {
  try {
    const { investor_id, investment_id } = req.body;
    const financer_id = req.userId;
    
    if (!financer_id || !investor_id || !investment_id) {
      return res.status(400).json({ error: "All fields are required." });
    }

    // Find the active closure request
    const existingClosure = await InvestmentClosure.findOne({
      financer_id,
      investor_id,
      investment_id,
      is_cancelled: false,
    });

    if (!existingClosure) {
      return res
        .status(404)
        .json({ error: "No active closure request found to cancel." });
    }

    // Update the closure request to mark it as cancelled
    existingClosure.is_cancelled = true;
    existingClosure.cancelled_at = new Date();
    await existingClosure.save();

    res.status(200).json({ message: "Closure request cancelled successfully", closure: existingClosure });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// update closure status

export const updateClosureStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["Initiated",  "Completed"].includes(status)) {
      return res.status(400).json({ error: "Invalid status." });
    }

    const closure = await InvestmentClosure.findByIdAndUpdate(
      id,
      { closure_status: status },
      { new: true }
    );

    if (!closure) return res.status(404).json({ error: "Closure not found" });

    res.json({ message: "Status updated", closure });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// complete closure

export const completeClosureController = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      final_settlement_amount,
      final_profit_amount,
      payout_reference,
      payout_notes,
      payout_proof_url,
    } = req.body;

    const closure = await InvestmentClosure.findById(id);
    if (!closure) return res.status(404).json({ error: "Closure not found" });

    const investment = await Investment.findById(closure.investment_id);
    if (!investment)
      return res.status(404).json({ error: "Investment not found" });

    closure.actual_roi = investment.actual_roi;

    closure.final_settlement_amount = final_settlement_amount;
    closure.final_profit_amount = final_profit_amount;
    closure.payout_reference = payout_reference;
    closure.payout_notes = payout_notes;
    if (req.file && req.file.path) {
      closure.payout_proof_url = req.file.path;
    }
    closure.payout_date = new Date();
    closure.closure_status = "Completed";
    closure.is_payout_done = true;
    closure.closure_date = new Date();

    await closure.save();

    // Close participation
    await InvestmentParticipation.findOneAndUpdate(
      {
        investor_id: closure.investor_id,
        investment_id: closure.investment_id,
      },
      { status: "Completed" }
    );

    // Recalculate summary for this investor
    await updateInvestorInvestmentSummary(closure.investor_id);

    // Notify investor about closure completion
    await sendNotification(closure.investor_id, {
      type: "investment_update",
      title: "CLosure Approved",
      message: `Your closure request has been approved. 🎉`,
    });

    res.json({
      message: "Closure completed and investor updated.",
      data: closure,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// upload closure document

export const uploadClosureDocuments = async (req, res) => {
  try {
    const { documentsMeta } = req.body;
    const { id } = req.params; // closure ID

    if (!id || !req.files || !documentsMeta) {
      return res.status(400).json({ error: "Missing data." });
    }

    const parsedMeta = JSON.parse(documentsMeta);

    const docs = await Promise.all(
      req.files.map((file, index) => {
        const meta = parsedMeta[index];

        if (
          !meta ||
          ![
            "Final_Settlement_Statement",
            "ROI_Calculation",
            "Investor_Release_Agreement",
            "Tax_Documentation",
            "Signed_Documents",
          ].includes(meta.document_type)
        ) {
          throw new Error(
            `Invalid document type for file: ${file.originalname}`
          );
        }

        return ClosureDocument.create({
          closure_id: id,
          document_type: meta.document_type,
          file_name: file.originalname,
          file_path: file.path,
          is_signed: meta.is_signed || false,
        });
      })
    );

    res.status(201).json({ success: true, documents: docs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// get closure documents with pagination

export const listClosures = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const query = status ? { closure_status: status } : {};

    const closures = await InvestmentClosure.find(query)
      .populate("financer_id investor_id investment_id")
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const count = await InvestmentClosure.countDocuments(query);

    res.json({
      message: "Closures fetched",
      closures,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// get closure documents by ID with document details

export const getClosureDetails = async (req, res) => {
  try {
    const { id } = req.params;
    console.log("id of the clsre", id);

    const closure = await InvestmentClosure.findById(id).populate(
      "financer_id investor_id investment_id"
    );
    console.log("detail----------------", closure);
    if (!closure) return res.status(404).json({ error: "Closure not found" });

    const documents = await ClosureDocument.find({ closure_id: id });
    console.log("closure documents-----", documents);
    res.json({ message: "Closure details", closure, documents });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
