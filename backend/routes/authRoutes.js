const express = require('express');
const router = express.Router();
const { registerStudent, loginStudent } = require('../controllers/authController');

// @route   POST /api/register
router.post('/register', registerStudent);

// @route   POST /api/login
router.post('/login', loginStudent);

module.exports = router;
