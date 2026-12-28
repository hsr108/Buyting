// The API sends field errors as [{ fieldName: "message" }] or as ["message"].
export default function errorMessage(error, fallback) {
  const body = error.response?.data;
  const first = body?.errors?.[0];
  const fieldError = typeof first === 'object' ? Object.values(first)[0] : first;
  return fieldError || body?.message || fallback;
}
