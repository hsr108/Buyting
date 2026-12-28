// The API nests child categories. A list is easier to show: [{ ...category, depth }].
export default function flattenCategories(categories, depth = 0) {
  return categories.flatMap((category) => [
    { ...category, depth },
    ...flattenCategories(category.children || [], depth + 1),
  ]);
}
