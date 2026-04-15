const router = require('express').Router();
const { authenticate, requirePasswordChanged } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { upload } = require('../middleware/upload.middleware');
const {
  getDashboard,
  getCheckpoints,
  getSubmissions,
  updateGateStatus,
} = require('../controllers/student.controller');
const { createSubmission } = require('../controllers/submission.controller');

// All student routes require auth + student role + password changed
router.use(authenticate, requirePasswordChanged, requireRole('student'));

// Dashboard
router.get('/dashboard', getDashboard);

// Checkpoints
router.get('/checkpoints', getCheckpoints);

// Submissions
router.get('/submissions', getSubmissions);
router.post('/submissions', upload.single('file'), createSubmission);

// GATE exemption
router.patch('/gate', updateGateStatus);

module.exports = router;
