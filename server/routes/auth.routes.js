const router = require('express').Router();
const { login, changePassword, logout, getMe } = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');

// Public
router.post('/login', login);

// Authenticated (no first-login guard on change-password — that's the point)
router.post('/change-password', authenticate, changePassword);
router.post('/logout', authenticate, logout);
router.get('/me', authenticate, getMe);

module.exports = router;
