const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  action: {
    type: String,
    enum: [
      'STUDENT_IMPORT',
      'SUBMISSION_APPROVED',
      'SUBMISSION_REJECTED',
      'PASSWORD_RESET',
      'DEADLINE_UPDATED',
      'GATE_FLAG_SET',
      'GATE_EXEMPTION_CHANGED',
      'EXPORT_GENERATED',
      'STUDENT_DEACTIVATED',
    ],
    required: [true, 'Action type is required'],
  },

  performedBy: {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    adminName: String,
    adminRollNo: String,
  },

  affectedStudent: {
    studentId: mongoose.Schema.Types.ObjectId,
    studentName: String,
    studentRollNo: String,
    department: String,
  },

  details: {
    checkpointCode: String,
    subItemCode: String,
    previousStatus: String,
    newStatus: String,
    marksAwarded: Number,
    teacherNote: String,
    previousTier: String,
    newTier: String,
    metadata: mongoose.Schema.Types.Mixed,
  },

  ipAddress: {
    type: String,
    default: '',
  },
  userAgent: {
    type: String,
    default: '',
  },
  timestamp: {
    type: Date,
    default: Date.now,
    immutable: true,
  },
});

// Indexes for efficient querying
auditLogSchema.index({ timestamp: -1 });
auditLogSchema.index({ 'performedBy.adminId': 1 });
auditLogSchema.index({ 'affectedStudent.studentId': 1 });
auditLogSchema.index({ action: 1 });

// ============================================================
// APPEND-ONLY ENFORCEMENT
// Remove all update and delete operations from this model.
// AuditLog documents must NEVER be modified or deleted.
// ============================================================
auditLogSchema.statics.findOneAndUpdate = undefined;
auditLogSchema.statics.findOneAndDelete = undefined;
auditLogSchema.statics.findOneAndRemove = undefined;
auditLogSchema.statics.findByIdAndUpdate = undefined;
auditLogSchema.statics.findByIdAndDelete = undefined;
auditLogSchema.statics.updateOne = undefined;
auditLogSchema.statics.updateMany = undefined;
auditLogSchema.statics.deleteOne = undefined;
auditLogSchema.statics.deleteMany = undefined;
auditLogSchema.statics.replaceOne = undefined;

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

module.exports = AuditLog;
