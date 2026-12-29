const STEPS = [
    ["pending", "Order Placed"],
    ["confirmed", "Order Confirmed"],
    ["processing", "Order Processing"],
    ["shipped", "Order Shipped"],
    ["delivered", "Order Delivered"]
];

// The steps this order has reached. We save only the last change, so later steps share its date.
export const getOrderTimeline = ({ status, createdAt, updatedAt, cancelledAt }) => {
    const last = Math.max(0, STEPS.findIndex(([name]) => name === status));
    const timeline = STEPS.slice(0, last + 1).map(([name, label], i) => ({
        status: name, label, timestamp: i === 0 ? createdAt : updatedAt
    }));
    if (status === "cancelled") timeline.push({ status, label: "Order Cancelled", timestamp: cancelledAt });
    return timeline;
};