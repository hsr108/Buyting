// Money is stored in paise and sent in rupees. "o" is orders.
export const orderFields = `
    o.id AS "_id", o.order_number AS "orderNumber", o.status,
    (o.total_paise / 100.0)::float8 AS total,
    o.payment_method AS "paymentMethod", o.payment_status AS "paymentStatus",
    o.shipping_address AS "shippingAddress", o.cancelled_at AS "cancelledAt",
    o.created_at AS "createdAt", o.updated_at AS "updatedAt",
    o.status IN ('pending', 'confirmed') AS "canBeCancelled",
    (SELECT sum(quantity)::int FROM order_items WHERE order_id = o.id) AS "itemCount"`;