import PublicDocument from '../models/PublicDocument.model.js';

export const uploadDocument = async (req, res) => {
  try {
    const { document_title, document_type, description } = req.body;
    const file = req.file;

    if (!file) return res.status(400).json({ message: 'No file uploaded' });

    const doc = await PublicDocument.create({
      financer_id: req.userId,
      document_title,
      document_type,
      description,
      file_name: file.originalname,
      file_url: file.path,
      file_size: file.size
    });

    res.status(201).json({ success: true, data: doc });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


export const getDocuments = async (req, res) => {
  try {
    const { type, search, page = 1, limit = 10 } = req.query;
    const query = { financer_id: req.userId };

    if (type && type !== 'All') {
      query.document_type = type;
    }

    if (search) {
      query.document_title = { $regex: search, $options: 'i' };
    }

    const docs = await PublicDocument.find(query)
      .sort({ uploaded_at: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const count = await PublicDocument.countDocuments(query);

    res.json({ success: true, data: docs, total: count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};



export const deleteDocument = async (req, res) => {
  try {
    const { docId } = req.params;
    const doc = await PublicDocument.findOneAndDelete({
      _id: docId,
      financer_id: req.userId
    });

    if (!doc) return res.status(404).json({ message: 'Document not found' });

    res.json({ success: true, message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
