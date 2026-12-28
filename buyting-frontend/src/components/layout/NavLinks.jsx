import { NavLink } from 'react-router-dom';

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
];

export default function NavLinks() {
  return LINKS.map(({ to, label }) => (
    <NavLink
      key={to}
      to={to}
      end
      className={({ isActive }) => `rounded-full px-4 py-2.5 font-semibold ${isActive ? 'bg-ink text-white' : 'hover:bg-ink/5'}`}
    >
      {label}
    </NavLink>
  ));
}
