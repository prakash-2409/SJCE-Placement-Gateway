const jsonServer = require('json-server');
const cors = require('cors');

const server = jsonServer.create();
const router = jsonServer.router('db.json');
const middlewares = jsonServer.defaults();

server.use(cors({
  origin: true, // Allow all for dev
  credentials: true
}));

server.use(middlewares);
server.use(jsonServer.bodyParser);

let currentUserType = 'admin';

// Custom intercepted endpoints to format data exactly as the frontend expects
server.post('/api/auth/login', (req, res) => {
  const { rollNo } = req.body;
  currentUserType = rollNo === 'ADMIN001' ? 'admin' : 'student';
  res.json({
    success: true,
    data: { role: currentUserType, isFirstLogin: false, name: currentUserType === 'admin' ? 'System Administrator' : 'Demo Student', rollNo }
  });
});

server.get('/api/auth/me', (req, res) => {
  if (currentUserType === 'admin') {
    res.json({
      success: true,
      data: { role: 'admin', isFirstLogin: false, name: 'System Administrator', rollNo: 'ADMIN001' }
    });
  } else {
    res.json({
      success: true,
      data: { role: 'student', isFirstLogin: false, name: 'Alex Student', rollNo: '4JN22CS010', department: 'CSE' }
    });
  }
});

server.post('/api/auth/logout', (req, res) => {
  res.json({ success: true, message: 'Logged out' });
});

// For any POST to /api/student/submissions (file uploads)
server.post('/api/student/submissions', (req, res) => {
  res.json({ success: true, message: 'Proof uploaded (Mocked)' });
});

// For any PATCH to review submissions
server.patch('/api/admin/submissions/:id/review', (req, res) => {
  res.json({ success: true, message: 'Submission reviewed (Mocked)' });
});

// Mock rewriter config
server.use(jsonServer.rewriter({
  '/api/student/dashboard': '/studentDashboard',
  '/api/student/checkpoints': '/studentCheckpoints',
  '/api/student/submissions': '/studentSubmissions',
  '/api/admin/dashboard': '/adminDashboard',
  '/api/admin/queue*': '/adminQueue',
  '/api/admin/checkpoints': '/adminCheckpoints',
  '/api/admin/checkpoints/*': '/adminCheckpoints',
  '/api/admin/students/import': '/adminDashboard',
  '/api/admin/students/:id': '/adminStudentDetail',
  '/api/admin/shortlist*': '/adminShortlist',
  '/api/admin/audit-logs*': '/adminAuditLogs'
}));

// Automatically wrap EVERY db.json read response in our { success: true, data: ... } wrapper
router.render = (req, res) => {
  res.json({
    success: true,
    data: res.locals.data
  });
};

server.use('/api', router);

const PORT = 5000;
server.listen(PORT, () => {
  console.log(`JSON Server is running on port ${PORT} - MOCKING API ENDPOINTS\n`);
  console.log(`Frontend Driven Development Mode Enabled. Removed all MongoDB dependencies.`);
});
