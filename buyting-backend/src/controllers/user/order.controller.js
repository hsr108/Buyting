import { Order } from "../../models/order.model.js";
import { Product } from "../../models/product.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import mongoose from "mongoose";

const getUserOrders = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    status,
    startDate,
    endDate
  } = req.query;

  const pageNumber = parseInt(page);
  const limitNumber = parseInt(limit);
  const skip = (pageNumber - 1) * limitNumber;

  const filter = { user: req.user._id };

  if (status) {
    filter.status = status;
  }

  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) {
      const endOfDay = new Date(endDate);
      endOfDay.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = endOfDay;
    }
  }

  const totalOrders = await Order.countDocuments(filter);

  const orders = await Order.find(filter)
    .populate("items.product", "name images price")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNumber)
    .lean();

  const enrichedOrders = orders.map(order => ({
    ...order,
    canBeCancelled: ["pending", "confirmed"].includes(order.status),
    canBeReturned: order.status === "delivered",
    itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
    deliveryDate: getEstimatedDelivery(order.createdAt, order.shippingAddress.postalCode)
  }));

  const pagination = {
    total: totalOrders,
    page: pageNumber,
    limit: limitNumber,
    pages: Math.ceil(totalOrders / limitNumber),
    hasNext: pageNumber < Math.ceil(totalOrders / limitNumber),
    hasPrev: pageNumber > 1
  };

  return res.status(200).json(
    new ApiResponse(200, { orders: enrichedOrders, pagination }, "Orders retrieved successfully")
  );
});

const getOrderById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid order ID");
  }

  const order = await Order.findOne({
    _id: id,
    user: req.user._id
  })
    .populate("items.product", "name description images price")
    .lean();

  if (!order) {
    throw new ApiError(404, "Order not found");
  }
  
  const enrichedOrder = {
    ...order,
    canBeCancelled: ["pending", "confirmed"].includes(order.status),
    canBeReturned: order.status === "delivered",
    itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
    deliveryDate: getEstimatedDelivery(order.createdAt, order.shippingAddress.postalCode),
    timeline: getOrderTimeline(order)
  };

  return res.status(200).json(
    new ApiResponse(200, enrichedOrder, "Order retrieved successfully")
  );
});

const cancelOrder = asyncHandler(async (req, res) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const { id } = req.params;
      const { reason } = req.body;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(400, "Invalid order ID");
      }

      const order = await Order.findOne({
        _id: id,
        user: req.user._id
      }).session(session);

      if (!order) {
        throw new ApiError(404, "Order not found");
      }

      if (!["pending", "confirmed"].includes(order.status)) {
        throw new ApiError(400, `Cannot cancel order in ${order.status} status`);
      }

      for (const item of order.items) {
        await Product.findByIdAndUpdate(
          item.product,
          { $inc: { stock: item.quantity } },
          { session }
        );
      }

      order.status = "cancelled";
      order.cancelledAt = new Date();
      order.cancellationReason = reason || "Cancelled by customer";
      await order.save({ session });

      return res.status(200).json(
        new ApiResponse(200, { orderId: order._id, status: order.status }, "Order cancelled successfully")
      );
    });
  } finally {
    await session.endSession();
  }
});

const getOrderTracking = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid order ID");
  }

  const order = await Order.findOne({
    _id: id,
    user: req.user._id
  })
    .select("status orderNumber createdAt updatedAt shippingAddress trackingNumber")
    .lean();

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  const trackingInfo = {
    orderId: order._id,
    orderNumber: order.orderNumber,
    status: order.status,
    trackingNumber: order.trackingNumber,
    estimatedDelivery: getEstimatedDelivery(order.createdAt, order.shippingAddress.postalCode),
    timeline: getOrderTimeline(order),
    shippingAddress: order.shippingAddress
  };

  return res.status(200).json(
    new ApiResponse(200, trackingInfo, "Order tracking information retrieved successfully")
  );
});

function getEstimatedDelivery(orderDate, postalCode) {
  const deliveryDays = postalCode === "110044" || postalCode === "110049" ? 2 : 5;
  const estimatedDate = new Date(orderDate);
  estimatedDate.setDate(estimatedDate.getDate() + deliveryDays);
  return estimatedDate;
}

function getOrderTimeline(order) {
  const timeline = [
    { status: "pending", label: "Order Placed", timestamp: order.createdAt, completed: true }
  ];
  if (["confirmed", "processing", "shipped", "delivered"].includes(order.status)) {
    timeline.push({ status: "confirmed", label: "Order Confirmed", timestamp: order.updatedAt, completed: true });
  }
  if (["processing", "shipped", "delivered"].includes(order.status)) {
    timeline.push({ status: "processing", label: "Order Processing", timestamp: order.updatedAt, completed: true });
  }
  if (["shipped", "delivered"].includes(order.status)) {
    timeline.push({ status: "shipped", label: "Order Shipped", timestamp: order.updatedAt, completed: true });
  }
  if (order.status === "delivered") {
    timeline.push({ status: "delivered", label: "Order Delivered", timestamp: order.updatedAt, completed: true });
  }
  if (order.status === "cancelled") {
    timeline.push({ status: "cancelled", label: "Order Cancelled", timestamp: order.cancelledAt || order.updatedAt, completed: true });
  }
  return timeline;
}

export {
  getUserOrders,
  getOrderById,
  cancelOrder,
  getOrderTracking
};
