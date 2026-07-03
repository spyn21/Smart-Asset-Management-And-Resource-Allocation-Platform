const prisma = require('../config/db');

async function getDashboardStats(req, res) {
  const [
    totalAssets,
    availableAssets,
    activeBookings,
    pendingRequests,
    overdueReturns,
    totalUsers,
    assets,
    bookingsByStatus,
    recentActivity,
  ] = await Promise.all([
    prisma.asset.count(),
    prisma.asset.aggregate({ _sum: { quantityAvailable: true } }),
    prisma.booking.count({ where: { status: 'ACTIVE' } }),
    prisma.booking.count({ where: { status: 'PENDING' } }),
    prisma.allocation.count({
      where: {
        status: 'ISSUED',
        dueDate: { lt: new Date() },
      },
    }),
    prisma.user.count({ where: { role: 'USER' } }),
    prisma.asset.findMany({
      select: { id: true, name: true, category: true, quantityTotal: true, quantityAvailable: true },
    }),
    prisma.booking.groupBy({
      by: ['status'],
      _count: { id: true },
    }),
    prisma.booking.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        asset: { select: { name: true } },
        user: { select: { name: true } },
      },
    }),
  ]);

  const utilizationData = await prisma.booking.groupBy({
    by: ['assetId'],
    where: { status: { in: ['ACTIVE', 'RETURNED', 'APPROVED'] } },
    _sum: { quantity: true },
    _count: { id: true },
    orderBy: { _count: { id: 'desc' } },
    take: 10,
  });

  const assetMap = Object.fromEntries(assets.map((a) => [a.id, a]));
  const mostUtilized = utilizationData.map((u) => ({
    name: assetMap[u.assetId]?.name || 'Unknown',
    category: assetMap[u.assetId]?.category || '',
    bookings: u._count.id,
    totalQuantity: u._sum.quantity || 0,
    utilizationRate: assetMap[u.assetId]
      ? Math.round(
          ((assetMap[u.assetId].quantityTotal - assetMap[u.assetId].quantityAvailable) /
            assetMap[u.assetId].quantityTotal) *
            100
        )
      : 0,
  }));

  const categoryBreakdown = assets.reduce((acc, a) => {
    acc[a.category] = (acc[a.category] || 0) + a.quantityTotal;
    return acc;
  }, {});

  const monthlyTrend = await getMonthlyBookingTrend();

  res.json({
    summary: {
      totalAssets,
      totalInventory: availableAssets._sum.quantityAvailable || 0,
      activeBookings,
      pendingRequests,
      overdueReturns,
      totalUsers,
    },
    mostUtilized,
    categoryBreakdown: Object.entries(categoryBreakdown).map(([name, value]) => ({
      name,
      value,
    })),
    bookingsByStatus: bookingsByStatus.map((b) => ({
      status: b.status,
      count: b._count.id,
    })),
    monthlyTrend,
    recentActivity,
    inventoryByCategory: Object.entries(
      assets.reduce((acc, a) => {
        if (!acc[a.category]) acc[a.category] = { total: 0, available: 0 };
        acc[a.category].total += a.quantityTotal;
        acc[a.category].available += a.quantityAvailable;
        return acc;
      }, {})
    ).map(([category, data]) => ({ category, ...data })),
  });
}

async function getMonthlyBookingTrend() {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const bookings = await prisma.booking.findMany({
    where: { createdAt: { gte: sixMonthsAgo } },
    select: { createdAt: true, status: true },
  });

  const months = {};
  for (let i = 0; i < 6; i++) {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    months[key] = { month: key, total: 0, approved: 0, rejected: 0 };
  }

  bookings.forEach((b) => {
    const key = `${b.createdAt.getFullYear()}-${String(b.createdAt.getMonth() + 1).padStart(2, '0')}`;
    if (months[key]) {
      months[key].total++;
      if (b.status === 'APPROVED' || b.status === 'ACTIVE' || b.status === 'RETURNED') {
        months[key].approved++;
      }
      if (b.status === 'REJECTED') months[key].rejected++;
    }
  });

  return Object.values(months);
}

async function getBorrowingHistory(req, res) {
  const where = req.user.role === 'ADMIN' && req.query.all === 'true'
    ? {}
    : { userId: req.user.id };

  const history = await prisma.booking.findMany({
    where,
    include: {
      asset: { select: { id: true, name: true, category: true } },
      user: { select: { id: true, name: true, email: true } },
      allocation: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json(history);
}

module.exports = { getDashboardStats, getBorrowingHistory };
