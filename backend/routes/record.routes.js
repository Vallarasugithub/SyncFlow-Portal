const express = require('express');
const Record = require('../models/Record');
const { protect } = require('../middleware/auth');
const router = express.Router();

// All record routes require login
router.use(protect);

// @route   GET /api/records
// @desc    Get records filtered by user's access level
router.get('/', async (req, res) => {
  try {
    let query = {};
    // General Users only see Public records; Admins see all
    if (req.user.role === 'General User') {
      query.accessLevel = 'Public';
    }
    const records = await Record.find(query).sort({ createdAt: -1 });
    res.json({
      userRole: req.user.role,
      totalRecords: records.length,
      records,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;