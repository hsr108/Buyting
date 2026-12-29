import mongoose from "mongoose";

/**
 * User Activity Model
 * Logs what visitors do in the shop
 */
const userActivitySchema = new mongoose.Schema({
  userId: {
    type: String, // the UUID from PostgreSQL
    required: false, // Changed to false to allow anonymous tracking
    index: true
  },
  productId: {
    type: String,
    required: false, // Changed to false for non-product activities like search
    index: true
  },
  activityType: {
    type: String,
    enum: [
      "view", 
      "search", 
      "wishlist_add", 
      "wishlist_remove", 
      "cart_add", 
      "cart_remove", 
      "purchase", 
      "review",
      "category_browse",
      "page_visit"
    ],
    required: true,
    index: true
  },
  // Store additional data based on activity type
  metadata: {
    searchQuery: String,
    reviewRating: Number,
    timeSpent: Number, // Time spent viewing product in seconds
    purchaseQuantity: Number,
    clickSource: String, // Where the user clicked from (homepage, category page, search results)
    categoryId: String, // For category browsing
    resultCount: Number, // For search results
    // Additional fields for different activity types
    pageUrl: String,
    referrer: String
  },
  // Store device and session information
  context: {
    device: String,
    platform: String,
    browser: String,
    referrer: String,
    location: String,
    userAgent: String,
    sessionId: String,
    ipAddress: String
  },
  // For anonymous users
  isAnonymous: {
    type: Boolean,
    default: false,
    index: true
  },
  anonymousId: {
    type: String, // Can be session ID or fingerprint for anonymous users
    index: true
  }
}, {
  timestamps: true
});

// MongoDB deletes each log 180 days after it was saved.
userActivitySchema.index({ createdAt: 1 }, { expireAfterSeconds: 180 * 24 * 60 * 60 });

// Create compound indexes for better performance
userActivitySchema.index({ userId: 1, activityType: 1, createdAt: -1 });
userActivitySchema.index({ productId: 1, activityType: 1, createdAt: -1 });
userActivitySchema.index({ anonymousId: 1, activityType: 1, createdAt: -1 });
userActivitySchema.index({ isAnonymous: 1, activityType: 1, createdAt: -1 });

/**
 * Static method to log user activity with better error handling
 * @param {Object} activityData - Activity data to log
 */
userActivitySchema.statics.logActivity = async function(activityData) {
  try {
    // Validate and clean the activity data
    const cleanedData = {
      activityType: activityData.activityType,
      metadata: activityData.metadata || {},
      context: activityData.context || {},
      createdAt: new Date()
    };

    // The routes check the ids before they log. Without a user, the visitor is anonymous.
    if (activityData.userId) {
      cleanedData.userId = activityData.userId;
      cleanedData.isAnonymous = false;
    } else {
      cleanedData.isAnonymous = true;
      // Use session ID or generate anonymous ID for tracking
      cleanedData.anonymousId = activityData.anonymousId || 
                               activityData.context?.sessionId || 
                               `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    if (activityData.productId) {
      cleanedData.productId = activityData.productId;
    }

    return await this.create(cleanedData);
  } catch (error) {
    console.error("Error logging user activity:", error.message);
    // Don't throw error here - a failed log must not stop the customer
    return null;
  }
};

export const UserActivity = mongoose.model("UserActivity", userActivitySchema);
