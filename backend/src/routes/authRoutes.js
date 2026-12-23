const express = require('express');
const rateLimit = require('express-rate-limit');
const auth = require('../middleware/auth');
const c = require('../controllers/authController');

const router = express.Router();

// Slows down password guessing
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts. Try again in 15 minutes.' },
});

router.post('/register', limiter, c.register);
router.post('/login', limiter, c.login);
router.post('/google', limiter, c.google);
router.post('/google/link', auth, c.linkGoogle);
router.get('/me', auth, c.getAccount);
router.patch('/me', auth, c.updateAccount);
router.post('/webhook/test', auth, c.testWebhook);

module.exports = router;
