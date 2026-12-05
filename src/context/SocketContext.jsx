import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, getAccessToken } from '../services/api.js';
import { connectSocket, disconnectSocket } from '../services/socket.js';
import { useAuth } from './AuthContext.jsx';
import { useToast } from './ToastContext.jsx';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [onlineUserIds, setOnlineUserIds] = useState([]);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const res = await apiRequest('/api/notifications');
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch {
      // ignore transient error
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      disconnectSocket();
      setSocket(null);
      setIsConnected(false);
      setNotifications([]);
      setUnreadCount(0);
      setOnlineUserIds([]);
      return;
    }

    fetchNotifications();

    const token = getAccessToken();
    const sock = connectSocket(token);
    if (!sock) return;

    setSocket(sock);

    const onConnect = () => setIsConnected(true);
    const onDisconnect = () => setIsConnected(false);

    const onNewNotification = (notif) => {
      if (!notif || !notif._id) return;
      setNotifications((prev) => {
        if (prev.some((n) => String(n._id) === String(notif._id))) return prev;
        return [notif, ...prev];
      });
      setUnreadCount((c) => c + 1);
      addToast({
        title: notif.title,
        message: notif.message,
        type: 'info',
      });
    };

    const onPresenceUpdate = ({ onlineUserIds: ids }) => {
      if (Array.isArray(ids)) setOnlineUserIds(ids);
    };

    sock.on('connect', onConnect);
    sock.on('disconnect', onDisconnect);
    sock.on('notification:new', onNewNotification);
    sock.on('presence:update', onPresenceUpdate);

    if (sock.connected) setIsConnected(true);

    return () => {
      sock.off('connect', onConnect);
      sock.off('disconnect', onDisconnect);
      sock.off('notification:new', onNewNotification);
      sock.off('presence:update', onPresenceUpdate);
    };
  }, [user, fetchNotifications, addToast]);

  const markNotificationRead = async (id) => {
    await apiRequest(`/api/notifications/${id}/read`, { method: 'PATCH' });
    setNotifications((prev) =>
      prev.map((n) => (String(n._id) === String(id) ? { ...n, isRead: true } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const markAllNotificationsRead = async () => {
    await apiRequest('/api/notifications/read-all', { method: 'PATCH' });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        notifications,
        unreadCount,
        onlineUserIds,
        fetchNotifications,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used within SocketProvider');
  return ctx;
};
