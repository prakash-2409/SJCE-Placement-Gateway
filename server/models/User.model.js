const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
  },
  rollNo: {
    type: String,
    required: [true, 'Roll number is required'],
    unique: true,
    uppercase: true,
    trim: true,
  },
  department: {
    type: String,
    required: [true, 'Department is required'],
    trim: true,
  },
  batch: {
    type: Number,
    default: 2028,
  },
  role: {
    type: String,
    enum: ['student', 'admin'],
    required: [true, 'Role is required'],
  },
  passwordHash: {
    type: String,
    required: [true, 'Password is required'],
  },
  isFirstLogin: {
    type: Boolean,
    default: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },

  // GATE exemption fields
  hasGateScore: {
    type: Boolean,
    default: false,
  },
  gateExemptedCheckpoints: {
    type: [String],
    validate: {
      validator: function (v) {
        return v.length <= 3;
      },
      message: 'Maximum 3 checkpoints can be exempted with GATE score',
    },
    default: [],
  },
  gateConfirmed: {
    type: Boolean,
    default: false,
  },

  // Cached scoring fields — NEVER set from client, always derived server-side
  totalMarks: {
    type: Number,
    default: 0,
  },
  tierEligibility: {
    type: String,
    enum: ['above_10lpa', 'above_5lpa', 'upto_5lpa', 'not_eligible'],
    default: 'not_eligible',
  },

  // Admin metadata for imports
  importedAt: {
    type: Date,
  },
  importedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Indexes
userSchema.index({ department: 1, role: 1 });
userSchema.index({ tierEligibility: 1 });

// Ensure password hash is never returned in queries by default
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  delete obj.__v;
  return obj;
};

const User = mongoose.model('User', userSchema);

module.exports = User;
