// What the customer pays, in paise. Filters, sorting and the shown price all use this.
export const finalPaise = "round(p.price_paise * (1 - p.discount_percent / 100.0))";

// Prices are stored in paise and sent in rupees. "p" is products, "c" is categories.
export const productFields = `
    p.id AS "_id", p.name, p.description, p.stock, p.status, p.images, p.features, p.specifications,
    (p.price_paise / 100.0)::float8 AS price,
    p.discount_percent AS "discountPercentage",
    (${finalPaise} / 100)::float8 AS "discountedPrice",
    p.is_featured AS "isFeatured", p.customization_options AS "customizationOptions",
    p.average_rating::float8 AS "averageRating", p.review_count AS "reviewCount",
    p.created_at AS "createdAt", p.updated_at AS "updatedAt",
    json_build_object('_id', c.id, 'name', c.name) AS category`;

export const productTables = "products p JOIN categories c ON c.id = p.category_id";
