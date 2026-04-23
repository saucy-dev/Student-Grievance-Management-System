const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');
const {
  getAllGrievances,
  updateGrievanceStatus,
  getAllStudents,
  getAdminStats,
} = require('../controllers/adminController');

// All routes below require: valid JWT + admin role
router.use(protect, adminOnly);

// GET /api/admin/stats
router.get('/stats', getAdminStats);

// GET /api/admin/grievances  (supports ?title=, ?status=, ?category= filters)
router.get('/grievances', getAllGrievances);

// PUT /api/admin/grievances/:id/status
router.put('/grievances/:id/status', updateGrievanceStatus);

// GET /api/admin/students
router.get('/students', getAllStudents);

module.exports = router;
