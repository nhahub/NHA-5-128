import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Search, ShoppingCart, Menu, X, User } from 'lucide-react';
import { selectCartItems } from '../redux/cartSelectors';
import SavoraLogo from '../assets/icons/SavoraLogo.svg';

export default function Navbar({
  cartCount: propCartCount,
  onOpenSignIn,
  user: propUser,
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();

  const reduxItems = useSelector((state) => {
    try {
      return selectCartItems(state) || [];
    } catch {
      return state?.cart?.items || [];
    }
  });

  const reduxAuthUser = useSelector(
    (state) => state?.auth?.user || state?.user?.user || null
  );
  const reduxIsAuthenticated = useSelector(
    (state) =>
      Boolean(state?.auth?.isAuthenticated) ||
      Boolean(state?.auth?.token) ||
      Boolean(state?.user?.isAuthenticated)
  );

  const storedUser = (() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw =
        localStorage.getItem('savoraUser') ||
        localStorage.getItem('user') ||
        localStorage.getItem('currentUser');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const activeUser = propUser || reduxAuthUser || storedUser;
  const isLoggedIn = Boolean(activeUser) || reduxIsAuthenticated;

  const computedCartCount =
    typeof propCartCount === 'number'
      ? propCartCount
      : reduxItems.reduce((sum, item) => sum + Number(item.quantity || 1), 0);

  const profileLabel =
    activeUser?.name ||
    activeUser?.fullName ||
    activeUser?.username ||
    'Profile';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSignInClick = () => {
    if (typeof onOpenSignIn === 'function') {
      onOpenSignIn();
    } else {
      navigate('/signin');
    }
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Menu', path: '/menu' },
    { name: 'Offers', path: '/offers' },
    { name: 'About Us', path: '/aboutUs' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full pt-7 px-4">
      <nav
        className={`max-w-[1200px] mx-auto h-[94px] rounded-full px-8 md:px-11 flex items-center justify-between relative transition-all duration-300 ${
          isScrolled
            ? 'bg-white/85 backdrop-blur-md shadow-[0_14px_30px_rgba(0,0,0,0.18)]'
            : 'bg-white shadow-[0_12px_25px_0_rgba(0,0,0,0.16)]'
        }`}
      >
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center shrink-0">
          <img
            src={SavoraLogo}
            alt="Savora Logo"
            className="h-11 md:h-12 w-auto object-contain block -translate-y-[4px]"
          />
        </Link>

        {/* Desktop Links - Centered */}
        <ul className="hidden md:flex items-center justify-center gap-8 lg:gap-10 font-sans text-[17px] font-medium">
          {navLinks.map((link) => (
            <li key={link.path}>
              <NavLink
                to={link.path}
                className={({ isActive }) =>
                  isActive
                    ? 'text-savora-orange font-semibold transition-colors'
                    : 'text-savora-gray-text hover:text-savora-orange transition-colors'
                }
              >
                {link.name}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Right Actions: Search, Cart, Sign In / Profile */}
        <div className="flex items-center gap-5 md:gap-6 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/menu')}
            aria-label="Search"
            className="flex items-center justify-center text-savora-black hover:text-savora-orange transition-colors cursor-pointer"
          >
            <Search size={25} strokeWidth={2} />
          </button>

          <Link
            to="/cart"
            aria-label="Shopping Cart"
            className="relative flex items-center justify-center text-savora-black hover:text-savora-orange transition-colors"
          >
            <ShoppingCart size={25} strokeWidth={2} />
            {computedCartCount > 0 && (
              <span className="absolute -top-2 -right-2.5 bg-savora-red text-white text-[11px] font-bold min-w-[19px] h-[19px] px-1 rounded-full flex items-center justify-center leading-none">
                {computedCartCount}
              </span>
            )}
          </Link>

          {isLoggedIn ? (
            <NavLink
              to="/profile"
              className={({ isActive }) =>
                `hidden sm:inline-flex items-center gap-2 font-sans font-medium text-[15px] px-5 py-2.5 rounded-full transition-all cursor-pointer ${
                  isActive
                    ? 'bg-savora-orange text-white shadow-sm'
                    : 'bg-[#F7F3E8] hover:bg-savora-orange text-savora-black hover:text-white border border-savora-orange/30'
                }`
              }
            >
              <User size={17} strokeWidth={2.2} />
              <span className="max-w-[120px] truncate">{profileLabel}</span>
            </NavLink>
          ) : (
            <button
              type="button"
              onClick={handleSignInClick}
              className="hidden sm:inline-flex items-center justify-center bg-savora-orange hover:bg-savora-orange/90 text-white font-sans font-medium text-[15px] px-6 py-2.5 rounded-full transition-all cursor-pointer"
            >
              Sign In
            </button>
          )}

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden text-savora-black p-1 cursor-pointer"
            aria-label="Toggle Menu"
          >
            {isMobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {isMobileMenuOpen && (
          <div className="absolute top-[106px] left-0 right-0 bg-white rounded-3xl shadow-xl p-6 flex flex-col gap-4 md:hidden z-50">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) =>
                  isActive
                    ? 'text-savora-orange font-semibold text-lg'
                    : 'text-savora-gray-text font-medium text-lg'
                }
              >
                {link.name}
              </NavLink>
            ))}

            {isLoggedIn ? (
              <Link
                to="/profile"
                onClick={() => setIsMobileMenuOpen(false)}
                className="bg-savora-orange text-white font-medium py-3 px-4 rounded-full flex items-center justify-center gap-2 mt-2"
              >
                <User size={18} />
                <span>{profileLabel}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleSignInClick();
                }}
                className="bg-savora-orange text-white font-medium py-3 rounded-full text-center mt-2 cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}