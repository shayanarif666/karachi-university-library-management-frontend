import { Link } from 'react-router-dom';
import { FiBook, FiMail, FiPhone, FiMapPin, FiClock } from 'react-icons/fi';
import logo from '/public/logo.jpg';
import { useTheme } from '../../context/ThemeContext';

const QUICK_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/books', label: 'Browse Books' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];

const STUDENT_LINKS = [
  { to: '/login', label: 'Sign In' },
  { to: '/register', label: 'Register' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/my-books', label: 'My Books' },
];

export default function Footer() {
  const year = new Date().getFullYear();
  const { theme, toggleTheme } = useTheme();

  const isDark = theme === 'dark';

  return (
    <footer className="text-slate-300" style={{ background: isDark ? '#000000' : '#f9fafb', borderTop: '1px solid rgba(220,60,60,0.14)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 group mb-4">
              <div className="w-11 h-11 rounded-full overflow-hidden ring-2 ring-primary-600/30 flex-shrink-0">
                <img src={logo} alt="University Library" className="w-full h-full object-cover" />
              </div>
              <div className="hidden sm:block leading-none">
                <p className={`text-sm font-extrabold tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>KU Library</p>
                <p className={`text-[10px] font-medium ${isDark ? 'text-rose-300/55' : 'text-gray-400'}`}>University of Karachi</p>
              </div>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              Dr. Mahmud Husain Library — the academic heart of the University of Karachi, serving students and faculty since 1952.
            </p>
            <div className="mt-5 space-y-2">
              <div className="flex items-start gap-2 text-sm text-slate-400">
                <FiClock size={13} className="mt-0.5 flex-shrink-0 text-primary-400" />
                <span>Mon–Fri: 8 AM – 9 PM &nbsp;|&nbsp; Sat–Sun: 9 AM – 6 PM</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4">Quick Links</h4>
            <ul className="space-y-2.5">
              {QUICK_LINKS.map(({ to, label }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="text-sm text-slate-400 hover:text-white transition-colors hover:translate-x-0.5 inline-block"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Student */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4">Students</h4>
            <ul className="space-y-2.5">
              {STUDENT_LINKS.map(({ to, label }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="text-sm text-slate-400 hover:text-white transition-colors hover:translate-x-0.5 inline-block"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-sm text-slate-400">
                <FiMapPin size={13} className="mt-0.5 flex-shrink-0 text-primary-400" />
                <span>University Road, Karachi, Pakistan</span>
              </li>
              <li className="flex items-center gap-2 text-sm text-slate-400">
                <FiPhone size={13} className="flex-shrink-0 text-primary-400" />
                <span>+92 21 99261300</span>
              </li>
              <li className="flex items-center gap-2 text-sm text-slate-400">
                <FiMail size={13} className="flex-shrink-0 text-primary-400" />
                <a href="mailto:library@uok.edu.pk" className="hover:text-white transition-colors">library@uok.edu.pk</a>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="mt-10 pt-6 border-t border-slate-700/60 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs" style={{ color: isDark ? 'rgba(255,170,170,0.35)' : 'rgba(0,0,0,1)' }}>
            © {year} University of Karachi — Dr. Mahmud Husain Library. All rights reserved.
          </p>
          <p className="text-xs text-slate-600">
            Library Management System
          </p>
        </div>
      </div>
    </footer>
  );
}
