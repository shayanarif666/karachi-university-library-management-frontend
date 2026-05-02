import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiBook, FiSun, FiMoon, FiMenu, FiX, FiLogOut,
  FiGrid, FiBookOpen, FiUser, FiAlertCircle,
  FiBookmark, FiChevronDown, FiHome, FiInfo, FiMail,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import toast from 'react-hot-toast';
import logo from '/public/logo.jpg';

const NAV_LINKS = [
  { to: '/',        label: 'Home',    icon: FiHome,     end: true },
  { to: '/books',   label: 'Books',   icon: FiBookOpen           },
  { to: '/about',   label: 'About',   icon: FiInfo               },
  { to: '/contact', label: 'Contact', icon: FiMail               },
];

const STUDENT_DROPDOWN = [
  { to: '/dashboard',       label: 'Dashboard',    icon: FiGrid },
  { to: '/my-books',        label: 'My Books',     icon: FiBook },
  { to: '/my-fines',        label: 'My Fines',     icon: FiAlertCircle },
  { to: '/my-reservations', label: 'Reservations', icon: FiBookmark },
  { to: '/profile',         label: 'Profile',      icon: FiUser },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef(null);
  const isDark = theme === 'dark';

  const isAdmin   = user?.role === 'admin' || user?.role === 'superadmin';
  const isStudent = user?.role === 'student';

  useEffect(() => {
    const handleClick = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  const handleLogout = async () => {
    setDropOpen(false);
    await logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  /* ── Theme-aware styles ── */
  const navStyle = isDark
    ? { background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(18px)', borderBottom: '1px solid rgba(220,60,60,0.14)', boxShadow: '0 1px 20px rgba(0,0,0,0.5)' }
    : { background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(18px)', borderBottom: '1px solid rgba(220,220,220,0.7)', boxShadow: '0 1px 8px rgba(0,0,0,0.06)' };

  const mobileMenuStyle = isDark
    ? { background: 'rgba(0,0,0,0.98)', backdropFilter: 'blur(18px)', borderTop: '1px solid rgba(220,60,60,0.12)' }
    : { background: 'rgba(255,255,255,0.98)', backdropFilter: 'blur(18px)', borderTop: '1px solid rgba(220,220,220,0.6)' };

  const dropdownStyle = isDark
    ? { background: 'rgba(0,0,0,0.97)', border: '1px solid rgba(220,60,60,0.18)', backdropFilter: 'blur(20px)' }
    : { background: '#ffffff', border: '1px solid rgba(220,220,220,0.8)', boxShadow: '0 8px 40px rgba(0,0,0,0.12)' };

  const dropHeaderStyle = isDark
    ? { background: 'rgba(120,15,15,0.5)', borderBottom: '1px solid rgba(220,60,60,0.15)' }
    : { background: 'linear-gradient(135deg, #fff0f0, #fff8f8)', borderBottom: '1px solid rgba(220,200,200,0.6)' };

  const navLinkClass = ({ isActive }) => {
    const base = 'relative flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200';
    if (isDark) {
      return `${base} ${isActive ? 'text-amber-400 bg-white/10' : 'text-white/65 hover:text-white hover:bg-white/10'}`;
    }
    return `${base} ${isActive ? 'text-primary-700 bg-primary-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'}`;
  };

  const UserAvatar = ({ size = 'sm' }) => {
    const dim = size === 'sm' ? 'w-8 h-8 text-sm' : 'w-10 h-10 text-base';
    const ring = isDark ? 'ring-amber-500/30' : 'ring-primary-200';
    return user?.avatar ? (
      <img src={user.avatar} alt={user.name} className={`${dim} rounded-full object-cover ring-2 ${ring}`} />
    ) : (
      <div className={`${dim} rounded-full flex items-center justify-center text-white font-bold flex-shrink-0`}
        style={{ background: 'linear-gradient(135deg, #9B1C1C, #4A0B0B)' }}>
        {user?.name?.[0]?.toUpperCase()}
      </div>
    );
  };

  const dropItemClass = isDark
    ? 'flex items-center gap-3 px-4 py-2.5 text-sm text-white/75 hover:text-white hover:bg-white/8 transition-colors'
    : 'flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors';

  const dropIconClass = isDark ? 'text-white/35' : 'text-gray-400';

  return (
    <nav className="sticky top-0 z-50" style={navStyle}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 group">
            <div className="w-11 h-11 rounded-full overflow-hidden ring-2 ring-primary-600/30 flex-shrink-0">
              <img src={logo} alt="University Library" className="w-full h-full object-cover" />
            </div>
            <div className="hidden sm:block leading-none">
              <p className={`text-sm font-extrabold tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>KU Library</p>
              <p className={`text-[10px] font-medium ${isDark ? 'text-rose-300/55' : 'text-gray-400'}`}>University of Karachi</p>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-0.5">
            {NAV_LINKS.map(({ to, label, end }) => (
              <NavLink key={to} to={to} end={end} className={navLinkClass}>{label}</NavLink>
            ))}
            {isAdmin && (
              <NavLink to="/admin" className={navLinkClass}>
                <FiGrid size={14} /> Admin Panel
              </NavLink>
            )}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-xl transition-colors ${isDark ? 'text-white/60 hover:bg-white/10 hover:text-white' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'}`}
            >
              {isDark ? <FiSun size={17} className="text-amber-400" /> : <FiMoon size={17} />}
            </button>

            {user ? (
              /* ── Logged-in ── */
              <div className="relative" ref={dropRef}>
                <button
                  onClick={() => setDropOpen(!dropOpen)}
                  className={`flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-xl transition-colors ${isDark ? 'hover:bg-white/10' : 'hover:bg-gray-100'}`}
                >
                  <UserAvatar size="sm" />
                  <div className="hidden sm:block text-left min-w-0 max-w-[110px]">
                    <p className={`text-xs font-semibold truncate leading-tight ${isDark ? 'text-white/90' : 'text-gray-800'}`}>{user.name}</p>
                    <p className={`text-[10px] capitalize ${isDark ? 'text-white/40' : 'text-gray-400'}`}>{user.role}</p>
                  </div>
                  <FiChevronDown size={13} className={`transition-transform duration-200 ${dropOpen ? 'rotate-180' : ''} ${isDark ? 'text-white/40' : 'text-gray-400'}`} />
                </button>

                <AnimatePresence>
                  {dropOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.97 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-56 rounded-2xl shadow-2xl overflow-hidden z-50"
                      style={dropdownStyle}
                    >
                      {/* Header */}
                      <div className="px-4 py-3" style={dropHeaderStyle}>
                        <p className={`text-sm font-semibold truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>{user.name}</p>
                        <p className={`text-xs truncate ${isDark ? 'text-white/50' : 'text-gray-500'}`}>{user.email}</p>
                        <span className="inline-block mt-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full capitalize"
                          style={isDark
                            ? { background: 'rgba(245,158,11,0.2)', color: '#FCD34D', border: '1px solid rgba(245,158,11,0.3)' }
                            : { background: '#fee2e2', color: '#991b1b', border: '1px solid #fecaca' }}>
                          {user.role}
                        </span>
                      </div>

                      <div className="py-1">
                        {isStudent && STUDENT_DROPDOWN.map(({ to, label, icon: Icon }) => (
                          <Link key={to} to={to} onClick={() => setDropOpen(false)} className={dropItemClass}>
                            <Icon size={14} className={dropIconClass} />{label}
                          </Link>
                        ))}
                        {isAdmin && (
                          <Link to="/admin" onClick={() => setDropOpen(false)} className={dropItemClass}>
                            <FiGrid size={14} className={dropIconClass} />Admin Panel
                          </Link>
                        )}
                      </div>

                      <div className="py-1" style={{ borderTop: isDark ? '1px solid rgba(220,60,60,0.15)' : '1px solid #f3f4f6' }}>
                        <button onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 transition-colors">
                          <FiLogOut size={14} />Sign out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              /* ── Guest ── */
              <div className="hidden md:flex items-center gap-2">
                <Link to="/login"
                  className={`px-4 py-2 text-sm font-medium rounded-xl transition-colors ${isDark ? 'text-white/70 hover:bg-white/10 hover:text-white' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}>
                  Sign in
                </Link>
                <Link to="/register"
                  className="px-4 py-2 text-sm font-bold rounded-xl transition-all shadow"
                  style={{ background: 'linear-gradient(135deg, #9B1C1C, #7D1515)', color: '#fff', boxShadow: '0 2px 10px rgba(155,28,28,0.30)' }}>
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              className={`md:hidden p-2 rounded-xl transition-colors ${isDark ? 'text-white/60 hover:bg-white/10 hover:text-white' : 'text-gray-500 hover:bg-gray-100'}`}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden"
            style={mobileMenuStyle}
          >
            <div className="px-4 py-3 space-y-1">
              {NAV_LINKS.map(({ to, label, icon: Icon, end }) => (
                <NavLink key={to} to={to} end={end} className={navLinkClass}>
                  <Icon size={15} /> {label}
                </NavLink>
              ))}
              {isAdmin && (
                <NavLink to="/admin" className={navLinkClass}>
                  <FiGrid size={15} /> Admin Panel
                </NavLink>
              )}
              {isStudent && STUDENT_DROPDOWN.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} className={navLinkClass}>
                  <Icon size={15} /> {label}
                </NavLink>
              ))}
              {!user && (
                <div className="flex gap-2 pt-3 pb-1 border-t mt-2"
                  style={{ borderColor: isDark ? 'rgba(220,60,60,0.15)' : 'rgba(220,220,220,0.6)' }}>
                  <Link to="/login"
                    className={`flex-1 py-2 text-sm font-medium text-center rounded-xl border transition-colors
                      ${isDark ? 'text-white/70 border-white/15 hover:bg-white/10' : 'text-gray-600 border-gray-200 hover:bg-gray-50'}`}>
                    Sign in
                  </Link>
                  <Link to="/register"
                    className="flex-1 py-2 text-sm font-bold text-center text-white rounded-xl"
                    style={{ background: 'linear-gradient(135deg, #9B1C1C, #7D1515)' }}>
                    Get Started
                  </Link>
                </div>
              )}
              {user && (
                <button onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl mt-1 transition-colors">
                  <FiLogOut size={15} /> Sign out
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
