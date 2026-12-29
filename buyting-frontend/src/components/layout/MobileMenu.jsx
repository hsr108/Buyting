import NavLinks from './NavLinks';
import SearchBox from './SearchBox';
import useAuth from '../../context/useAuth';
import useLogout from '../../hooks/useLogout';

export default function MobileMenu() {
  const { user } = useAuth();
  const leave = useLogout();

  return (
    <div className="popover mt-2 space-y-3 p-4 md:hidden">
      <SearchBox />
      <nav aria-label="Main" className="flex flex-col gap-1">
        <NavLinks />
      </nav>
      {user && (
        <button type="button" className="btn btn-quiet w-full" onClick={leave}>
          Log out
        </button>
      )}
    </div>
  );
}
