import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
dotenv.config();
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import mongoSanitize from 'express-mongo-sanitize';
import logger, { requestLogger } from './utils/logger.js';
import errorHandler from './middlewares/errorHandler.middleware.js';

const app = express();

app.use(helmet());
app.use(
  mongoSanitize({
    replaceWith: '_',
    onSanitize: ({ req, key }) => {
      console.warn(`This request[${key}] contained prohibited characters`);
    },
  })
);

const allowedOrigins = [process.env.CORS_ORIGIN || 'http://localhost:3000'];

app.use(
  cors({
    origin: function (origin, callback) {
      // allow requests with no origin (like mobile apps or curl)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      } else {
        return callback(new Error('Not allowed by CORS'), false);
      }
    },
    credentials: true, // allow cookies/auth headers if needed
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '16kb' }));
app.use(express.urlencoded({ extended: true, limit: '16kb' }));
app.use(mongoSanitize());
app.use(cookieParser());

app.use(requestLogger);

// Rate limiting middleware to limit repeated requests to public APIs and/or endpoints
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});
app.use(limiter);

import userRouter from './routes/user.routes.js';
import healthcheckRouter from './routes/healthcheck.routes.js';
app.use('/api/v1/users', userRouter);
app.use('/api/v1/healthcheck', healthcheckRouter);

app.use(errorHandler);

// Heart beat endpoint to check if the server is running
const HEART_TICKER_INTERVAL = 5 * 60 * 1000; // 5 minutes

setInterval(async () => {
  try {
    const url = process.env.APP_URL || 'http://localhost:8001';
    await fetch(url + '/api/v1/healthcheck');
    logger.info('Heart beat sent to', url);
    logger.info(`[HeartTicker] Pinged ${url} to stay awake `);
  } catch (err) {
    logger.error('[HeartTicker] Error in pinging self', err);
  }
}, HEART_TICKER_INTERVAL);

export default app;
