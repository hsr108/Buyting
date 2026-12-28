const TONES = {
  bad: 'border-bad/30 bg-bad/5 text-bad',
  good: 'border-good/30 bg-good/5 text-good',
  info: 'border-line bg-canvas text-ink-soft',
};

export default function Notice({ tone = 'bad', children }) {
  if (!children) return null;
  return (
    <p role={tone === 'bad' ? 'alert' : 'status'} className={`rounded-2xl border px-4 py-3 text-sm font-medium ${TONES[tone]}`}>
      {children}
    </p>
  );
}
