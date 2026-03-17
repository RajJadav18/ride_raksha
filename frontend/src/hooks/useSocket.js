import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuthStore } from '../context/AuthContext.jsx';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export function useSocket() {
  const { accessToken, user } = useAuthStore();
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!accessToken || !user) return;

    socketRef.current = io(SOCKET_URL, {
      auth:             { token: accessToken },
      transports:       ['websocket', 'polling'],
      reconnection:     true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    const socket = socketRef.current;

    socket.on('connect',    () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));
    socket.on('connect_error', (err) => console.warn('Socket error:', err.message));

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setIsConnected(false);
    };
  }, [accessToken, user]);

  const joinBooking = useCallback((bookingId) => {
    socketRef.current?.emit('booking:join', bookingId);
  }, []);

  const leaveBooking = useCallback((bookingId) => {
    socketRef.current?.emit('booking:leave', bookingId);
  }, []);

  const sendMessage = useCallback((bookingId, message) => {
    socketRef.current?.emit('chat:message', {
      bookingId,
      message,
      senderId:   user?._id,
      senderName: user?.name,
    });
  }, [user]);

  const triggerSOS = useCallback((latitude, longitude) => {
    socketRef.current?.emit('sos:trigger', { latitude, longitude, message: 'Emergency SOS!' });
  }, []);

  const on = useCallback((event, handler) => {
    socketRef.current?.on(event, handler);
    return () => socketRef.current?.off(event, handler);
  }, []);

  const emit = useCallback((event, data) => {
    socketRef.current?.emit(event, data);
  }, []);

  return { socket: socketRef.current, isConnected, joinBooking, leaveBooking, sendMessage, triggerSOS, on, emit };
}
