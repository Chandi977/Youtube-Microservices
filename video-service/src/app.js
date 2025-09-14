import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
dotenv.config();
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import hpp from 'hpp';
// import xssClean from 'xss-clean';
import mongoSanitize from 'express-mongo-sanitize';
import compression from 'compression';
import fetch from 'node-fetch';

import logger, { requestLogger } from './utils/logger.js';
import { isRedisEnabled } from './utils/upstash.js';
import errorHandler from './middlewares/errorHandler.middleware.js';

const app = express();

// ------------------------
// Security middlewares
// ------------------------
app.use(helmet());
app.use(hpp());
// app.use(xssClean());
app.use(mongoSanitize());
app.use(compression());

// ------------------------
// CORS
// ------------------------
const allowedOrigins = [
  process.env.CORS_ORIGIN || 'http://localhost:3000',
  'https://youtube-frontend.vercel.app',
];
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) callback(null, true);
      else callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Range', 'Accept-Ranges'],
    exposedHeaders: ['Content-Range', 'Accept-Ranges', 'Content-Length'],
  })
);

app.use(express.json({ limit: '16kb' }));
app.use(express.urlencoded({ extended: true, limit: '16kb' }));
app.use(cookieParser());
app.use(express.static('public'));

// ------------------------
// Request Logger
// ------------------------
app.use(requestLogger);

// ------------------------
// Rate Limiter
// ------------------------
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: {
    success: false,
    message: 'Too many requests from this IP, try again later',
  },
});
app.use(limiter);

// ------------------------
// Routes
// ------------------------

import healthcheckRouter from './routes/healthcheck.routes.js';
import videoRouter from './routes/video.routes.js';
import feedsRouter from './routes/feed.routes.js';

app.use('/api/v1/healthcheck', healthcheckRouter);
app.use('/api/v1/user-feed', feedsRouter);
app.use('/api/v1/videos', videoRouter);

app.use(errorHandler);
if (isRedisEnabled) logger.info('Redis is enabled');
else logger.warn('Redis is not enabled');

// ------------------------
// Heart Ticker
// ------------------------
const HEART_TICKER_INTERVAL = 5 * 60 * 1000;
setInterval(async () => {
  try {
    const url = process.env.APP_URL || 'http://localhost:8002';
    await fetch(url);
    logger.info(`[HeartTicker] Pinged ${url} to stay awake`);
  } catch (err) {
    logger.error('[HeartTicker] Failed:', err);
  }
}, HEART_TICKER_INTERVAL);

// console.log('[DEBUG] app.js loaded successfully');

export default app;
