// Where an admin can move an order from each status. Cancelled and refunded orders are finished,
// because the stock or the money has already gone back.
export const nextOrderStatuses = {
    pending: ["cancelled"],
    confirmed: ["processing", "cancelled"],
    processing: ["shipped", "cancelled"],
    shipped: ["delivered", "cancelled"],
    delivered: ["refunded"],
    cancelled: [],
    refunded: []
};