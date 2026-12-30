-- Allows "online" as a payment method. The customer picks card or UPI in Razorpay's window.
ALTER TABLE orders
  DROP CONSTRAINT orders_payment_method_check,
  ADD CONSTRAINT orders_payment_method_check CHECK (payment_method IN
    ('online', 'upi', 'credit_card', 'debit_card', 'cash_on_delivery'));