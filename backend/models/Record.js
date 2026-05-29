const mongoose = require('mongoose');

const recordSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['Active', 'Pending', 'Completed', 'Archived'],
      default: 'Active',
    },
    accessLevel: {
      type: String,
      enum: ['Public', 'Restricted'],
      default: 'Public',
    },
    amount: {
      type: Number,
      default: 0,
    },
    description: {
      type: String,
      default: '',
    },
    ownerId: {
      type: String,
      default: 'system',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Record', recordSchema);