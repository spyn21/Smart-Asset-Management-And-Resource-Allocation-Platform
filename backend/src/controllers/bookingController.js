const { body, validationResult } = require('express-validator');
const prisma = require('../config/db');
const { logAudit } = require('../utils/audit');
const { createNotification } = require('../utils/notifications');
const { computeAssetStatus } = require('../utils/assetStatus');

const bookingValidators = [
  body('assetId').notEmpty(),
  body('quantity').isInt({ min: 1 }),
  body('startDate').isISO8601(),
  body('endDate').isISO8601(),
  body('purpose').optional().trim(),
];

function serializeBookingDates(booking) {
  if (!booking) return booking;
  const serialized = { ...booking };
  if (serialized.startDate) {
    serialized.startDate = new Date(serialized.startDate).toISOString().slice(0, 10);
  }
  if (serialized.endDate) {
    serialized.endDate = new Date(serialized.endDate).toISOString().slice(0, 10);
  }
  return serialized;
}

async function getAvailableQuantity(assetId, startDate, endDate, excludeBookingId) {
  const asset = await prisma.asset.findUnique({ where: { id: assetId } });
  if (!asset) return null;

  const overlapping = await prisma.booking.findMany({
    where: {
      assetId,
      status: { in: ['PENDING', 'APPROVED', 'ACTIVE'] },
      ...(excludeBookingId && { id: { not: excludeBookingId } }),
      startDate: { lte: new Date(endDate) },
      endDate: { gte: new Date(startDate) },
    },
  });

  const reserved = overlapping.reduce((sum, b) => sum + b.quantity, 0);
  return Math.max(0, asset.quantityTotal - reserved);
}

async function createBooking(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { assetId, quantity, startDate, endDate, purpose } = req.body;
  const qty = parseInt(quantity, 10);
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (end <= start) {
    return res.status(400).json({ error: 'End date must be after start date' });
  }

  const asset = await prisma.asset.findUnique({ where: { id: assetId } });
  if (!asset) return res.status(404).json({ error: 'Asset not found' });
  if (asset.status === 'MAINTENANCE') {
    return res.status(400).json({ error: 'Asset is under maintenance' });
  }

  const available = await getAvailableQuantity(assetId, start, end);
  if (available < qty) {
    return res.status(400).json({
      error: `Insufficient inventory. Only ${available} unit(s) available for the selected dates`,
      message: `Insufficient inventory. Only ${available} unit(s) available for the selected dates`,
      available,
    });
  }

  const booking = await prisma.booking.create({
    data: {
      userId: req.user.id,
      assetId,
      quantity: qty,
      startDate: start,
      endDate: end,
      purpose,
      status: 'PENDING',
    },
    include: {
      asset: { select: { id: true, name: true, category: true } },
      user: { select: { id: true, name: true, email: true } },
    },
  });

  await logAudit({
    userId: req.user.id,
    action: 'CREATE',
    entity: 'Booking',
    entityId: booking.id,
    details: `Booking request for ${asset.name} x${qty}`,
  });

  res.status(201).json(serializeBookingDates(booking));
}

