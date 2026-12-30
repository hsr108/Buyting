import { Router } from "express";
import { body } from "express-validator";
import { verifyPayment } from "../controllers/payment/verifyPayment.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validator.middleware.js";

const router = Router();

// The webhook is in app.js, because it needs the raw text of the request.
router.post("/verify",
  verifyJWT,
  body("orderId").isUUID().withMessage("Wrong order id"),
  body(["paymentId", "signature"]).isString().notEmpty().withMessage("Payment details are missing"),
  validate,
  verifyPayment
);

export default router;
