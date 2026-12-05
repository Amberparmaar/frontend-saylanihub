import { io } from 'socket.io-client';
import { getAccessToken } from './api.js';

const SOCKET_URL = (import.meta.env.VITE_SOCKET_URL || '').replace(/\/$/, '') || undefined;

let socketInstance = null;

export const connectSocket = (tokenOverride) => {
  const token = tokenOverride || getAccessToken();
  if (!token) return null;

  if (socketInstance) {
    socketInstance.auth = { token };
    if (!socketInstance.connected) {
      socketInstance.connect();
    }
    return socketInstance;
  }

  socketInstance = io(SOCKET_URL, {
    auth: { token },
    withCredentials: true,
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
  });

  return socketInstance;
};

export const getSocket = () => socketInstance;

export const disconnectSocket = () => {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
};