async function listBookings(req, res) {
  const { status, mine } = req.query;
  const where = {};

  if (req.user.role !== 'ADMIN' || mine === 'true') {
    where.userId = req.user.id;
  }
  if (status) where.status = status;

  const bookings = await prisma.booking.findMany({
    where,
    include: {
      asset: { select: { id: true, name: true, category: true, quantityAvailable: true } },
      user: { select: { id: true, name: true, email: true } },
      allocation: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json(bookings);
}

async function getBooking(req, res) {
  const booking = await prisma.booking.findUnique({
    where: { id: req.params.id },
    include: {
      asset: true,
      user: { select: { id: true, name: true, email: true } },
      allocation: true,
    },
  });

  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  if (req.user.role !== 'ADMIN' && booking.userId !== req.user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }

  res.json(booking);
}

async function approveBooking(req, res) {
  const { adminNote } = req.body;
  const booking = await prisma.booking.findUnique({
    where: { id: req.params.id },
    include: { asset: true },
  });

  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  if (booking.status !== 'PENDING') {
    return res.status(400).json({ error: 'Only pending bookings can be approved' });
  }

  const available = await getAvailableQuantity(
    booking.assetId,
    booking.startDate,
    booking.endDate,
    booking.id
  );

  if (available < booking.quantity) {
    return res.status(400).json({
      error: `Insufficient inventory. Only ${available} available.`,
    });
  }

  const updated = await prisma.$transaction(async (tx) => {
    const approved = await tx.booking.update({
      where: { id: booking.id },
      data: { status: 'APPROVED', adminNote },
      include: {
        asset: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });

    const newAvailable = approved.asset.quantityAvailable - booking.quantity;
    await tx.asset.update({
      where: { id: booking.assetId },
      data: {
        quantityAvailable: newAvailable,
        status: computeAssetStatus(newAvailable, approved.asset.quantityTotal),
      },
    });

    return approved;
  });

  await createNotification({
    userId: booking.userId,
    title: 'Booking Approved',
    message: `Your request for ${booking.asset.name} has been approved.`,
    type: 'BOOKING_APPROVED',
  });

  await logAudit({
    userId: req.user.id,
    action: 'APPROVE',
    entity: 'Booking',
    entityId: booking.id,
    details: `Approved booking for ${booking.asset.name}`,
  });

  res.json(updated);
}

async function rejectBooking(req, res) {
  const { adminNote } = req.body;
  const booking = await prisma.booking.findUnique({
    where: { id: req.params.id },
    include: { asset: true },
  });

  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  if (booking.status !== 'PENDING') {
    return res.status(400).json({ error: 'Only pending bookings can be rejected' });
  }

  const updated = await prisma.booking.update({
    where: { id: booking.id },
    data: { status: 'REJECTED', adminNote },
    include: {
      asset: true,
      user: { select: { id: true, name: true, email: true } },
    },
  });

  await createNotification({
    userId: booking.userId,
    title: 'Booking Rejected',
    message: `Your request for ${booking.asset.name} was rejected.${adminNote ? ` Note: ${adminNote}` : ''}`,
    type: 'BOOKING_REJECTED',
  });

  await logAudit({
    userId: req.user.id,
    action: 'REJECT',
    entity: 'Booking',
    entityId: booking.id,
    details: `Rejected booking for ${booking.asset.name}`,
  });

  res.json(updated);
}

async function issueAsset(req, res) {
  const booking = await prisma.booking.findUnique({
    where: { id: req.params.id },
    include: { asset: true, allocation: true },
  });

  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  if (booking.status !== 'APPROVED') {
    return res.status(400).json({ error: 'Only approved bookings can be issued' });
  }
  if (booking.allocation) {
    return res.status(400).json({ error: 'Asset already issued for this booking' });
  }

  const result = await prisma.$transaction(async (tx) => {
    const allocation = await tx.allocation.create({
      data: {
        bookingId: booking.id,
        quantity: booking.quantity,
        dueDate: booking.endDate,
        status: 'ISSUED',
      },
    });

    const updatedBooking = await tx.booking.update({
      where: { id: booking.id },
      data: { status: 'ACTIVE' },
      include: {
        asset: true,
        user: { select: { id: true, name: true, email: true } },
        allocation: true,
      },
    });

    return { allocation, booking: updatedBooking };
  });

  await createNotification({
    userId: booking.userId,
    title: 'Asset Issued',
    message: `${booking.asset.name} has been issued. Due: ${booking.endDate.toLocaleDateString()}`,
    type: 'ASSET_ISSUED',
  });

  await logAudit({
    userId: req.user.id,
    action: 'ISSUE',
    entity: 'Allocation',
    entityId: result.allocation.id,
    details: `Issued ${booking.asset.name} x${booking.quantity}`,
  });

  res.json(result.booking);
}

async function returnAsset(req, res) {
  const { notes } = req.body;
  const booking = await prisma.booking.findUnique({
    where: { id: req.params.id },
    include: { asset: true, allocation: true },
  });

  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  if (booking.status !== 'ACTIVE' || !booking.allocation) {
    return res.status(400).json({ error: 'No active allocation to return' });
  }

  const result = await prisma.$transaction(async (tx) => {
    await tx.allocation.update({
      where: { id: booking.allocation.id },
      data: { status: 'RETURNED', returnedAt: new Date(), notes },
    });

    const asset = await tx.asset.findUnique({ where: { id: booking.assetId } });
    const newAvailable = asset.quantityAvailable + booking.quantity;

    await tx.asset.update({
      where: { id: booking.assetId },
      data: {
        quantityAvailable: newAvailable,
        status: computeAssetStatus(newAvailable, asset.quantityTotal),
      },
    });

    return tx.booking.update({
      where: { id: booking.id },
      data: { status: 'RETURNED' },
      include: {
        asset: true,
        user: { select: { id: true, name: true, email: true } },
        allocation: true,
      },
    });
  });

  await createNotification({
    userId: booking.userId,
    title: 'Asset Returned',
    message: `${booking.asset.name} has been successfully returned.`,
    type: 'ASSET_RETURNED',
  });

  await logAudit({
    userId: req.user.id,
    action: 'RETURN',
    entity: 'Allocation',
    entityId: booking.allocation.id,
    details: `Returned ${booking.asset.name} x${booking.quantity}`,
  });

  res.json(result);
}

async function getActiveAllocations(req, res) {
  const allocations = await prisma.allocation.findMany({
    where: { status: { in: ['ISSUED', 'OVERDUE'] } },
    include: {
      booking: {
        include: {
          asset: { select: { id: true, name: true, category: true } },
          user: { select: { id: true, name: true, email: true } },
        },
      },
    },
    orderBy: { dueDate: 'asc' },
  });

  res.json(allocations);
}

async function checkAvailability(req, res) {
  const assetId = req.query.assetId || req.query.asset;
  const { startDate, endDate } = req.query;
  if (!assetId || !startDate || !endDate) {
    return res.status(400).json({ error: 'assetId, startDate, endDate required' });
  }

  const available = await getAvailableQuantity(assetId, startDate, endDate);
  if (available === null) return res.status(404).json({ error: 'Asset not found' });

  res.json(available);
}

module.exports = {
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
};
