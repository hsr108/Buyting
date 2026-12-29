const FAST_PIN_CODES = ["110044", "110049"];

export const getEstimatedDelivery = (orderDate, postalCode) => {
    const date = new Date(orderDate);
    date.setDate(date.getDate() + (FAST_PIN_CODES.includes(postalCode) ? 2 : 5));
    return date;
};