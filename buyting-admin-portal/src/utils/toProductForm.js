export default function toProductForm(product) {
  return {
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price ?? '',
    discountPercentage: product?.discountPercentage ?? 0,
    stock: product?.stock ?? '',
    category: product?.category?._id || '',
    features: product?.features || [],
    specifications: product?.specifications || {},
    customizationOptions: product?.customizationOptions || [],
  };
}
