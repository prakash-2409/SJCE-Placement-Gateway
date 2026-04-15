const AuditLog = require('../models/AuditLog.model');

/**
 * Create an immutable audit log entry.
 * 
 * @param {Object} params
 * @param {string} params.action - Audit action enum value
 * @param {Object} params.performedBy - { adminId, adminName, adminRollNo }
 * @param {Object} [params.affectedStudent] - { studentId, studentName, studentRollNo, department }
 * @param {Object} [params.details] - Additional details about the action
 * @param {Object} [params.req] - Express request object (for IP and user-agent)
 * @param {Object} [params.session] - Mongoose session (for transaction support)
 * @returns {Promise<Object>} The created audit log document
 */
const createAuditLog = async ({
  action,
  performedBy,
  affectedStudent = {},
  details = {},
  req = null,
  session = null,
}) => {
  const logEntry = {
    action,
    performedBy: {
      adminId: performedBy.adminId || performedBy._id,
      adminName: performedBy.adminName || performedBy.name,
      adminRollNo: performedBy.adminRollNo || performedBy.rollNo,
    },
    affectedStudent: affectedStudent.studentId
      ? {
          studentId: affectedStudent.studentId || affectedStudent._id,
          studentName: affectedStudent.studentName || affectedStudent.name,
          studentRollNo: affectedStudent.studentRollNo || affectedStudent.rollNo,
          department: affectedStudent.department,
        }
      : undefined,
    details,
    ipAddress: req
      ? req.ip || req.headers['x-forwarded-for'] || req.connection?.remoteAddress || ''
      : '',
    userAgent: req ? req.headers['user-agent'] || '' : '',
  };

  const options = session ? { session } : {};

  // Use create with array syntax for session support
  const [log] = await AuditLog.create([logEntry], options);
  return log;
};

module.exports = { createAuditLog };
