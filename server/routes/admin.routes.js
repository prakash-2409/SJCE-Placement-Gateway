const router = require('express').Router();
const { authenticate, requirePasswordChanged } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { upload } = require('../middleware/upload.middleware');
const {
  importStudents,
  listStudents,
  getStudentDetail,
  resetPassword,
  deactivateStudent,
  getVerificationQueue,
  reviewSubmission,
  getShortlist,
  exportCSV,
  getAuditLogs,
  updateDeadline,
  getCheckpoints,
} = require('../controllers/admin.controller');

// All admin routes require auth + admin role + password changed
router.use(authenticate, requirePasswordChanged, requireRole('admin'));

// Student management
router.post('/students/import', upload.single('file'), importStudents);
router.get('/students', listStudents);
router.get('/students/:id', getStudentDetail);
router.post('/students/:id/reset-password', resetPassword);
router.patch('/students/:id/deactivate', deactivateStudent);

// Verification queue
router.get('/queue', getVerificationQueue);
router.patch('/submissions/:submissionId/review', reviewSubmission);

// Shortlist & Export
router.get('/shortlist', getShortlist);
router.get('/export', exportCSV);

// Audit logs
router.get('/audit-logs', getAuditLogs);

// Checkpoint management
router.get('/checkpoints', getCheckpoints);
router.patch('/checkpoints/:code/deadline', updateDeadline);

module.exports = router;
