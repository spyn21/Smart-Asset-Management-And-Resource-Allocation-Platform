const { body, validationResult } = require('express-validator');
const prisma = require('../config/db');
const { logAudit } = require('../utils/audit');
const { computeAssetStatus } = require('../utils/assetStatus');

const assetValidators = [
  body('name').trim().notEmpty(),
  body('category').trim().notEmpty(),
  body('quantityTotal').isInt({ min: 1 }),
  body('description').optional().trim(),
  body('condition').optional().trim(),
];

const VALID_STATUSES = ['AVAILABLE', 'PARTIALLY_AVAILABLE', 'UNAVAILABLE', 'MAINTENANCE', 'NEW'];

async function listAssets(req, res) {
  const { search, category, status } = req.query;
  const where = {};

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { description: { contains: search } },
    ];
  }
  if (category) where.category = category;
  if (status) {
    const normalized = status.toUpperCase();
    where.status = VALID_STATUSES.includes(normalized) ? normalized : status;
  }

  const assets = await prisma.asset.findMany({
    where,
    orderBy: { name: 'asc' },
  });

  res.json(assets);
}

async function getAsset(req, res) {
  const asset = await prisma.asset.findUnique({
    where: { id: req.params.id },
    include: {
      bookings: {
        where: { status: { in: ['PENDING', 'APPROVED', 'ACTIVE'] } },
        select: { id: true, quantity: true, startDate: true, endDate: true, status: true },
      },
    },
  });

  if (!asset) return res.status(404).json({ error: 'Asset not found' });
  const { bookings, ...rest } = asset;
  res.json({ ...rest, activeBookings: bookings });
}

async function createAsset(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, category, description, quantityTotal, condition } = req.body;
  const qty = parseInt(quantityTotal, 10);

  const asset = await prisma.asset.create({
    data: {
      name,
      category,
      description,
      quantityTotal: qty,
      quantityAvailable: qty,
      condition: condition || 'Good',
      status: condition === 'New' ? 'NEW' : computeAssetStatus(qty, qty),
    },
  });

  await logAudit({
    userId: req.user.id,
    action: 'CREATE',
    entity: 'Asset',
    entityId: asset.id,
    details: `Created asset: ${name}`,
  });

  res.status(201).json(asset);
}

async function updateAsset(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const existing = await prisma.asset.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: 'Asset not found' });

  const { name, category, description, quantityTotal, condition, status } = req.body;
  const issued = existing.quantityTotal - existing.quantityAvailable;
  const newTotal = quantityTotal !== undefined ? parseInt(quantityTotal, 10) : existing.quantityTotal;

  if (newTotal < issued) {
    return res.status(400).json({
      error: `Cannot reduce total below currently issued quantity (${issued})`,
    });
  }

  const newAvailable = newTotal - issued;
  const asset = await prisma.asset.update({
    where: { id: req.params.id },
    data: {
      ...(name && { name }),
      ...(category && { category }),
      ...(description !== undefined && { description }),
      ...(condition && { condition }),
      ...(status && { status }),
      quantityTotal: newTotal,
      quantityAvailable: newAvailable,
      status: status || computeAssetStatus(newAvailable, newTotal),
    },
  });

  await logAudit({
    userId: req.user.id,
    action: 'UPDATE',
    entity: 'Asset',
    entityId: asset.id,
    details: `Updated asset: ${asset.name}`,
  });

  res.json(asset);
}

async function deleteAsset(req, res) {
  const existing = await prisma.asset.findUnique({
    where: { id: req.params.id },
    include: { bookings: { where: { status: { in: ['PENDING', 'APPROVED', 'ACTIVE'] } } } },
  });

  if (!existing) return res.status(404).json({ error: 'Asset not found' });
  if (existing.bookings.length > 0) {
    const message = 'Asset has active bookings and cannot be deleted';
    return res.status(400).json({ error: message, message });
  }

  await prisma.asset.delete({ where: { id: req.params.id } });

  await logAudit({
    userId: req.user.id,
    action: 'DELETE',
    entity: 'Asset',
    entityId: req.params.id,
    details: `Deleted asset: ${existing.name}`,
  });

  res.json({ message: 'Asset deleted' });
}

async function getCategories(req, res) {
  const categories = await prisma.asset.findMany({
    select: { category: true },
    distinct: ['category'],
    orderBy: { category: 'asc' },
  });
  res.json(categories.map((c) => c.category));
}

module.exports = {
  listAssets,
  getAsset,
  createAsset,
  updateAsset,
  deleteAsset,
  getCategories,
  assetValidators,
};
