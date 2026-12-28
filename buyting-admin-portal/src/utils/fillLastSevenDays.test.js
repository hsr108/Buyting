import fillLastSevenDays from './fillLastSevenDays';

test('uses Indian days and fills missing days with zero', () => {
  // 20:00 UTC on 28 December is already 29 December in India.
  const days = fillLastSevenDays([{ date: '2026-12-27', revenue: 500, orders: 2 }], new Date('2026-12-28T20:00:00Z'));

  expect(days.map(({ date }) => date)).toEqual(['2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28', '2026-12-29']);
  expect(days.map(({ revenue }) => revenue)).toEqual([0, 0, 0, 0, 500, 0, 0]);
});
