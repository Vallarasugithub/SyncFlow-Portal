const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const router = express.Router();

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

// @route   POST /api/auth/register
// @desc    Register a new user (used for seeding & admin creating users)
router.post('/register', async (req, res) => {
  try {
    const { userId, password, role, fullName } = req.body;

    if (!userId || !password || !role) {
      return res
        .status(400)
        .json({ message: 'userId, password, and role are required' });
    }

    const existing = await User.findOne({ userId: userId.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      userId,
      password,
      role,
      fullName: fullName || userId,
    });

    res.status(201).json({
      _id: user._id,
      userId: user.userId,
      role: user.role,
      fullName: user.fullName,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate user, return JWT + user info
router.post('/login', async (req, res) => {
  try {
    const { userId, password, role } = req.body;

    if (!userId || !password || !role) {
      return res
        .status(400)
        .json({ message: 'userId, password, and role are all required' });
    }

    const user = await User.findOne({ userId: userId.toLowerCase() });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (user.role !== role) {
      return res
        .status(403)
        .json({ message: `Role mismatch. You are registered as ${user.role}` });
    }

    res.json({
      _id: user._id,
      userId: user.userId,
      role: user.role,
      fullName: user.fullName,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;