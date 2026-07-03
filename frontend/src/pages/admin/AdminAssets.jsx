import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';

const EMPTY_FORM = {
  name: '',
  category: '',
  description: '',
  quantityTotal: 1,
  condition: 'Good',
};

export default function AdminAssets() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');

  const fetchAssets = () => {
    api.get('/assets').then((res) => setAssets(res.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchAssets(); }, []);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setModal('create');
    setError('');
  };

  const openEdit = (asset) => {
    setForm({
      name: asset.name,
      category: asset.category,
      description: asset.description || '',
      quantityTotal: asset.quantityTotal,
      condition: asset.condition,
    });
    setModal(asset.id);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (modal === 'create') {
        await api.post('/assets', form);
      } else {
        await api.put(`/assets/${modal}`, form);
      }
      setModal(null);
      fetchAssets();
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this asset?')) return;
    try {
      await api.delete(`/assets/${id}`);
      fetchAssets();
    } catch (err) {
      alert(err.response?.data?.error || 'Delete failed');
    }
  };

  if (loading) {
    return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Manage Assets</h1>
          <p className="text-gray-500 mt-1">Add, edit, and manage inventory</p>
        </div>
        <button className="btn-primary" onClick={openCreate}>
          <Plus size={18} /> Add Asset
        </button>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left text-gray-500">
              <th className="pb-3 font-medium">Name</th>
              <th className="pb-3 font-medium">Category</th>
              <th className="pb-3 font-medium">Available / Total</th>
              <th className="pb-3 font-medium">Status</th>
              <th className="pb-3 font-medium">Condition</th>
              <th className="pb-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {assets.map((a) => (
              <tr key={a.id} className="border-b border-gray-100">
                <td className="py-3 font-medium">{a.name}</td>
                <td className="py-3 text-gray-500">{a.category}</td>
                <td className="py-3">{a.quantityAvailable} / {a.quantityTotal}</td>
                <td className="py-3"><StatusBadge status={a.status} /></td>
                <td className="py-3">{a.condition}</td>
                <td className="py-3">
                  <div className="flex gap-2">
                    <button className="p-1.5 hover:bg-gray-100 rounded" onClick={() => openEdit(a)}>
                      <Pencil size={16} />
                    </button>
                    <button className="p-1.5 hover:bg-red-50 text-red-600 rounded" onClick={() => handleDelete(a.id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">
              {modal === 'create' ? 'Add New Asset' : 'Edit Asset'}
            </h3>
            {error && <div className="mb-3 p-2 bg-red-50 text-red-700 text-sm rounded-lg">{error}</div>}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <input className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea className="input" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Total Quantity</label>
                  <input type="number" className="input" min={1} value={form.quantityTotal} onChange={(e) => setForm({ ...form, quantityTotal: parseInt(e.target.value) })} required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Condition</label>
                  <select className="input" value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}>
                    <option>Excellent</option>
                    <option>Good</option>
                    <option>Fair</option>
                    <option>Poor</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" className="btn-secondary flex-1" onClick={() => setModal(null)}>Cancel</button>
                <button type="submit" className="btn-primary flex-1">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
