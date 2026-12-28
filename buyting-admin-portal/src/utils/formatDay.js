export default function formatDay(date) {
  return new Date(date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', timeZone: 'UTC' });
}
