import 'dotenv/config';
import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';

import { config } from './index';
import apiRoutes from './routes/index';
import { initSocket } from './sockets/socket.server';
import { errorHandler } from './middleware/error.middleware';
import { connectDB } from './config/database';

const app = express();
const httpServer = http.createServer(app);

// ── Security ────────────────────────────────────────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// ── CORS ─────────────────────────────────────────────────────────────────────
app.use(
  cors({
    origin: config.corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ── Rate Limiting ─────────────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api', limiter);

// ── Body Parsers ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ── Health Check ─────────────────────────────────────────────────────────────
app.get('/', (_, res) => {
  res.json({ message: '🗳️ VoPoI API is running', version: '1.0.0', env: config.nodeEnv });
});

// ── API Routes ────────────────────────────────────────────────────────────────
app.use('/api', apiRoutes);

// ── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// ── Global Error Handler ──────────────────────────────────────────────────────
app.use(errorHandler);

// ── Socket.IO ─────────────────────────────────────────────────────────────────
initSocket(httpServer);

// ── Start Server ──────────────────────────────────────────────────────────────
const start = async () => {
  await connectDB();
  httpServer.listen(config.port, () => {
    console.log(`\n🚀 VoPoI Server running on port ${config.port}`);
    console.log(`   Mode: ${config.nodeEnv}`);
    console.log(`   API:  http://localhost:${config.port}/api\n`);
  });
};

start().catch((err) => {
  console.error('❌ Failed to start server:', err);
  process.exit(1);
});

export default app;
