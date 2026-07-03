import { useState, useEffect } from 'react';
import { RotateCcw } from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';

export default function AdminAllocations() {
  const [allocations, setAllocations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAllocations = () => {
    api.get('/bookings/allocations/active')
      .then((res) => setAllocations(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAllocations(); }, []);

  const handleReturn = async (bookingId) => {
    const notes = prompt('Return notes (optional):');
    try {
      await api.patch(`/bookings/${bookingId}/return`, { notes });
      fetchAllocations();
    } catch (err) {
      alert(err.response?.data?.error || 'Return failed');
    }
  };

  const isOverdue = (dueDate) => new Date(dueDate) < new Date();

  if (loading) {
    return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Active Allocations</h1>
        <p className="text-gray-500 mt-1">Manage issued assets and returns</p>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left text-gray-500">
              <th className="pb-3 font-medium">Asset</th>
              <th className="pb-3 font-medium">Borrower</th>
              <th className="pb-3 font-medium">Qty</th>
              <th className="pb-3 font-medium">Issued</th>
              <th className="pb-3 font-medium">Due Date</th>
              <th className="pb-3 font-medium">Status</th>
              <th className="pb-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {allocations.map((a) => {
              const overdue = isOverdue(a.dueDate);
              return (
                <tr key={a.id} className={`border-b border-gray-100 ${overdue ? 'bg-red-50' : ''}`}>
                  <td className="py-3">
                    <div className="font-medium">{a.booking.asset.name}</div>
                    <div className="text-xs text-gray-500">{a.booking.asset.category}</div>
                  </td>
                  <td className="py-3">
                    <div>{a.booking.user.name}</div>
                    <div className="text-xs text-gray-500">{a.booking.user.email}</div>
                  </td>
                  <td className="py-3">{a.quantity}</td>
                  <td className="py-3 text-gray-500">{new Date(a.issuedAt).toLocaleDateString()}</td>
                  <td className={`py-3 ${overdue ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
                    {new Date(a.dueDate).toLocaleDateString()}
                    {overdue && ' (Overdue)'}
                  </td>
                  <td className="py-3">
                    <StatusBadge status={overdue ? 'OVERDUE' : a.status} />
                  </td>
                  <td className="py-3">
                    <button className="btn-success text-xs" onClick={() => handleReturn(a.bookingId)}>
                      <RotateCcw size={14} /> Return
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {allocations.length === 0 && (
          <div className="text-center py-8 text-gray-500">No active allocations.</div>
        )}
      </div>
    </div>
  );
}
