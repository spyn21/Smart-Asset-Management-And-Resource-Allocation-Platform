function computeAssetStatus(quantityAvailable, quantityTotal) {
  if (quantityAvailable <= 0) return 'UNAVAILABLE';
  if (quantityAvailable < quantityTotal) return 'PARTIALLY_AVAILABLE';
  return 'AVAILABLE';
}

module.exports = { computeAssetStatus };
