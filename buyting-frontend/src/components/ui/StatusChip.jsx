const TONES = {
  pending: 'bg-accent-soft text-warn',
  delivered: 'bg-good/10 text-good',
  cancelled: 'bg-bad/10 text-bad',
  refunded: 'bg-bad/10 text-bad',
};

export default function StatusChip({ status }) {
  return (
    <span className={`rounded-full px-3 py-1 text-sm font-semibold capitalize ${TONES[status] || 'bg-canvas text-ink'}`}>
      {status}
    </span>
  );
}
