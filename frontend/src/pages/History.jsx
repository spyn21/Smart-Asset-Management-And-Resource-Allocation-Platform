import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

export default function History() {
  const { isAdmin } = useAuth();
  const [history, setHistory] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = isAdmin && showAll ? { all: 'true' } : {};
    api.get('/analytics/history', { params })
      .then((res) => setHistory(res.data))
      .finally(() => setLoading(false));
  }, [showAll, isAdmin]);

  if (loading) {
    return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Borrowing History</h1>
          <p className="text-gray-500 mt-1">
            {isAdmin && showAll ? 'System-wide activity' : 'Your borrowing records'}
          </p>
        </div>
        {isAdmin && (
          <button
            className="btn-secondary"
            onClick={() => { setLoading(true); setShowAll(!showAll); }}
          >
            {showAll ? 'Show My History' : 'Show All Activity'}
          </button>
        )}
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left text-gray-500">
              {isAdmin && showAll && <th className="pb-3 font-medium">User</th>}
              <th className="pb-3 font-medium">Asset</th>
              <th className="pb-3 font-medium">Qty</th>
              <th className="pb-3 font-medium">Period</th>
              <th className="pb-3 font-medium">Status</th>
              <th className="pb-3 font-medium">Requested</th>
            </tr>
          </thead>
          <tbody>
            {history.map((h) => (
              <tr key={h.id} className="border-b border-gray-100">
                {isAdmin && showAll && <td className="py-3">{h.user.name}</td>}
                <td className="py-3">
                  <div>{h.asset.name}</div>
                  <div className="text-xs text-gray-500">{h.asset.category}</div>
                </td>
                <td className="py-3">{h.quantity}</td>
                <td className="py-3 text-gray-500">
                  {new Date(h.startDate).toLocaleDateString()} — {new Date(h.endDate).toLocaleDateString()}
                </td>
                <td className="py-3"><StatusBadge status={h.status} /></td>
                <td className="py-3 text-gray-500">{new Date(h.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {history.length === 0 && (
          <div className="text-center py-8 text-gray-500">No history records.</div>
        )}
      </div>
    </div>
  );
}
