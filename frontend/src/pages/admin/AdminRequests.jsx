import { useState, useEffect } from 'react';
import { Check, X, Package } from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';

export default function AdminRequests() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('PENDING');
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState('');

  const fetchBookings = () => {
    const params = filter ? { status: filter } : {};
    api.get('/bookings', { params })
      .then((res) => setBookings(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchBookings(); }, [filter]);

  const handleAction = async (id, action) => {
    try {
      await api.patch(`/bookings/${id}/${action}`, { adminNote: note || undefined });
      setNote('');
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.error || `${action} failed`);
    }
  };

  const handleIssue = async (id) => {
    try {
      await api.patch(`/bookings/${id}/issue`);
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.error || 'Issue failed');
    }
  };

  if (loading) {
    return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Booking Requests</h1>
          <p className="text-gray-500 mt-1">Review and manage booking requests</p>
        </div>
        <select className="input w-auto" value={filter} onChange={(e) => { setLoading(true); setFilter(e.target.value); }}>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="ACTIVE">Active</option>
          <option value="REJECTED">Rejected</option>
          <option value="">All</option>
        </select>
      </div>

      <div className="space-y-3">
        {bookings.map((b) => (
          <div key={b.id} className="card">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold">{b.asset.name}</h3>
                  <StatusBadge status={b.status} />
                </div>
                <p className="text-sm text-gray-500">
                  Requested by <strong>{b.user.name}</strong> ({b.user.email})
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Qty: {b.quantity} · {new Date(b.startDate).toLocaleDateString()} — {new Date(b.endDate).toLocaleDateString()}
                </p>
                {b.purpose && <p className="text-sm text-gray-600 mt-1">Purpose: {b.purpose}</p>}
              </div>

              <div className="flex flex-col gap-2 min-w-[200px]">
                {b.status === 'PENDING' && (
                  <>
                    <input
                      className="input text-sm"
                      placeholder="Admin note (optional)"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <button className="btn-success flex-1 text-sm" onClick={() => handleAction(b.id, 'approve')}>
                        <Check size={16} /> Approve
                      </button>
                      <button className="btn-danger flex-1 text-sm" onClick={() => handleAction(b.id, 'reject')}>
                        <X size={16} /> Reject
                      </button>
                    </div>
                  </>
                )}
                {b.status === 'APPROVED' && (
                  <button className="btn-primary text-sm" onClick={() => handleIssue(b.id)}>
                    <Package size={16} /> Issue Asset
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
        {bookings.length === 0 && (
          <div className="text-center py-12 text-gray-500">No requests found.</div>
        )}
      </div>
    </div>
  );
}
