import UpdateDocument from '../models/UpdateDocument.js';

// ✅ Controller to fetch documents linked to a specific Investor Update
export const getDocumentsByInvestorUpdateIdController = async (req, res) => {
  try {
    const { investorUpdateId } = req.params;

    // Fetch all documents where the update_id matches the given Investor Update ID
    const documents = await UpdateDocument.find({ update_id: investorUpdateId });

    res.json({
      message: 'Documents fetched successfully for the investor update',
      data: documents,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
