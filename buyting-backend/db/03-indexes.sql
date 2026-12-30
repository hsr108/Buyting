-- Lets PostgreSQL search for parts of words without reading every product.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- The text must be written exactly as in findProducts.js, or the index is not used.
CREATE INDEX products_search_idx ON products
  USING GIN ((name || ' ' || description || ' ' || features::text) gin_trgm_ops);

-- The newest products, for the shop page and for one category.
CREATE INDEX products_newest_idx ON products (created_at DESC, id) WHERE status = 'active';
CREATE INDEX products_category_idx ON products (category_id, created_at DESC, id) WHERE status = 'active';