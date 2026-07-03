const STATUS_COLORS = {
  AVAILABLE: 'bg-green-100 text-green-800',
  PARTIALLY_AVAILABLE: 'bg-yellow-100 text-yellow-800',
  UNAVAILABLE: 'bg-red-100 text-red-800',
  MAINTENANCE: 'bg-gray-100 text-gray-800',
  PENDING: 'bg-yellow-100 text-yellow-800',
  APPROVED: 'bg-blue-100 text-blue-800',
  REJECTED: 'bg-red-100 text-red-800',
  ACTIVE: 'bg-purple-100 text-purple-800',
  RETURNED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-gray-100 text-gray-800',
  ISSUED: 'bg-purple-100 text-purple-800',
  OVERDUE: 'bg-red-100 text-red-800',
};

export default function StatusBadge({ status }) {
  const color = STATUS_COLORS[status] || 'bg-gray-100 text-gray-800';
  const label = status?.replace(/_/g, ' ') || 'Unknown';

  return <span className={`badge ${color}`}>{label}</span>;
}
