const express      = require('express');
const http         = require('http');
const mongoose     = require('mongoose');
const cors         = require('cors');
const helmet       = require('helmet');
const morgan       = require('morgan');
const compression  = require('compression');
const cookieParser = require('cookie-parser');
const mongoSanitize= require('express-mongo-sanitize');
const hpp          = require('hpp');
const rateLimit    = require('express-rate-limit');
const path         = require('path');
require('dotenv').config();

const { initSocket }   = require('./sockets/socketManager');
const { connectDB }    = require('./config/database');
const { logger }       = require('./utils/logger');
const errorHandler     = require('./middleware/errorHandler');

/* ── Route Imports ───────────────────────────────────────────── */
const authRoutes         = require('./routes/auth');
const userRoutes         = require('./routes/users');
const mechanicRoutes     = require('./routes/mechanics');
const bookingRoutes      = require('./routes/bookings');
const serviceRoutes      = require('./routes/services');
const paymentRoutes      = require('./routes/payments');
const reviewRoutes       = require('./routes/reviews');
const rewardRoutes       = require('./routes/rewards');
const notifRoutes        = require('./routes/notifications');
const trackingRoutes     = require('./routes/tracking');
const vehicleRoutes      = require('./routes/vehicles');
const subscriptionRoutes = require('./routes/subscriptions');
const adminRoutes        = require('./routes/admin');

const app    = express();
const server = http.createServer(app);

/* ── Socket.IO ───────────────────────────────────────────────── */
initSocket(server);

/* ── Security ────────────────────────────────────────────────── */
app.use(helmet({ crossOriginEmbedderPolicy: false }));
app.use(mongoSanitize());
app.use(hpp());

/* ── Rate Limiting ───────────────────────────────────────────── */
app.use('/api/', rateLimit({ windowMs: 15*60*1000, max: 300 }));
app.use('/api/v1/auth/', rateLimit({ windowMs: 15*60*1000, max: 20 }));

/* ── Core Middleware ─────────────────────────────────────────── */
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors({
  origin:  [process.env.CLIENT_URL || 'http://localhost:5173'],
  credentials: true,
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
}));
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

/* ── Routes ──────────────────────────────────────────────────── */
const API = '/api/v1';
app.use(`${API}/auth`,          authRoutes);
app.use(`${API}/users`,         userRoutes);
app.use(`${API}/mechanics`,     mechanicRoutes);
app.use(`${API}/bookings`,      bookingRoutes);
app.use(`${API}/services`,      serviceRoutes);
app.use(`${API}/payments`,      paymentRoutes);
app.use(`${API}/reviews`,       reviewRoutes);
app.use(`${API}/rewards`,       rewardRoutes);
app.use(`${API}/notifications`, notifRoutes);
app.use(`${API}/tracking`,      trackingRoutes);
app.use(`${API}/vehicles`,      vehicleRoutes);
app.use(`${API}/subscriptions`, subscriptionRoutes);
app.use(`${API}/admin`,         adminRoutes);

/* ── Health Check ────────────────────────────────────────────── */
app.get('/health', (req, res) => res.json({ success: true, status: 'healthy', uptime: process.uptime() }));

/* ── Error Handler ───────────────────────────────────────────── */
app.use('*', (req, res) => res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` }));
app.use(errorHandler);

/* ── Start Server ────────────────────────────────────────────── */
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  server.listen(PORT, () => logger.info(`🚀 Server on port ${PORT} | ${process.env.NODE_ENV}`));
}).catch(err => { logger.error('DB connection failed', err); process.exit(1); });

process.on('unhandledRejection', err => { logger.error(err); server.close(() => process.exit(1)); });
process.on('SIGTERM',            ()  => { server.close(() => mongoose.connection.close()); });

module.exports = { app, server };
