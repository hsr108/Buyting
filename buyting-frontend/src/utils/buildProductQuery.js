// Turns the filters in the page address into the parameters the API expects.
export default function buildProductQuery({ q, category, minPrice, maxPrice, inStock, sort, page }) {
  const [field, order = 'desc'] = sort.split('-');
  return {
    page,
    limit: 12,
    sort: field,
    order,
    search: q || undefined,
    category: category || undefined,
    minPrice: minPrice || undefined,
    maxPrice: maxPrice || undefined,
    inStock: inStock || undefined,
  };
}
