import { useState, useEffect } from 'react';
import { NavLink, Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiBook, FiGrid, FiBookOpen, FiAlertCircle, FiBookmark,
  FiUser, FiLogOut, FiMenu, FiX, FiSun, FiMoon, FiChevronRight,
  FiBell, FiSearch,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import toast from 'react-hot-toast';
import logo from '/public/logo.jpg';

const NAV_ITEMS = [
  { to: '/dashboard',       label: 'Dashboard',    icon: FiGrid },
  { to: '/my-books',        label: 'My Books',     icon: FiBook },
  { to: '/my-fines',        label: 'My Fines',     icon: FiAlertCircle },
  { to: '/my-reservations', label: 'Reservations', icon: FiBookmark },
  { to: '/books',           label: 'Browse Books', icon: FiBookOpen },
  { to: '/profile',         label: 'Profile',      icon: FiUser },
];

export default function StudentLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isDark = theme === 'dark';

  // Close sidebar on route change
  useEffect(() => { setSidebarOpen(false); }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  // Current page title
  const currentItem = NAV_ITEMS.find((n) => n.to === location.pathname);
  const pageTitle = currentItem?.label ?? 'Student Portal';

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
      isActive
        ? 'bg-primary-600 text-white shadow-md shadow-primary-500/30'
        : 'text-slate-300 hover:bg-[rgba(60,8,8,0.70)] hover:text-white'
    }`;

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2.5 p-4 hover:bg-[rgba(60,8,8,0.70)] transition-colors duration-200 flex-shrink-0 group">
        <div className="w-11 h-11 rounded-full overflow-hidden ring-2 ring-primary-600/30 flex-shrink-0">
          <img src={logo} alt="University Library" className="w-full h-full object-cover" />
        </div>
        <div className="hidden sm:block leading-none">
          <p className={`text-sm font-extrabold tracking-tight text-white`}>KU Library</p>
          <p className={`text-[10px] font-medium text-rose-300/55`}>University of Karachi</p>
        </div>
      </Link>

      {/* User info */}
      <div className="px-4 py-4 border-b border-[rgba(220,60,60,0.14)]">
        <div className="flex items-center gap-3">
          {user?.avatar ? (
            <img
              src={user.avatar}
              alt={user.name}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-primary-500/50 flex-shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-600 to-primary-900 flex items-center justify-center text-white font-bold text-base flex-shrink-0">
              {user?.name?.[0]?.toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 truncate">{user?.studentId}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 px-3 mb-2">Menu</p>
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/dashboard'} className={linkClass}>
            <Icon size={15} className="flex-shrink-0" />
            <span className="flex-1">{label}</span>
            <FiChevronRight size={12} className="opacity-0 group-hover:opacity-50 transition-opacity" />
          </NavLink>
        ))}
      </nav>

      {/* Bottom actions */}
      <div className="px-3 pb-4 border-t border-[rgba(220,60,60,0.14)] pt-3 space-y-1">
        <button
          onClick={toggleTheme}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-[rgba(60,8,8,0.70)] hover:text-white transition-all"
        >
          {theme === 'dark'
            ? <FiSun size={15} className="text-amber-400" />
            : <FiMoon size={15} />}
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all"
        >
          <FiLogOut size={15} />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-[#130202] overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-60 flex-shrink-0" style={{ background: '#000', borderRight: '1px solid rgba(220,60,60,0.12)' }}>
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              key="drawer"
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ type: 'spring', damping: 25, stiffness: 250 }}
              className="lg:hidden fixed left-0 top-0 bottom-0 z-50 w-60 flex flex-col" style={{ background: '#130202', borderRight: '1px solid rgba(220,60,60,0.12)' }}
            >
              <div className="flex items-center justify-between px-4 py-4 border-b border-[rgba(220,60,60,0.14)]">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-primary-600 to-primary-900 rounded-lg flex items-center justify-center">
                    <FiBook className="text-white" size={15} />
                  </div>
                  <span className="text-sm font-extrabold text-white">UniLib</span>
                </div>
                <button onClick={() => setSidebarOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700">
                  <FiX size={18} />
                </button>
              </div>
              <div className="flex-1 overflow-hidden">
                {/* Reuse sidebar nav content */}
                <div className="px-4 py-4 border-b border-[rgba(220,60,60,0.14)]">
                  <div className="flex items-center gap-3">
                    {user?.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full object-cover ring-2 ring-primary-500/50 flex-shrink-0" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-600 to-primary-900 flex items-center justify-center text-white font-bold flex-shrink-0">
                        {user?.name?.[0]?.toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                      <p className="text-xs text-slate-400 truncate">{user?.studentId}</p>
                    </div>
                  </div>
                </div>
                <nav className="px-3 py-4 space-y-1">
                  {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                    <NavLink key={to} to={to} end={to === '/dashboard'} className={linkClass}>
                      <Icon size={15} />
                      {label}
                    </NavLink>
                  ))}
                </nav>
              </div>
              <div className="px-3 pb-4 border-t border-[rgba(220,60,60,0.14)] pt-3 space-y-1">
                <button onClick={toggleTheme} className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-[rgba(60,8,8,0.70)] hover:text-white transition-all">
                  {theme === 'dark' ? <FiSun size={15} className="text-amber-400" /> : <FiMoon size={15} />}
                  {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                </button>
                <button onClick={handleLogout} className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all">
                  <FiLogOut size={15} /> Sign Out
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <header className="flex-shrink-0 h-16 bg-white dark:bg-[#000] border-b border-gray-200 dark:border-[rgba(220,60,60,0.16)] flex items-center justify-between px-4 sm:px-6 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
            >
              <FiMenu size={20} />
            </button>
            <div>
              <h1 className="text-base font-bold text-gray-900 dark:text-white leading-tight">{pageTitle}</h1>
              <p className="text-xs text-gray-400 dark:text-slate-500 hidden sm:block">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-gray-500 dark:text-rose-200/50 hover:bg-gray-100 dark:hover:bg-[rgba(60,8,8,0.7)] transition-colors"
            >
              {theme === 'dark'
                ? <FiSun size={16} className="text-amber-400" />
                : <FiMoon size={16} />}
            </button>
            {/* Avatar */}
            <Link to="/profile" className="flex items-center gap-2 pl-1 pr-1 py-1 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full object-cover ring-2 ring-primary-200 dark:ring-primary-700" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-600 to-primary-900 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {user?.name?.[0]?.toUpperCase()}
                </div>
              )}
            </Link>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-[#000]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
