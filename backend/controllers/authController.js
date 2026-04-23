const Student = require('../models/Student');
const generateToken = require('../middleware/generateToken');

// @desc    Register a new student
// @route   POST /api/register
// @access  Public
const registerStudent = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }

    // Check for duplicate email
    const existingStudent = await Student.findOne({ email: email.toLowerCase() });
    if (existingStudent) {
      return res.status(409).json({ message: 'A student with this email already exists' });
    }

    // Create student (password hashed via pre-save hook)
    const student = await Student.create({ name, email, password });

    if (student) {
      const token = generateToken(student._id);
      return res.status(201).json({
        _id: student._id,
        name: student.name,
        email: student.email,
        role: student.role,
        token,
      });
    } else {
      return res.status(400).json({ message: 'Invalid student data, registration failed' });
    }
  } catch (error) {
    // Handle Mongoose duplicate key error
    if (error.code === 11000) {
      return res.status(409).json({ message: 'A student with this email already exists' });
    }
    console.error('Register Error:', error.message);
    return res.status(500).json({ message: 'Server error during registration' });
  }
};

// @desc    Login student
// @route   POST /api/login
// @access  Public
const loginStudent = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    // Find student by email
    const student = await Student.findOne({ email: email.toLowerCase() });
    if (!student) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Verify password
    const isPasswordValid = await student.matchPassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(student._id);
    return res.status(200).json({
      _id: student._id,
      name: student.name,
      email: student.email,
      role: student.role,
      token,
    });
  } catch (error) {
    console.error('Login Error:', error.message);
    return res.status(500).json({ message: 'Server error during login' });
  }
};

module.exports = { registerStudent, loginStudent };
