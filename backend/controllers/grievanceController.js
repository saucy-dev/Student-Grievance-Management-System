const Grievance = require('../models/Grievance');
const mongoose = require('mongoose');

// @desc    Create a new grievance
// @route   POST /api/grievances
// @access  Private
const createGrievance = async (req, res) => {
  try {
    const { title, description, category } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ message: 'Please provide title, description, and category' });
    }

    const grievance = await Grievance.create({
      title,
      description,
      category,
      createdBy: req.user._id,
    });

    return res.status(201).json(grievance);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    console.error('Create Grievance Error:', error.message);
    return res.status(500).json({ message: 'Server error while creating grievance' });
  }
};

// @desc    Get all grievances for logged-in user (with optional title search)
// @route   GET /api/grievances
// @route   GET /api/grievances/search?title=xyz
// @access  Private
const getGrievances = async (req, res) => {
  try {
    const { title } = req.query;
    const filter = { createdBy: req.user._id };

    if (title && title.trim() !== '') {
      filter.title = { $regex: title.trim(), $options: 'i' };
    }

    const grievances = await Grievance.find(filter).sort({ createdAt: -1 });
    return res.status(200).json(grievances);
  } catch (error) {
    console.error('Get Grievances Error:', error.message);
    return res.status(500).json({ message: 'Server error while fetching grievances' });
  }
};

// @desc    Get grievance by ID
// @route   GET /api/grievances/:id
// @access  Private
const getGrievanceById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid grievance ID' });
    }

    const grievance = await Grievance.findById(id);

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    // Ensure only the owner can view
    if (grievance.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to access this grievance' });
    }

    return res.status(200).json(grievance);
  } catch (error) {
    console.error('Get Grievance By ID Error:', error.message);
    return res.status(500).json({ message: 'Server error while fetching grievance' });
  }
};

// @desc    Update grievance by ID
// @route   PUT /api/grievances/:id
// @access  Private
const updateGrievance = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid grievance ID' });
    }

    const grievance = await Grievance.findById(id);

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    // Ensure only the owner can update
    if (grievance.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this grievance' });
    }

    const { title, description, category, status } = req.body;

    grievance.title = title || grievance.title;
    grievance.description = description || grievance.description;
    grievance.category = category || grievance.category;
    grievance.status = status || grievance.status;

    const updatedGrievance = await grievance.save();
    return res.status(200).json(updatedGrievance);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    console.error('Update Grievance Error:', error.message);
    return res.status(500).json({ message: 'Server error while updating grievance' });
  }
};

// @desc    Delete grievance by ID
// @route   DELETE /api/grievances/:id
// @access  Private
const deleteGrievance = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid grievance ID' });
    }

    const grievance = await Grievance.findById(id);

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    // Ensure only the owner can delete
    if (grievance.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this grievance' });
    }

    await grievance.deleteOne();
    return res.status(200).json({ message: 'Grievance deleted successfully' });
  } catch (error) {
    console.error('Delete Grievance Error:', error.message);
    return res.status(500).json({ message: 'Server error while deleting grievance' });
  }
};

module.exports = {
  createGrievance,
  getGrievances,
  getGrievanceById,
  updateGrievance,
  deleteGrievance,
};
