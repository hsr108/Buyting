// "c" is the category, "parent" is the category above it.
export const categoryFields = `
    c.id AS "_id", c.name, c.description, c.created_at AS "createdAt", c.updated_at AS "updatedAt",
    CASE WHEN parent.id IS NOT NULL
         THEN json_build_object('_id', parent.id, 'name', parent.name)
    END AS "parentCategory"`;

export const categoryTables = "categories c LEFT JOIN categories parent ON parent.id = c.parent_id";

// Products a customer can see in this category
export const productCount = `
    (SELECT count(*)::int FROM products p WHERE p.category_id = c.id AND p.status = 'active') AS "productCount"`;
