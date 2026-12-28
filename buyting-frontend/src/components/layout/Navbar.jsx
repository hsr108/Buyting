import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import AccountLinks from './AccountLinks';
import MobileMenu from './MobileMenu';
import NavLinks from './NavLinks';
import SearchBox from './SearchBox';
import Logo from '../ui/Logo';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setIsOpen(false), [location]);

  return (
    <header className="sticky top-3 z-40 mx-auto w-[calc(100%-1.5rem)] max-w-7xl">
      <div className="glass flex items-center gap-2 rounded-full py-1.5 pr-1.5 pl-4 md:gap-6">
        <Link to="/" aria-label="Buyting home" className="rounded-full">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden gap-1 md:flex">
          <NavLinks />
        </nav>
        <div className="hidden flex-1 md:block">
          <SearchBox />
        </div>
        <AccountLinks />
        <button type="button" className="icon-btn md:hidden" aria-expanded={isOpen} aria-label={isOpen ? 'Close menu' : 'Open menu'} onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X /> : <Menu />}
        </button>
      </div>
      {isOpen && <MobileMenu />}
    </header>
  );
}
