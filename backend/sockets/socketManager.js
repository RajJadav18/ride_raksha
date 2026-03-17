const { Server } = require('socket.io');
const jwt        = require('jsonwebtoken');
const { logger } = require('../utils/logger');

let io;

const initSocket = (server) => {
  io = new Server(server, {
    cors:         { origin: [process.env.CLIENT_URL || 'http://localhost:5173'], methods: ['GET','POST'], credentials: true },
    pingTimeout:  60000,
    pingInterval: 25000,
  });

  /* ── Auth Middleware ───────────────────────────────────────── */
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
    if (!token) return next(new Error('Auth token required'));
    try {
      const decoded    = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId    = decoded.id;
      socket.userRole  = decoded.role;
      next();
    } catch { next(new Error('Invalid token')); }
  });

  /* ── Connection Handler ────────────────────────────────────── */
  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id} (${socket.userId})`);
    socket.join(`user:${socket.userId}`);
    if (socket.userRole === 'mechanic') socket.join('mechanics');

    socket.on('mechanic:updateLocation', ({ bookingId, latitude, longitude }) => {
      io.to(`booking:${bookingId}`).emit('mechanic:locationUpdated', { mechanicId: socket.userId, latitude, longitude, timestamp: new Date() });
    });

    socket.on('booking:join',  (id) => { socket.join(`booking:${id}`); });
    socket.on('booking:leave', (id) => { socket.leave(`booking:${id}`); });

    socket.on('chat:message', ({ bookingId, message, senderName }) => {
      io.to(`booking:${bookingId}`).emit('chat:newMessage', { senderId: socket.userId, senderName, message, timestamp: new Date() });
    });

    socket.on('booking:statusUpdate', ({ bookingId, status, note }) => {
      io.to(`booking:${bookingId}`).emit('booking:statusChanged', { bookingId, status, note, timestamp: new Date() });
    });

    socket.on('sos:trigger', ({ latitude, longitude, message }) => {
      io.to('mechanics').emit('sos:newAlert', { userId: socket.userId, latitude, longitude, message: message || 'Emergency!', timestamp: new Date() });
    });

    socket.on('mechanic:setAvailability', (isAvailable) => {
      socket.broadcast.emit('mechanic:availabilityChanged', { mechanicId: socket.userId, isAvailable });
    });

    socket.on('disconnect', (reason) => {
      logger.info(`Socket disconnected: ${socket.id} | ${reason}`);
    });
  });

  logger.info('✅ Socket.IO ready');
  return io;
};

const getIO       = () => { if (!io) throw new Error('Socket.IO not init'); return io; };
const emitToUser  = (userId,    event, data) => getIO().to(`user:${userId}`).emit(event, data);
const emitToBooking = (bookingId, event, data) => getIO().to(`booking:${bookingId}`).emit(event, data);
const emitToAll   = (event, data)              => getIO().emit(event, data);

module.exports = { initSocket, getIO, emitToUser, emitToBooking, emitToAll };
