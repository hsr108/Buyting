const DAY = 24 * 60 * 60 * 1000;
// The API counts days in Indian time. "en-CA" writes a date as 2026-12-31.
const indianDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' });

// The API leaves out days without orders. The chart must show them as zero.
export default function fillLastSevenDays(rows, today = new Date()) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = indianDate.format(today.getTime() - (6 - index) * DAY);
    const row = rows.find((item) => item.date === date);
    return { date, revenue: row?.revenue || 0, orders: row?.orders || 0 };
  });
}
