// routes/healthcheck.routes.js
import express from 'express';
import mongoose from 'mongoose';
// import { isRedisEnabled, redisGet } from '../utils/upstash.js';

const router = express.Router();

router.get('/', async (req, res) => {
  res.status(200).json({
    success: true,
    status: {
      mongo: mongoStatus,
    },
  });
});

export default router;
