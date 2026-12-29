import { randomUUID } from "node:crypto";
import { placeOrder } from "../../../db/placeOrder.js";
import { pool } from "../../../db/postgres.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

const CASH_ON_DELIVERY_PIN_CODES = ["110044", "721302", "712248", "110049"];

export const createOrder = asyncHandler(async (req, res) => {
    const { shippingAddressId, paymentMethod } = req.body;

    const { rows: [address] } = await pool.query(
        `SELECT street AS "addressLine1", city, state, postal_code AS "postalCode", country
         FROM addresses WHERE id = $1 AND user_id = $2`,
        [shippingAddressId, req.user._id]
    );
    if (!address) throw new ApiError(404, "Address not found");
    if (!CASH_ON_DELIVERY_PIN_CODES.includes(address.postalCode)) {
        throw new ApiError(400, "Cash on delivery is not available for your location");
    }

    const order = await placeOrder({
        userId: req.user._id,
        key: randomUUID(), // Step 5: the shop will send this key
        // A copy, so changing the address later does not change this order.
        address: { fullName: req.user.name, phone: req.user.phone, ...address },
        paymentMethod,
        status: "confirmed"
    });

    return res.status(201).json(
        new ApiResponse(201, { order, paymentRequired: false }, "Order placed successfully with Cash on Delivery")
    );
});