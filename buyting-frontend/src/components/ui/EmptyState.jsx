import { Link } from 'react-router-dom';

export default function EmptyState({ icon: Icon, title, text, to, action }) {
  return (
    <div className="card mx-auto flex max-w-lg flex-col items-center gap-3 px-6 py-14 text-center">
      {Icon && <Icon size={36} className="text-accent-deep" aria-hidden="true" />}
      <h2 className="text-2xl font-bold">{title}</h2>
      {text && <p className="text-ink-soft">{text}</p>}
      {to && (
        <Link to={to} className="btn btn-primary mt-2">
          {action}
        </Link>
      )}
    </div>
  );
}
