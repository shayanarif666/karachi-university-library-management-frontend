import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import {
  FiSearch, FiBook, FiUsers, FiAward, FiArrowRight,
  FiBookOpen, FiShield, FiStar, FiCheckCircle,
  FiClock, FiTrendingUp, FiMail, FiPhone, FiMapPin,
  FiGrid,
} from 'react-icons/fi';
import { bookService } from '../services/bookService';
import { reviewService } from '../services/reviewService';
import BookCard from '../components/common/BookCard';
import { SkeletonCard } from '../components/common/Loader';
import { useAuth } from '../context/AuthContext';

/* ─── Data ──────────────────────────────────────────────── */
const FEATURES = [
  {
    icon: FiBookOpen,
    title: 'Vast Collection',
    desc: 'Access 10,000+ books across science, arts, engineering, medicine, and more.',
    color: 'from-primary-500 to-primary-800',
    bg: 'bg-primary-50 dark:bg-primary-900/20',
  },
  {
    icon: FiClock,
    title: 'Easy Borrowing',
    desc: 'Request books online and pick them up at the library. No paperwork needed.',
    color: 'from-rose-500 to-rose-800',
    bg: 'bg-rose-50 dark:bg-rose-900/20',
  },
  {
    icon: FiAward,
    title: 'Smart Reservations',
    desc: 'Join the queue for unavailable books and get notified automatically.',
    color: 'from-amber-500 to-orange-600',
    bg: 'bg-amber-50 dark:bg-amber-900/20',
  },
  {
    icon: FiShield,
    title: 'Transparent Fines',
    desc: 'Know your fine status in real-time. Clear, fair, and fully automated.',
    color: 'from-emerald-500 to-teal-600',
    bg: 'bg-emerald-50 dark:bg-emerald-900/20',
  },
];

const CATEGORIES = [
  { name: 'Computer Science', icon: '💻', count: '420+' },
  { name: 'Engineering', icon: '⚙️', count: '380+' },
  { name: 'Islamic Studies', icon: '📖', count: '650+' },
  { name: 'Business', icon: '📊', count: '310+' },
  { name: 'Medicine', icon: '🏥', count: '290+' },
  { name: 'History', icon: '🏛️', count: '520+' },
  { name: 'Mathematics', icon: '📐', count: '240+' },
  { name: 'Literature', icon: '✍️', count: '480+' },
];

// Avatar gradient palette — cycles through colours for each reviewer
const AVATAR_COLORS = [
  'from-primary-500 to-primary-900',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-red-700',
  'from-violet-500 to-purple-700',
  'from-blue-500 to-cyan-600',
];

const STATS = [
  { value: '10,000+', label: 'Books Available', icon: FiBook, color: 'text-primary-600 dark:text-primary-400' },
  { value: '5,200+', label: 'Active Students', icon: FiUsers, color: 'text-emerald-600 dark:text-emerald-400' },
  { value: '80+', label: 'Subject Categories', icon: FiAward, color: 'text-amber-600 dark:text-amber-400' },
  { value: '1953', label: 'Est. Year', icon: FiTrendingUp, color: 'text-rose-700 dark:text-rose-400' },
];

/* ─── Animated counter ──────────────────────────────────── */
function CountUp({ target, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const num = parseInt(target.replace(/\D/g, ''));
    const duration = 1800;
    const steps = 60;
    const step = num / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += step;
      if (current >= num) { setCount(num); clearInterval(timer); }
      else setCount(Math.floor(current));
    }, duration / steps);
    return () => clearInterval(timer);
  }, [inView, target]);

  const display = target.includes('+') ? `${count.toLocaleString()}+` : count.toString();
  return <span ref={ref}>{display}{suffix}</span>;
}

const fadeUp = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0 } };
const stagger = { visible: { transition: { staggerChildren: 0.1 } } };

