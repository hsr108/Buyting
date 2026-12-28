// The API reads lists as JSON text because the form also carries picture files.
export default function toProductBody(values, newImages, imagesToRemove) {
  const body = new FormData();
  Object.entries(values).forEach(([name, value]) => {
    body.append(name, typeof value === 'object' ? JSON.stringify(value) : value);
  });
  newImages.forEach(({ file }) => body.append('images', file));
  // Without "append" the API replaces every old picture with the new ones.
  body.append('imageStrategy', 'append');
  if (imagesToRemove.length) body.append('imagesToRemove', JSON.stringify(imagesToRemove));
  return body;
}
