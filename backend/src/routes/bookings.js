const express = require('express');
const {
  createBooking,
  listBookings,
  getBooking,
  approveBooking,
  rejectBooking,
  issueAsset,
  returnAsset,
  getActiveAllocations,
  checkAvailability,
  bookingValidators,
} = require('../controllers/bookingController');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, listBookings);
router.get('/availability', authenticate, checkAvailability);
router.get('/allocations/active', authenticate, requireAdmin, getActiveAllocations);
router.get('/:id', authenticate, getBooking);
router.post('/', authenticate, bookingValidators, createBooking);
router.patch('/:id/approve', authenticate, requireAdmin, approveBooking);
router.patch('/:id/reject', authenticate, requireAdmin, rejectBooking);
router.patch('/:id/issue', authenticate, requireAdmin, issueAsset);
router.patch('/:id/return', authenticate, requireAdmin, returnAsset);

module.exports = router;
