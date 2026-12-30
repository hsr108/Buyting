// Razorpay's own script. It is loaded only when someone pays online.
const loadRazorpay = () =>
  new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = resolve;
    script.onerror = () => reject(new Error('Razorpay did not load'));
    document.body.append(script);
  });

// Opens Razorpay's window. Gives Razorpay's answer after a payment, or null if the customer closes the window.
export default async function openPayment({ order, payment, user }) {
  await loadRazorpay();
  return new Promise((resolve) => {
    new window.Razorpay({
      key: payment.key,
      order_id: payment.gatewayId,
      amount: payment.amount,
      currency: 'INR',
      name: 'Buyting',
      description: `Order ${order.orderNumber}`,
      prefill: { name: user.name, email: user.email, contact: user.phone || '' },
      handler: resolve,
      modal: { ondismiss: () => resolve(null) },
    }).open();
  });
}