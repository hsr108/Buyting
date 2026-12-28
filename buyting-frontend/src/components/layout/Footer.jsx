import { Link } from 'react-router-dom';
import Logo from '../ui/Logo';

const LINKS = [
  { to: '/shop', label: 'All products' },
  { to: '/profile?tab=orders', label: 'Your orders' },
  { to: '/profile?tab=addresses', label: 'Your addresses' },
];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 md:flex-row md:items-center md:justify-between">
        <Logo />
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
          {LINKS.map(({ to, label }) => (
            <Link key={to} to={to} className="py-1 font-medium hover:underline">
              {label}
            </Link>
          ))}
        </nav>
        <p className="text-sm text-ink-soft">© {new Date().getFullYear()} Buyting</p>
      </div>
    </footer>
  );
}
