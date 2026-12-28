import { Link } from 'react-router-dom';

export default function ProfileTabs({ tabs, current }) {
  return (
    <nav aria-label="Account" className="glass sticky top-20 z-30 flex w-fit max-w-full gap-1 overflow-x-auto rounded-full p-1.5">
      {tabs.map(({ id, label }) => (
        <Link
          key={id}
          to={`/profile?tab=${id}`}
          aria-current={id === current ? 'page' : undefined}
          className={`rounded-full px-4 py-2.5 font-semibold whitespace-nowrap ${id === current ? 'bg-ink text-white' : 'hover:bg-ink/5'}`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
