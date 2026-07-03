const prisma = require('../config/db');

async function listAuditLogs(req, res) {
  const { entity, limit = 50 } = req.query;

  const logs = await prisma.auditLog.findMany({
    where: entity ? { entity } : undefined,
    include: { user: { select: { id: true, name: true, email: true } } },
    orderBy: { createdAt: 'desc' },
    take: parseInt(limit, 10),
  });

  res.json(logs);
}

module.exports = { listAuditLogs };
