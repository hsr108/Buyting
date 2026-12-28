const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

export default function formatPrice(amount) {
  return rupees.format(amount || 0);
}
