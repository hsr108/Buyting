// Adds up the orders that are in one of the given statuses.
export default function countOrders(orderStats, statuses) {
  return orderStats.filter(({ status }) => statuses.includes(status)).reduce((sum, { count }) => sum + count, 0);
}
