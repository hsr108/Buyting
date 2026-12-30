import { razorpay } from "../../../config/razorpay.js";
import { placeOrder } from "../../../db/placeOrder.js";
import { pool } from "../../../db/postgres.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";
import { startPayment } from "../../../utils/startPayment.js";

const CASH_ON_DELIVERY_PIN_CODES = ["110044", "721302", "712248", "110049"];

export const createOrder = asyncHandler(async (req, res) => {
    const { shippingAddressId, paymentMethod } = req.body;
    const isOnline = paymentMethod === "online";
    if (isOnline && !razorpay) throw new ApiError(503, "Online payment is not available right now");

    const { rows: [address] } = await pool.query(
        `SELECT street AS "addressLine1", city, state, postal_code AS "postalCode", country
         FROM addresses WHERE id = $1 AND user_id = $2`,
        [shippingAddressId, req.user._id]
    );
    if (!address) throw new ApiError(404, "Address not found");
    if (!isOnline && !CASH_ON_DELIVERY_PIN_CODES.includes(address.postalCode)) {
        throw new ApiError(400, "Cash on delivery is not available for your location");
    }

    const order = await placeOrder({
        userId: req.user._id,
        key: req.get("Idempotency-Key"), // the same key again returns the same order
        // A copy, so changing the address later does not change this order.
        address: { fullName: req.user.name, phone: req.user.phone, ...address },
        paymentMethod,
        status: isOnline ? "pending" : "confirmed"
    });

    // The same order was sent again, but too late.
    if (order.status === "cancelled") throw new ApiError(409, "This order was cancelled. Please order again.");

    // After the order is saved, so a slow Razorpay never keeps the products locked.
    const payment = order.status === "pending" ? await startPayment(order._id) : null;

    return res.status(201).json(new ApiResponse(201, { order, payment }, "Order placed successfully"));
});