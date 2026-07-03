import { useState, useEffect } from 'react';
import { Search, Filter, Calendar } from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function Assets() {
  const [assets, setAssets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    quantity: 1,
    startDate: '',
    endDate: '',
    purpose: '',
  });
  const [available, setAvailable] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/assets'),
      api.get('/assets/categories'),
    ]).then(([assetsRes, catRes]) => {
      setAssets(assetsRes.data);
      setCategories(catRes.data);
    }).finally(() => setLoading(false));
  }, []);

  const filtered = assets.filter((a) => {
    const matchSearch = !search || a.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = !category || a.category === category;
    return matchSearch && matchCat;
  });

  const checkAvailability = async (assetId, start, end) => {
    if (!start || !end) return;
    const res = await api.get('/bookings/availability', {
      params: { assetId, startDate: start, endDate: end },
    });
    setAvailable(res.data?.available ?? res.data);
  };

  const openBooking = (asset) => {
    setSelectedAsset(asset);
    setBookingForm({ quantity: 1, startDate: '', endDate: '', purpose: '' });
    setAvailable(null);
    setError('');
    setSuccess('');
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/bookings', {
        assetId: selectedAsset.id,
        ...bookingForm,
      });
      setSuccess('Booking request submitted successfully!');
      setTimeout(() => setSelectedAsset(null), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Booking failed');
    }
  };

  if (loading) {
    return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Browse Assets</h1>
        <p className="text-gray-500 mt-1">Search and request shared resources</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            className="input pl-10"
            placeholder="Search assets..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <select
            className="input pl-10 pr-8 appearance-none min-w-[180px]"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((asset) => (
          <div key={asset.id} className="card hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="font-semibold">{asset.name}</h3>
                <p className="text-xs text-primary-600 mt-0.5">{asset.category}</p>
              </div>
              <StatusBadge status={asset.status} />
            </div>
            <p className="text-sm text-gray-600 mb-4 line-clamp-2">{asset.description}</p>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">
                Available: <strong>{asset.quantityAvailable}</strong> / {asset.quantityTotal}
              </span>
              <button
                className="btn-primary text-xs"
                onClick={() => openBooking(asset)}
                disabled={asset.quantityAvailable === 0 || asset.status === 'MAINTENANCE'}
              >
                <Calendar size={14} />
                Book
              </button>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-gray-500">No assets found matching your criteria.</div>
      )}

      {selectedAsset && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md">
            <h3 className="text-lg font-semibold mb-1">Book: {selectedAsset.name}</h3>
            <p className="text-sm text-gray-500 mb-4">{selectedAsset.category}</p>

            {error && <div className="mb-3 p-2 bg-red-50 text-red-700 text-sm rounded-lg">{error}</div>}
            {success && <div className="mb-3 p-2 bg-green-50 text-green-700 text-sm rounded-lg">{success}</div>}

            <form onSubmit={handleBooking} className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Quantity</label>
                <input
                  type="number"
                  className="input"
                  min={1}
                  max={selectedAsset.quantityAvailable}
                  value={bookingForm.quantity}
                  onChange={(e) => setBookingForm({ ...bookingForm, quantity: parseInt(e.target.value) })}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Start Date</label>
                  <input
                    type="date"
                    className="input"
                    value={bookingForm.startDate}
                    onChange={(e) => {
                      const val = e.target.value;
                      setBookingForm({ ...bookingForm, startDate: val });
                      checkAvailability(selectedAsset.id, val, bookingForm.endDate);
                    }}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">End Date</label>
                  <input
                    type="date"
                    className="input"
                    value={bookingForm.endDate}
                    onChange={(e) => {
                      const val = e.target.value;
                      setBookingForm({ ...bookingForm, endDate: val });
                      checkAvailability(selectedAsset.id, bookingForm.startDate, val);
                    }}
                    required
                  />
                </div>
              </div>
              {available !== null && (
                <p className={`text-sm ${available >= bookingForm.quantity ? 'text-green-600' : 'text-red-600'}`}>
                  {available} unit(s) available for selected dates
                </p>
              )}
              <div>
                <label className="block text-sm font-medium mb-1">Purpose</label>
                <textarea
                  className="input"
                  rows={2}
                  value={bookingForm.purpose}
                  onChange={(e) => setBookingForm({ ...bookingForm, purpose: e.target.value })}
                  placeholder="Event name or purpose..."
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" className="btn-secondary flex-1" onClick={() => setSelectedAsset(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">Submit Request</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
