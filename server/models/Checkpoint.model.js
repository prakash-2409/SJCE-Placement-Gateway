const mongoose = require('mongoose');

const subItemSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
  },
  label: {
    type: String,
    required: true,
  },
  tier: {
    type: String,
    enum: ['tier1', 'tier2', 'tier3'],
    required: true,
  },
  marksOnApproval: {
    type: Number,
    required: true,
  },
}, { _id: false });

const tierConfigSchema = new mongoose.Schema({
  maxMarks: {
    type: Number,
    required: true,
  },
  minRequiredItems: {
    type: Number,
    default: 0,
  },
  description: {
    type: String,
    default: '',
  },
}, { _id: false });

const checkpointSchema = new mongoose.Schema({
  code: {
    type: String,
    enum: [
      'coding_problems',
      'open_source',
      'competition',
      'certificates',
      'cp_rating',
      'project',
      'aptitude',
      'weekly_skillrank',
    ],
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  deadline: {
    type: Date,
    required: true,
  },
  tiers: {
    tier1: tierConfigSchema,
    tier2: tierConfigSchema,
    tier3: tierConfigSchema,
  },
  subItems: [subItemSchema],
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

const Checkpoint = mongoose.model('Checkpoint', checkpointSchema);

module.exports = Checkpoint;
