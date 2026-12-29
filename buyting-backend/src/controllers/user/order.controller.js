import { Order } from "../../models/order.model.js";
import { Product } from "../../models/product.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import mongoose from "mongoose";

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

export { cancelOrder };