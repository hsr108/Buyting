import { confirmPayment } from "../../db/confirmPayment.js";
import { ApiError } from "../../utils/ApiError.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { isSignedBy } from "../../utils/isSignedBy.js";

// Razorpay calls this itself, so a payment counts even when the customer closes the page.
// If we answer with an error, Razorpay sends the same message again later.
export const handleWebhook = asyncHandler(async (req, res) => {
    // req.body is the raw text, because the signature is made from exactly these bytes.
    const isReal = Buffer.isBuffer(req.body)
        && isSignedBy(process.env.RAZORPAY_WEBHOOK_SECRET, req.body, req.get("X-Razorpay-Signature"));
    if (!isReal) throw new ApiError(400, "Wrong signature");

    const { event, payload } = JSON.parse(req.body);
    // A failed payment changes nothing: the customer can try again in the same window.
    if (event === "payment.captured") {
        const { order_id: gatewayOrderId, id: paymentId } = payload.payment.entity;
        await confirmPayment(gatewayOrderId, paymentId);
    }
    return res.status(200).json({ success: true });
});
