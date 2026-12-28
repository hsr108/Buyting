export default function finalPrice(product) {
  return product?.discountedPrice ?? product?.price ?? 0;
}
