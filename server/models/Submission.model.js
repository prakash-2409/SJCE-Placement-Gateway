const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Student reference is required'],
  },
  checkpointCode: {
    type: String,
    required: [true, 'Checkpoint code is required'],
  },
  subItemCode: {
    type: String,
    required: [true, 'Sub-item code is required'],
  },

  proofType: {
    type: String,
    enum: ['image', 'pdf', 'link'],
    required: [true, 'Proof type is required'],
  },
  proofUrl: {
    type: String,
    required: [true, 'Proof URL is required'],
  },
  proofPublicId: {
    type: String,
    default: '',
  },

  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },

  marksAwarded: {
    type: Number,
    default: 0,
  },
  teacherNote: {
    type: String,
    default: '',
  },

  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  reviewedAt: {
    type: Date,
  },

  submittedAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },

  isSuperseded: {
    type: Boolean,
    default: false,
  },
});

// Compound index for efficient queries
submissionSchema.index({
  student: 1,
  checkpointCode: 1,
  subItemCode: 1,
  isSuperseded: 1,
});
submissionSchema.index({ status: 1, submittedAt: 1 });
submissionSchema.index({ student: 1, status: 1 });

// Pre-save: update the updatedAt timestamp
submissionSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

const Submission = mongoose.model('Submission', submissionSchema);

module.exports = Submission;
