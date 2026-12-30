export default function toProductForm(product) {
  return {
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price ?? '',
    discountPercentage: product?.discountPercentage ?? 0,
    stock: product?.stock ?? '',
    stockWas: product?.stock ?? 0, // tells the API if the admin changed the stock
    category: product?.category?._id || '',
    features: product?.features || [],
    specifications: product?.specifications || {},
    customizationOptions: product?.customizationOptions || [],
  };
}
