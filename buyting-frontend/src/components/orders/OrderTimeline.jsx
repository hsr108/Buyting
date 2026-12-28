import formatDate from '../../utils/formatDate';

export default function OrderTimeline({ steps }) {
  return (
    <div>
      <h3 className="mb-2 font-bold">Progress</h3>
      <ol className="space-y-2 border-l-2 border-line pl-4">
        {steps.map(({ status, label, timestamp }) => (
          <li key={status} className="relative before:absolute before:top-2 before:-left-[1.4rem] before:size-2.5 before:rounded-full before:bg-good">
            {label} <span className="text-sm text-ink-soft">{formatDate(timestamp)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
