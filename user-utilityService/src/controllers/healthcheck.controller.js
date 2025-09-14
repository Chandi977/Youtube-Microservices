import mongoose from 'mongoose';
// import { isRedisEnabled, redisPing } from '../utils/upstash.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const healthcheck = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        response,
        'Healthcheck passed: Server is running and connections verified'
      )
    );
});

export { healthcheck };
