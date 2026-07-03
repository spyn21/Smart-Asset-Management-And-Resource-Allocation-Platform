import { useState, useEffect } from 'react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchBookings = () => {
    const params = filter ? { status: filter } : {};
    api.get('/bookings', { params: { ...params, mine: 'true' } })
      .then((res) => setBookings(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBookings();
  }, [filter]);

  if (loading) {
    return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">My Bookings</h1>
          <p className="text-gray-500 mt-1">Track your asset requests and allocations</p>
        </div>
        <select className="input w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All Status</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="ACTIVE">Active</option>
          <option value="RETURNED">Returned</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      <div className="space-y-3">
        {bookings.map((b) => (
          <div key={b.id} className="card">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold">{b.asset.name}</h3>
                <p className="text-sm text-gray-500">{b.asset.category} · Qty: {b.quantity}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {new Date(b.startDate).toLocaleDateString()} — {new Date(b.endDate).toLocaleDateString()}
                </p>
                {b.purpose && <p className="text-sm text-gray-600 mt-1">Purpose: {b.purpose}</p>}
                {b.adminNote && <p className="text-sm text-amber-600 mt-1">Admin note: {b.adminNote}</p>}
              </div>
              <div className="flex flex-col items-start sm:items-end gap-2">
                <StatusBadge status={b.status} />
                {b.allocation && (
                  <p className="text-xs text-gray-500">
                    Due: {new Date(b.allocation.dueDate).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
        {bookings.length === 0 && (
          <div className="text-center py-12 text-gray-500">No bookings found.</div>
        )}
      </div>
    </div>
  );
}
