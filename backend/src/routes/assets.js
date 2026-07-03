const express = require('express');
const {
  listAssets,
  getAsset,
  createAsset,
  updateAsset,
  deleteAsset,
  getCategories,
  assetValidators,
} = require('../controllers/assetController');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, listAssets);
router.get('/categories', authenticate, getCategories);
router.get('/:id', authenticate, getAsset);
router.post('/', authenticate, requireAdmin, assetValidators, createAsset);
router.put('/:id', authenticate, requireAdmin, assetValidators, updateAsset);
router.delete('/:id', authenticate, requireAdmin, deleteAsset);

module.exports = router;
