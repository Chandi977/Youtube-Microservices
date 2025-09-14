import express from 'express';
import {
  getFeed,
  recommendedVideos,
  recommendChannels,
  getWatchHistory,
  getLikedVideos,
  getHistory,
} from '../controllers/feed.controllers.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Protect all routes with authentication middleware
router.use(verifyJWT);

// Get feed based on subscriptions
router.get('/feed', getFeed);

// Get recommended videos
router.get('/recommended', recommendedVideos);

// Get recommended channels
router.get('/channel', recommendChannels);

// Get user's watch history (videos user has watched)
router.get('/watch-history', getWatchHistory);

// Get liked videos for current user
router.get('/liked', getLikedVideos);

// Get complete view history (all views for the user)
router.get('/history', getHistory);

export default router;
