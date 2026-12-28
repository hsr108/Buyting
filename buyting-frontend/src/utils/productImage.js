export default function productImage(product) {
  const images = product?.images || [];
  return images.find((image) => image.isFeatured)?.url || images[0]?.url || '/no-image.svg';
}
