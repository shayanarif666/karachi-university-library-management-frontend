import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiBook, FiUsers, FiFileText, FiAlertCircle, FiBookmark,
  FiActivity, FiMenu, FiX, FiLogOut, FiSun, FiMoon,
  FiGrid, FiChevronRight, FiMessageSquare,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import toast from 'react-hot-toast';
import logo from '/public/logo.jpg';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: FiGrid, end: true },
  { to: '/admin/books', label: 'Books', icon: FiBook },
  { to: '/admin/users', label: 'Users', icon: FiUsers },
  { to: '/admin/issues', label: 'Issues', icon: FiFileText },
  { to: '/admin/fines', label: 'Fines', icon: FiAlertCircle },
  { to: '/admin/reservations', label: 'Reservations', icon: FiBookmark },
  { to: '/admin/reviews', label: 'Reviews', icon: FiMessageSquare },
  { to: '/admin/logs', label: 'Activity Logs', icon: FiActivity },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isDark = theme === 'dark';

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out');
    navigate('/login');
  };

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group ${isActive
      ? 'bg-primary-600 text-white shadow-md shadow-primary-500/30'
      : 'text-slate-400 hover:text-white hover:bg-[rgba(60,8,8,0.7)]'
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

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={navClass} onClick={() => setSidebarOpen(false)}>
            <Icon size={17} />
            <span className="flex-1">{label}</span>
            <FiChevronRight size={13} className="opacity-0 group-hover:opacity-60 transition-opacity" />
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="px-3 py-4 border-t border-[rgba(220,60,60,0.15)] space-y-2">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-600 to-primary-900 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="overflow-hidden">
            <p className="text-white text-sm font-medium truncate">{user?.name}</p>
            <p className="text-slate-400 text-xs capitalize">{user?.role}</p>
          </div>
        </div>
        <button onClick={toggleTheme} className="w-full flex items-center gap-3 px-3 py-2 text-slate-400 hover:text-white hover:bg-[rgba(60,8,8,0.7)] rounded-lg text-sm transition-colors">
          {theme === 'dark' ? <FiSun size={15} /> : <FiMoon size={15} />}
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>
        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2 text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-lg text-sm transition-colors">
          <FiLogOut size={15} />Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-[#000] overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 flex-shrink-0" style={{ background: '#000', borderRight: '1px solid rgba(220,60,60,0.12)' }}>
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25 }}
              className="fixed left-0 top-0 bottom-0 w-64 z-50 lg:hidden flex flex-col" style={{ background: '#130202', borderRight: '1px solid rgba(220,60,60,0.12)' }}
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile topbar */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-white dark:bg-[#000] border-b border-gray-200 dark:border-[rgba(220,60,60,0.16)]">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-[rgba(60,8,8,0.7)]">
            <FiMenu size={20} />
          </button>
          <span className="font-bold text-primary-600 dark:text-primary-400">KU Library Admin</span>
          <button onClick={handleLogout} className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
            <FiLogOut size={18} />
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-8 bg-gray-50 dark:bg-[#000]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
