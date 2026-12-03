
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaSearch, FaBars, FaTimes } from 'react-icons/fa';
import { useSelector } from 'react-redux';

export default function Header() {
  const { currentUser } = useSelector((state) => state.user);

  const [searchTerm, setSearchTerm] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    const trimmedSearch = searchTerm.trim();

    if (trimmedSearch) {
      navigate(`/search?searchTerm=${encodeURIComponent(trimmedSearch)}`);
      setMenuOpen(false);
    }
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <header className="bg-slate-200 shadow-md">
      <div className="max-w-6xl mx-auto px-3 sm:px-5">

        {/* Main Header */}
        <div className="flex items-center justify-between gap-3 py-3">

          {/* Website Logo */}
          <Link to="/" onClick={closeMenu} className="shrink-0">
            <h1 className="font-bold text-lg sm:text-xl whitespace-nowrap">
              <span className="text-slate-500">Real</span>
              <span className="text-slate-700">Estate</span>
            </h1>
          </Link>

          {/* Search Bar */}
          <form
            onSubmit={handleSubmit}
            className="bg-slate-100 rounded-lg flex items-center px-3 py-2 flex-1 max-w-md min-w-0"
          >
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent focus:outline-none w-full min-w-0 text-sm sm:text-base"
            />

            <button
              type="submit"
              aria-label="Search properties"
              className="text-slate-600 hover:text-slate-900 shrink-0 ml-2"
            >
              <FaSearch />
            </button>
          </form>

          {/* Desktop Navigation */}
          <nav className="hidden sm:block">
            <ul className="flex items-center gap-5">
              <li>
                <Link
                  to="/"
                  className="text-slate-700 hover:text-slate-950 hover:underline"
                >
                  Home
                </Link>
              </li>

              <li>
                <Link
                  to="/about"
                  className="text-slate-700 hover:text-slate-950 hover:underline"
                >
                  About
                </Link>
              </li>

              <li>
                <Link
                  to={currentUser ? '/profile' : '/signIn'}
                  className="text-slate-700 hover:text-slate-950 hover:underline"
                >
                  {currentUser ? (
                    <img
                      src={currentUser.avatar}
                      alt="Profile"
                      className="rounded-full h-8 w-8 object-cover"
                    />
                  ) : (
                    'Sign In'
                  )}
                </Link>
              </li>
            </ul>
          </nav>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="sm:hidden text-slate-700 text-xl p-2 shrink-0"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {menuOpen && (
          <nav className="sm:hidden border-t border-slate-300 py-3">
            <ul className="flex flex-col gap-4">
              <li>
                <Link
                  to="/"
                  onClick={closeMenu}
                  className="block text-slate-700 hover:text-slate-950"
                >
                  Home
                </Link>
              </li>

              <li>
                <Link
                  to="/about"
                  onClick={closeMenu}
                  className="block text-slate-700 hover:text-slate-950"
                >
                  About
                </Link>
              </li>

              <li>
                <Link
                  to={currentUser ? '/profile' : '/signIn'}
                  onClick={closeMenu}
                  className="flex items-center gap-2 text-slate-700 hover:text-slate-950"
                >
                  {currentUser ? (
                    <>
                      <img
                        src={currentUser.avatar}
                        alt="Profile"
                        className="rounded-full h-8 w-8 object-cover"
                      />
                      <span>My Profile</span>
                    </>
                  ) : (
                    'Sign In'
                  )}
                </Link>
              </li>
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
}
