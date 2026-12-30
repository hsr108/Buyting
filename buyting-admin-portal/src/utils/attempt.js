import errorMessage from './errorMessage';

// Runs an API call and always returns { success, data, message } or { success, error }.
export default async function attempt(request, fallback = 'Something went wrong. Please try again.') {
  try {
    const { data } = await request();
    return { success: true, data: data?.data, message: data?.message };
  } catch (error) {
    return { success: false, error: errorMessage(error, fallback), status: error.response?.status };
  }
}
