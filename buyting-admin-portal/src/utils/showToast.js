// <Toaster /> listens for this event, so any file can show a message.
export default function showToast(message, tone = 'good') {
  window.dispatchEvent(new CustomEvent('toast', { detail: { message, tone } }));
}
