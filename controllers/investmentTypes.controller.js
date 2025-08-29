import InvestmentType from "../models/InvestmentType.model.js";
import Investment from '../models/Investment.model.js';

// create a new investment type

export const createInvestmentType = async (req, res) => {
  try {
    const { type_name, description } = req.body;

    if (!type_name) return res.status(400).json({ error: 'Type name is required' });

    const existing = await InvestmentType.findOne({ type_name });
    if (existing) return res.status(409).json({ error: 'Type already exists' });

    const newType = await InvestmentType.create({ type_name, description });
    res.status(201).json({ message: 'Investment type created', type: newType });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};


// get all investment types

export const getInvestmentTypes = async (req, res) => {
  try {
    const { active } = req.query;
    const filter = typeof active !== 'undefined' ? { is_active: active === 'true' } : {};

    const types = await InvestmentType.find(filter)
      .populate('investments') 
      .sort({ createdAt: -1 });

    res.json({ message: 'Types fetched', types });
  } catch (err) {
    res.status(500).json({ error: 'Error fetching types', details: err.message });
  }
};



// edit an investment type

export const editInvestmentType = async (req, res) => {
  try {
    const { id } = req.params;
    const { type_name, description } = req.body;

    const updated = await InvestmentType.findByIdAndUpdate(
      id,
      { type_name, description },
      { new: true, runValidators: true }
    );

    if (!updated) return res.status(404).json({ error: 'Type not found' });

    res.json({ message: 'Type updated', type: updated });
  } catch (err) {
    res.status(500).json({ error: 'Update failed', details: err.message });
  }
};


// delete an investment type


export const deleteInvestmentType = async (req, res) => {
  try {
    const { id } = req.params;

    const isUsed = await Investment.findOne({ investment_type_id: id });
    if (isUsed) return res.status(400).json({ error: 'Type is in use and cannot be deleted' });

    const deleted = await InvestmentType.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ error: 'Type not found' });

    res.json({ message: 'Type deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Deletion failed', details: err.message });
  }
};


// toggle investment type active status

export const toggleInvestmentType = async (req, res) => {
  try {
    const { id } = req.params;

    const type = await InvestmentType.findById(id);
    if (!type) return res.status(404).json({ error: 'Type not found' });

    type.is_active = !type.is_active;
    await type.save();

    res.json({ message: `Type ${type.is_active ? 'activated' : 'deactivated'}`, type });
  } catch (err) {
    res.status(500).json({ error: 'Toggle failed', details: err.message });
  }
};


// get statistics for investment types

export const getInvestmentTypeStats = async (req, res) => {
  try {
    const stats = await Investment.aggregate([
      {
        $group: {
          _id: '$investment_type_id',
          count: { $sum: 1 }
        }
      }
    ]);
    res.json({ stats });
  } catch (err) {
    res.status(500).json({ error: 'Error fetching stats', details: err.message });
  }
};
