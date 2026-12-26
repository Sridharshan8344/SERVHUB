import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import path from 'path';

import authRouter from './routes/auth';
import providersRouter from './routes/providers';
import bookingsRouter from './routes/bookings';
import onboardingRouter from './routes/onboarding';
import reviewsRouter from './routes/reviews';
import adminRouter from './routes/admin';
import { registerBookingEvents } from './socket/bookingEvents';

const app = express();
const httpServer = createServer(app);

const io = new SocketIOServer(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Attach io to req
app.use((req: any, _res, next) => {
  req.io = io;
  next();
});

// Routes
app.use('/api/auth', authRouter);
app.use('/api/providers', providersRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/onboarding', onboardingRouter);
app.use('/api/reviews', reviewsRouter);
app.use('/api/admin', adminRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', app: 'ServHub', tagline: 'Find. Book. Fix.', timestamp: new Date().toISOString() });
});

// Socket.IO
registerBookingEvents(io);

const PORT = parseInt(process.env.PORT || '5000', 10);
httpServer.listen(PORT, () => {
  console.log(`\n🚀 ServHub Backend running on http://localhost:${PORT}`);
  console.log(`📍 Find. Book. Fix.\n`);
});

export { io };
