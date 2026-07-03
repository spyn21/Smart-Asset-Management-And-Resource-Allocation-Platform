import { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import api from '../services/api';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = () => {
    api.get('/notifications')
      .then((res) => setNotifications(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchNotifications(); }, []);

  const markRead = async (id) => {
    await api.patch(`/notifications/${id}/read`);
    fetchNotifications();
  };

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    fetchNotifications();
  };

  if (loading) {
    return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" /></div>;
  }

  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-gray-500 mt-1">{unread} unread</p>
        </div>
        {unread > 0 && (
          <button className="btn-secondary text-sm" onClick={markAllRead}>Mark all read</button>
        )}
      </div>

      <div className="space-y-2">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`card flex gap-3 cursor-pointer transition-colors ${
              !n.read ? 'border-primary-200 bg-primary-50/50' : ''
            }`}
            onClick={() => !n.read && markRead(n.id)}
          >
            <div className={`p-2 rounded-lg h-fit ${!n.read ? 'bg-primary-100' : 'bg-gray-100'}`}>
              <Bell size={18} className={!n.read ? 'text-primary-600' : 'text-gray-400'} />
            </div>
            <div className="flex-1">
              <h3 className={`text-sm font-medium ${!n.read ? 'text-gray-900' : 'text-gray-600'}`}>
                {n.title}
              </h3>
              <p className="text-sm text-gray-500 mt-0.5">{n.message}</p>
              <p className="text-xs text-gray-400 mt-1">
                {new Date(n.createdAt).toLocaleString()}
              </p>
            </div>
          </div>
        ))}
        {notifications.length === 0 && (
          <div className="text-center py-12 text-gray-500">No notifications yet.</div>
        )}
      </div>
    </div>
  );
}
