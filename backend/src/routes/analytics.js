const express = require('express');
const { getDashboardStats, getBorrowingHistory } = require('../controllers/analyticsController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/dashboard', authenticate, getDashboardStats);
router.get('/history', authenticate, getBorrowingHistory);

module.exports = router;
