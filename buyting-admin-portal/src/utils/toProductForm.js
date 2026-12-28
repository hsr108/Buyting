export default function toProductForm(product) {
  return {
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price ?? '',
    stock: product?.stock ?? '',
    category: product?.category?._id || '',
    features: product?.features || [],
    specifications: product?.specifications || {},
    customizationOptions: product?.customizationOptions || [],
  };
}
