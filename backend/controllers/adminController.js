const Grievance = require('../models/Grievance');
const Student = require('../models/Student');
const mongoose = require('mongoose');

// @desc    Get ALL grievances (admin view) with optional filters
// @route   GET /api/admin/grievances
// @access  Admin
const getAllGrievances = async (req, res) => {
  try {
    const { title, status, category } = req.query;
    const filter = {};

    if (title && title.trim()) {
      filter.title = { $regex: title.trim(), $options: 'i' };
    }
    if (status && ['Pending', 'Resolved'].includes(status)) {
      filter.status = status;
    }
    if (category && ['Academic', 'Hostel', 'Transport', 'Other'].includes(category)) {
      filter.category = category;
    }

    const grievances = await Grievance.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json(grievances);
  } catch (error) {
    console.error('Admin Get Grievances Error:', error.message);
    return res.status(500).json({ message: 'Server error while fetching all grievances' });
  }
};

// @desc    Update status of any grievance
// @route   PUT /api/admin/grievances/:id/status
// @access  Admin
const updateGrievanceStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid grievance ID' });
    }

    if (!status || !['Pending', 'Resolved'].includes(status)) {
      return res.status(400).json({ message: 'Status must be Pending or Resolved' });
    }

    const grievance = await Grievance.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email');

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    return res.status(200).json(grievance);
  } catch (error) {
    console.error('Admin Update Status Error:', error.message);
    return res.status(500).json({ message: 'Server error while updating status' });
  }
};

// @desc    Get all registered students
// @route   GET /api/admin/students
// @access  Admin
const getAllStudents = async (req, res) => {
  try {
    const students = await Student.find({ role: 'student' })
      .select('-password')
      .sort({ createdAt: -1 });

    return res.status(200).json(students);
  } catch (error) {
    console.error('Admin Get Students Error:', error.message);
    return res.status(500).json({ message: 'Server error while fetching students' });
  }
};

// @desc    Get dashboard summary stats
// @route   GET /api/admin/stats
// @access  Admin
const getAdminStats = async (req, res) => {
  try {
    const [total, pending, resolved, studentCount] = await Promise.all([
      Grievance.countDocuments(),
      Grievance.countDocuments({ status: 'Pending' }),
      Grievance.countDocuments({ status: 'Resolved' }),
      Student.countDocuments({ role: 'student' }),
    ]);

    return res.status(200).json({ total, pending, resolved, studentCount });
  } catch (error) {
    console.error('Admin Stats Error:', error.message);
    return res.status(500).json({ message: 'Server error while fetching stats' });
  }
};

module.exports = {
  getAllGrievances,
  updateGrievanceStatus,
  getAllStudents,
  getAdminStats,
};