/* ─── Component ─────────────────────────────────────────── */
export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [featured, setFeatured] = useState([]);
  const [loadingBooks, setLoadingBooks] = useState(true);
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    bookService.getAll({ limit: 8, sort: '-createdAt' })
      .then((res) => setFeatured(res.data.data))
      .catch(() => { })
      .finally(() => setLoadingBooks(false));

    // Fetch latest approved reviews for the testimonial section
    reviewService.getRecent(6)
      .then((res) => setTestimonials(res.data.data))
      .catch(() => { });
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/books?search=${encodeURIComponent(search)}`);
    else navigate('/books');
  };

  return (
    <div className="overflow-x-hidden">

      {/* ══════════════════════════════════════════════
          HERO
      ══════════════════════════════════════════════ */}
      <section
        className="relative min-h-screen flex items-center overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #030303 0%, #120606 20%, #2a0b0b 45%, #3d0f0f 60%, #1a0808 80%, #030303 100%)'
        }}
      >
        {/* ── Decorative layer ── */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {/* Radial glow blobs */}
          <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full animate-float-slow"
            style={{ background: 'radial-gradient(circle, rgba(220,50,50,0.18) 0%, transparent 70%)' }} />
          <div className="absolute top-1/2 -right-20 w-[400px] h-[400px] rounded-full animate-float-delay"
            style={{ background: 'radial-gradient(circle, rgba(180,30,30,0.15) 0%, transparent 70%)' }} />
          <div className="absolute -bottom-20 left-1/2 w-[350px] h-[350px] rounded-full animate-float"
            style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.08) 0%, transparent 70%)' }} />

          {/* Subtle dot-grid pattern */}
          <div className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />

          {/* Decorative arc lines */}
          <svg className="absolute right-0 top-0 h-full opacity-10" viewBox="0 0 400 800" fill="none" preserveAspectRatio="xMidYMid slice">
            <circle cx="400" cy="400" r="300" stroke="rgba(255,200,200,0.4)" strokeWidth="1" fill="none" />
            <circle cx="400" cy="400" r="220" stroke="rgba(255,200,200,0.3)" strokeWidth="1" fill="none" />
            <circle cx="400" cy="400" r="140" stroke="rgba(255,200,200,0.2)" strokeWidth="1" fill="none" />
          </svg>
        </div>

        <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

            {/* ── Left: copy ── */}
            <motion.div
              initial="hidden" animate="visible" variants={stagger}
              className="text-center lg:text-left"
            >
              {/* University badge */}
              <motion.div variants={fadeUp} className="mb-6">
                <span className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full text-sm font-semibold"
                  style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,200,150,0.3)', color: 'rgba(255,220,180,0.9)', backdropFilter: 'blur(12px)' }}>
                  <span className="w-2 h-2 bg-amber-400 rounded-full animate-pulse flex-shrink-0" />
                  Dr. Mahmud Husain Library · Est. 1952
                </span>
              </motion.div>

              {/* Headline */}
              <motion.h1 variants={fadeUp} className="text-4xl sm:text-5xl lg:text-[3.6rem] font-extrabold text-white leading-[1.12] mb-6 tracking-tight">
                Unlock the World{' '}
                <span style={{ background: 'linear-gradient(90deg, #FCD34D, #F59E0B)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  of Knowledge
                </span>
                <br />
                <span className="text-white/90">at Your Fingertips</span>
              </motion.h1>

              <motion.p variants={fadeUp} className="text-white/60 text-lg mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                The University of Karachi's digital library portal — browse 200,000+ volumes, borrow online, reserve books, and manage your account in one modern platform.
              </motion.p>

              {/* Search bar */}
              <motion.form variants={fadeUp} onSubmit={handleSearch}
                className="flex gap-2 max-w-lg mx-auto lg:mx-0 mb-8 p-1.5 rounded-2xl"
                style={{ background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.18)', backdropFilter: 'blur(16px)' }}
              >
                <div className="flex-1 relative">
                  <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/50" size={16} />
                  <input
                    type="text"
                    className="w-full pl-10 pr-3 py-2.5 bg-transparent text-white placeholder-white/40 focus:outline-none text-sm"
                    placeholder="Search books, authors, ISBN…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <button type="submit"
                  className="px-5 py-2.5 font-bold rounded-xl text-sm whitespace-nowrap transition-all shadow-lg"
                  style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)', color: '#1a0303', boxShadow: '0 4px 20px rgba(245,158,11,0.35)' }}
                >
                  Search
                </button>
              </motion.form>

              {/* CTA Buttons */}
              <motion.div variants={fadeUp} className="flex flex-wrap gap-3 justify-center lg:justify-start">
                {user ? (
                  <Link
                    to={user.role === 'student' ? '/dashboard' : '/admin'}
                    className="inline-flex items-center gap-2 px-7 py-3.5 font-bold rounded-xl transition-all shadow-xl text-sm"
                    style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)', color: '#1a0303' }}
                  >
                    <FiGrid size={16} /> Go to Dashboard
                  </Link>
                ) : (
                  <>
                    <Link to="/register"
                      className="inline-flex items-center gap-2 px-7 py-3.5 font-bold rounded-xl transition-all shadow-xl text-sm"
                      style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)', color: '#1a0303' }}
                    >
                      Get Started Free <FiArrowRight size={15} />
                    </Link>
                    <Link to="/books"
                      className="inline-flex items-center gap-2 px-7 py-3.5 font-medium rounded-xl text-white text-sm transition-all"
                      style={{ background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.25)' }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.18)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.10)'}
                    >
                      Browse Books
                    </Link>
                  </>
                )}
              </motion.div>
            </motion.div>

            {/* ── Right: visual panel ── */}
            <div className="hidden lg:flex items-center justify-center relative h-[480px]">
              {/* Central glow */}
              <div className="absolute w-80 h-80 rounded-full blur-3xl"
                style={{ background: 'radial-gradient(circle, rgba(220,60,60,0.30) 0%, rgba(140,28,28,0.15) 50%, transparent 80%)' }} />

              {/* Central book icon frame */}
              <motion.div
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, type: 'spring', stiffness: 120 }}
                className="relative z-10 w-44 h-44 rounded-3xl flex items-center justify-center shadow-2xl"
                style={{
                  background: 'linear-gradient(135deg, rgba(180,30,30,0.6), rgba(100,15,15,0.8))',
                  border: '1px solid rgba(255,150,150,0.25)',
                  backdropFilter: 'blur(20px)',
                  boxShadow: '0 0 60px rgba(200,40,40,0.4), inset 0 1px 0 rgba(255,255,255,0.1)',
                }}
              >
                <FiBookOpen size={56} className="text-white/80" />
                {/* Ring */}
                <div className="absolute inset-0 rounded-3xl animate-ping opacity-10"
                  style={{ border: '2px solid rgba(245,158,11,0.5)', animationDuration: '3s' }} />
              </motion.div>

              {/* Floating info cards */}
              {[
                { icon: FiBook, val: '200,000+', sub: 'Volumes', top: '2%', left: '0%', delay: 0.6, amber: false },
                { icon: FiAward, val: 'Est. 1952', sub: 'Since Founded', top: '2%', right: '0%', delay: 0.8, amber: true },
                { icon: FiUsers, val: '40,000+', sub: 'Registered', bottom: '8%', left: '0%', delay: 1.0, amber: false },
                { icon: FiCheckCircle, val: 'Online', sub: 'Borrowing Open', bottom: '8%', right: '0%', delay: 1.2, amber: true },
              ].map(({ icon: Icon, val, sub, top, right, bottom, left, delay, amber }, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay, duration: 0.5 }}
                  style={{
                    position: 'absolute', top, right, bottom, left,
                    background: amber ? 'rgba(120,70,0,0.55)' : 'rgba(100,15,15,0.55)',
                    border: amber ? '1px solid rgba(245,158,11,0.35)' : '1px solid rgba(255,120,120,0.25)',
                    backdropFilter: 'blur(16px)',
                    borderRadius: '16px',
                    padding: '12px 16px',
                    minWidth: '120px',
                    boxShadow: amber ? '0 8px 32px rgba(120,80,0,0.3)' : '0 8px 32px rgba(140,0,0,0.3)',
                  }}
                  className="flex items-center gap-2.5"
                >
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: amber ? 'rgba(245,158,11,0.25)' : 'rgba(220,60,60,0.25)' }}>
                    <Icon size={14} style={{ color: amber ? '#FCD34D' : '#FCA5A5' }} />
                  </div>
                  <div>
                    <p className="text-white font-bold text-sm leading-tight">{val}</p>
                    <p className="text-xs leading-tight" style={{ color: amber ? 'rgba(253,211,77,0.7)' : 'rgba(252,165,165,0.7)' }}>{sub}</p>
                  </div>
                </motion.div>
              ))}

              {/* Orbit ring */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                className="absolute w-72 h-72 rounded-full"
                style={{ border: '1px dashed rgba(255,150,150,0.18)' }}
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
                className="absolute w-56 h-56 rounded-full"
                style={{ border: '1px dashed rgba(245,158,11,0.15)' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          STATS
      ══════════════════════════════════════════════ */}
      <section className="py-16 bg-gray-50 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
            className="text-center mb-12"
          >
            <motion.p variants={fadeUp} className="text-primary-600 dark:text-primary-400 font-semibold text-sm uppercase tracking-widest mb-2">Discover UniLib</motion.p>
            <motion.h2 variants={fadeUp} className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Our Library at a Glance
            </motion.h2>
            <motion.p variants={fadeUp} className="text-gray-500 dark:text-slate-400 max-w-2xl mx-auto">
              Explore our growing collection of books, active student community, and diverse subject categories. Our library has been serving knowledge seekers since 1953.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
            className="grid grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {STATS.map(({ value, label, icon: Icon, color }) => (
              <motion.div key={label} variants={fadeUp} className="card p-6 text-center group hover:shadow-md transition-shadow">
                <div className={`w-12 h-12 mx-auto mb-3 rounded-xl bg-gray-50 dark:bg-slate-700 flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <Icon className={color} size={22} />
                </div>
                <p className={`text-3xl font-extrabold ${color} mb-1`}>
                  <CountUp target={value} />
                </p>
                <p className="text-sm text-gray-500 dark:text-slate-400 font-medium">{label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          FEATURES
      ══════════════════════════════════════════════ */}
      <section className="py-20 bg-white dark:bg-slate-800/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
            className="text-center mb-12"
          >
            <motion.p variants={fadeUp} className="text-primary-600 dark:text-primary-400 font-semibold text-sm uppercase tracking-widest mb-2">Why Choose UniLib</motion.p>
            <motion.h2 variants={fadeUp} className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Everything a Student Needs
            </motion.h2>
            <motion.p variants={fadeUp} className="text-gray-500 dark:text-slate-400 max-w-2xl mx-auto">
              A complete, digital-first library experience built for the students and faculty of the University of Karachi.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {FEATURES.map(({ icon: Icon, title, desc, color, bg }) => (
              <motion.div key={title} variants={fadeUp} className={`card p-6 group hover:shadow-lg transition-all duration-300 hover:-translate-y-1`}>
                <div className={`w-12 h-12 rounded-2xl ${bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`}>
                    <Icon className="text-white" size={17} />
                  </div>
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
                <p className="text-gray-500 dark:text-slate-400 text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          CATEGORIES
      ══════════════════════════════════════════════ */}
      <section className="py-20 bg-gray-50 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
            className="text-center mb-12"
          >
            <motion.p variants={fadeUp} className="text-primary-600 dark:text-primary-400 font-semibold text-sm uppercase tracking-widest mb-2">Browse by Subject</motion.p>
            <motion.h2 variants={fadeUp} className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white">
              Explore Our Collections
            </motion.h2>
          </motion.div>

          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
            className="grid grid-cols-2 sm:grid-cols-4 gap-4"
          >
            {CATEGORIES.map(({ name, icon, count }) => (
              <motion.div key={name} variants={fadeUp}>
                <Link
                  to={`/books?category=${encodeURIComponent(name)}`}
                  className="card p-5 flex flex-col items-center text-center group hover:shadow-lg hover:-translate-y-1 hover:border-primary-200 dark:hover:border-primary-700 transition-all duration-300 block"
                >
                  <span className="text-3xl mb-3 group-hover:scale-125 transition-transform duration-300">{icon}</span>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">{name}</h3>
                  <p className="text-xs text-primary-600 dark:text-primary-400 font-medium">{count} books</p>
                </Link>
              </motion.div>
            ))}
          </motion.div>

          <div className="text-center mt-8">
            <Link to="/books" className="btn-secondary inline-flex items-center gap-2">
              View All Categories <FiArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          RECENT BOOKS
      ══════════════════════════════════════════════ */}
      <section className="py-20 bg-white dark:bg-slate-800/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
            className="flex items-end justify-between mb-10"
          >
            <div>
              <motion.p variants={fadeUp} className="text-primary-600 dark:text-primary-400 font-semibold text-sm uppercase tracking-widest mb-1">Fresh Arrivals</motion.p>
              <motion.h2 variants={fadeUp} className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white">Recently Added</motion.h2>
            </div>
            <motion.div variants={fadeUp}>
              <Link to="/books" className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-primary-600 dark:text-primary-400 hover:gap-3 transition-all">
                View all books <FiArrowRight size={15} />
              </Link>
            </motion.div>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
            {loadingBooks
              ? Array(8).fill(0).map((_, i) => <SkeletonCard key={i} />)
              : featured.map((book) => <BookCard key={book._id} book={book} />)
            }
          </div>

          <div className="text-center mt-10 sm:hidden">
            <Link to="/books" className="btn-primary inline-flex items-center gap-2">
              View All Books <FiArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          ABOUT
      ══════════════════════════════════════════════ */}
      <section className="py-20 bg-gray-50 dark:bg-slate-900" id="about">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Visual side */}
            <motion.div
              initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-primary-950 p-10 text-white shadow-2xl">
                <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-rose-800/20 rounded-full translate-y-1/2 -translate-x-1/2 blur-xl" />
                <div className="relative">
                  <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-sm">
                    <FiBook size={30} className="text-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-3">Dr. Mahmud Husain Library</h3>
                  <p className="text-primary-200 leading-relaxed mb-6 text-sm">
                    Established in 1953, the central library of the University of Karachi is one of the largest academic libraries in Pakistan, housing over 300,000 volumes.
                  </p>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    {[['300K+', 'Volumes'], ['70+', 'Years',], ['50+', 'Journals']].map(([v, l]) => (
                      <div key={l} className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
                        <p className="text-xl font-bold">{v}</p>
                        <p className="text-primary-200 text-xs">{l}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              {/* Floating badge */}
              <div className="absolute -bottom-4 -right-4 bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-4 flex items-center gap-3 border border-gray-100 dark:border-slate-700">
                <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center">
                  <FiCheckCircle className="text-emerald-600 dark:text-emerald-400" size={20} />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-900 dark:text-white">100% Digital</p>
                  <p className="text-xs text-gray-400">No paperwork needed</p>
                </div>
              </div>
            </motion.div>

            {/* Text side */}
            <motion.div
              initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
            >
              <motion.p variants={fadeUp} className="text-primary-600 dark:text-primary-400 font-semibold text-sm uppercase tracking-widest mb-2">About UniLib</motion.p>
              <motion.h2 variants={fadeUp} className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-5">
                Pakistan's Premier University Library, Now Online
              </motion.h2>
              <motion.p variants={fadeUp} className="text-gray-500 dark:text-slate-400 mb-5 leading-relaxed">
                UniLib is the official digital portal of the Dr. Mahmud Husain Library, University of Karachi. Our mission is to make knowledge accessible to every student, researcher, and faculty member — anytime, anywhere.
              </motion.p>
              <motion.p variants={fadeUp} className="text-gray-500 dark:text-slate-400 mb-8 leading-relaxed">
                With over 10,000 digitally catalogued books across 80+ subjects, a fully automated borrowing and fine system, and real-time availability tracking, UniLib is redefining the academic library experience in Pakistan.
              </motion.p>
              <motion.div variants={fadeUp} className="space-y-3">
                {[
                  'Online book requests — no physical forms',
                  'Automated reminders before due dates',
                  'Real-time availability updates',
                  'Queue-based reservations with notifications',
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
                      <FiCheckCircle className="text-primary-600 dark:text-primary-400" size={12} />
                    </div>
                    <p className="text-sm text-gray-700 dark:text-slate-300">{item}</p>
                  </div>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          REVIEWS / TESTIMONIALS  (dynamic)
      ══════════════════════════════════════════════ */}
      {testimonials.length > 0 && (
        <section className="py-20 bg-white dark:bg-slate-800/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
              className="text-center mb-12"
            >
              <motion.p variants={fadeUp} className="text-primary-600 dark:text-primary-400 font-semibold text-sm uppercase tracking-widest mb-2">Student Voices</motion.p>
              <motion.h2 variants={fadeUp} className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white">
                What Our Students Say
              </motion.h2>
              <motion.p variants={fadeUp} className="text-gray-400 dark:text-slate-500 text-sm mt-2">
                Real reviews from verified readers
              </motion.p>
            </motion.div>

            <motion.div
              initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {testimonials.map((review, idx) => {
                const avatarColor = AVATAR_COLORS[idx % AVATAR_COLORS.length];
                const initial = review.user?.name?.[0]?.toUpperCase() || '?';
                return (
                  <motion.div key={review._id} variants={fadeUp}
                    className="card p-6 flex flex-col hover:shadow-lg transition-shadow duration-300"
                  >
                    {/* Stars */}
                    <div className="flex gap-0.5 mb-4">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <FiStar key={s} size={14} className={s <= review.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200 dark:text-slate-700'} />
                      ))}
                    </div>

                    {/* Book title */}
                    {review.book?.title && (
                      <p className="text-xs font-semibold text-primary-600 dark:text-primary-400 mb-2 uppercase tracking-wide truncate">
                        📖 {review.book.title}
                      </p>
                    )}

                    {/* Quote */}
                    <p className="text-gray-600 dark:text-slate-400 text-sm leading-relaxed flex-1 mb-5">
                      &ldquo;{review.comment}&rdquo;
                    </p>

                    {/* Author */}
                    <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-slate-700">
                      <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${avatarColor} flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}>
                        {initial}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">{review.user?.name}</p>
                        <p className="text-xs text-gray-400 dark:text-slate-500">
                          {review.book?.author ? `Reading "${review.book.author}"` : 'Verified Reader'}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════════════ */}
      <section className="py-20 bg-gray-50 dark:bg-slate-900">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
            className="text-center mb-12"
          >
            <motion.p variants={fadeUp} className="text-primary-600 dark:text-primary-400 font-semibold text-sm uppercase tracking-widest mb-2">Simple Process</motion.p>
            <motion.h2 variants={fadeUp} className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white">
              How It Works
            </motion.h2>
          </motion.div>

          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
            className="grid grid-cols-1 sm:grid-cols-4 gap-6 relative"
          >
            {[
              { step: '01', icon: FiUsers, title: 'Register', desc: 'Create your free student account with your university email.' },
              { step: '02', icon: FiSearch, title: 'Search Books', desc: 'Browse our catalog by title, author, category, or ISBN.' },
              { step: '03', icon: FiBookOpen, title: 'Request', desc: 'Submit a borrow request and await librarian approval.' },
              { step: '04', icon: FiCheckCircle, title: 'Collect', desc: 'Visit the library, collect your book, and enjoy reading!' },
            ].map(({ step, icon: Icon, title, desc }, i) => (
              <motion.div key={step} variants={fadeUp} className="relative">
                <div className="card p-6 text-center hover:shadow-md transition-shadow">
                  <div className="relative mx-auto w-14 h-14 mb-4">
                    <div className="w-14 h-14 bg-primary-50 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center">
                      <Icon className="text-primary-600 dark:text-primary-400" size={22} />
                    </div>
                    <span className="absolute -top-2 -right-2 w-5 h-5 bg-primary-600 text-white rounded-full text-[10px] font-bold flex items-center justify-center">{i + 1}</span>
                  </div>
                  <h3 className="font-bold text-gray-900 dark:text-white mb-1">{title}</h3>
                  <p className="text-xs text-gray-500 dark:text-slate-400 leading-relaxed">{desc}</p>
                </div>
                {i < 3 && (
                  <div className="hidden sm:block absolute top-7 left-full w-6 z-10 -translate-x-3">
                    <FiArrowRight className="text-primary-300 dark:text-primary-700" size={18} />
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          CTA
      ══════════════════════════════════════════════ */}
      {!user && (
        <section className="py-20 bg-gradient-to-br from-primary-700 via-primary-800 to-primary-950 relative overflow-hidden">
          <div className="absolute inset-0">
            <div className="absolute top-0 left-0 w-96 h-96 bg-white/5 rounded-full -translate-y-1/2 -translate-x-1/2 blur-3xl" />
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-rose-900/20 rounded-full translate-y-1/2 translate-x-1/2 blur-3xl" />
          </div>
          <div className="relative max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
              <motion.h2 variants={fadeUp} className="text-3xl lg:text-5xl font-extrabold text-white mb-4">
                Ready to Explore the Library?
              </motion.h2>
              <motion.p variants={fadeUp} className="text-primary-200 text-lg mb-8 max-w-xl mx-auto">
                Join thousands of University of Karachi students already using UniLib. Register for free and start borrowing today.
              </motion.p>
              <motion.div variants={fadeUp} className="flex flex-wrap gap-4 justify-center">
                <Link to="/register" className="inline-flex items-center gap-2 px-8 py-4 bg-white text-primary-700 font-bold rounded-2xl hover:bg-primary-50 transition-colors shadow-2xl text-sm">
                  Create Free Account <FiArrowRight size={16} />
                </Link>
                <Link to="/books" className="inline-flex items-center gap-2 px-8 py-4 bg-white/10 backdrop-blur-sm border border-white/20 text-white font-medium rounded-2xl hover:bg-white/20 transition-colors text-sm">
                  Browse Without Signing In
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════
          CONTACT / FOOTER INFO
      ══════════════════════════════════════════════ */}
      <section className="py-16 bg-white dark:bg-slate-800/30" id="contact">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center"
          >
            {[
              { icon: FiMapPin, label: 'Address', value: 'University Road, Karachi 75270, Pakistan', color: 'text-primary-500' },
              { icon: FiPhone, label: 'Phone', value: '+92 21 9926 1300-6', color: 'text-emerald-500' },
              { icon: FiMail, label: 'Email', value: 'library@uok.edu.pk', color: 'text-amber-500' },
            ].map(({ icon: Icon, label, value, color }) => (
              <motion.div key={label} variants={fadeUp} className="flex flex-col items-center gap-3">
                <div className={`w-12 h-12 rounded-2xl bg-gray-50 dark:bg-slate-700 flex items-center justify-center`}>
                  <Icon className={color} size={22} />
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">{label}</p>
                  <p className="text-sm text-gray-700 dark:text-slate-300 font-medium mt-0.5">{value}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
