// src/config/razorpay.js

import Razorpay from "razorpay";
import logger from "../utils/logger.js";

// Check for Razorpay credentials in environment variables
let razorpay = null;

if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
  logger.error("WARNING: Razorpay Key ID or Key Secret is not defined in .env file. Razorpay payment functionality will be unavailable.");
} else {
  // Create and export the single, configured Razorpay instance
  razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

export { razorpay };
