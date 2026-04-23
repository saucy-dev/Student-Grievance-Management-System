const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  createGrievance,
  getGrievances,
  getGrievanceById,
  updateGrievance,
  deleteGrievance,
} = require('../controllers/grievanceController');

// @route   POST /api/grievances
router.post('/', protect, createGrievance);

// @route   GET /api/grievances  (also handles ?title=xyz search via query param)
router.get('/', protect, getGrievances);

// @route   GET /api/grievances/:id
router.get('/:id', protect, getGrievanceById);

// @route   PUT /api/grievances/:id
router.put('/:id', protect, updateGrievance);

// @route   DELETE /api/grievances/:id
router.delete('/:id', protect, deleteGrievance);

module.exports = router;
