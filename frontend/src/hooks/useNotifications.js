import { useState, useEffect, useCallback } from 'react';
import { notifAPI } from '../utils/api.js';
import { useAuth }  from '../context/AuthContext.jsx';
import { useSocket } from './useSocket.js';

export function useNotifications() {
  const { user }  = useAuth();
  const { on }    = useSocket();
  const [notifications, setNotifications] = useState([]);
  const [unread,         setUnread]        = useState(0);
  const [loading,        setLoading]       = useState(false);

  const fetch = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data } = await notifAPI.getAll();
      setNotifications(data.notifications);
      setUnread(data.unread);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [user]);

  const markAllRead = useCallback(async () => {
    await notifAPI.readAll();
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    setUnread(0);
  }, []);

  // Fetch on mount
  useEffect(() => { fetch(); }, [fetch]);

  // Real-time new notifications via socket
  useEffect(() => {
    const off = on('notification:new', (notif) => {
      setNotifications(prev => [notif, ...prev]);
      setUnread(prev => prev + 1);
    });
    return off;
  }, [on]);

  return { notifications, unread, loading, fetch, markAllRead };
}
