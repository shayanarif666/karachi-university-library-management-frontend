import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiBook, FiAlertCircle, FiBookmark, FiClock, FiArrowRight,
  FiCheckCircle, FiTrendingUp, FiCalendar, FiStar,
} from 'react-icons/fi';
import { userService } from '../../services/userService';
import { useAuth } from '../../context/AuthContext';
import { PageLoader } from '../../components/common/Loader';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import { formatDate, isOverdue, daysOverdue, daysUntilDue, formatCurrency, BOOK_PLACEHOLDER, imgFallback } from '../../utils/helpers';

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.4, ease: 'easeOut' } }),
};

function StatCard({ label, value, icon: Icon, color, sub, index }) {
  const colors = {
    primary: 'from-primary-500 to-primary-800',
    emerald: 'from-emerald-500 to-teal-600',
    red:     'from-red-500 to-rose-600',
    purple:  'from-amber-500 to-orange-500',
    amber:   'from-amber-500 to-orange-500',
  };
  const bg = colors[color] || colors.primary;

  return (
    <motion.div
      custom={index}
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{label}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
          {sub && <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">{sub}</p>}
        </div>
        <div className={`w-11 h-11 bg-gradient-to-br ${bg} rounded-xl flex items-center justify-center shadow-md flex-shrink-0`}>
          <Icon size={18} className="text-white" />
        </div>
      </div>
    </motion.div>
  );
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userService.getDashboard()
      .then((res) => setData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;
  if (!data) return null;

  const { activeIssues, returnHistory, unpaidFines, activeReservations, stats } = data;
  const firstName = user?.name?.split(' ')[0];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const overdueCount = activeIssues.filter(
    (i) => i.dueDate && isOverdue(i.dueDate) && i.status === 'issued'
  ).length;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">

      {/* Greeting banner */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden bg-gradient-to-r from-primary-600 via-primary-700 to-primary-950 rounded-2xl p-6 text-white shadow-lg shadow-primary-500/20"
      >
        {/* Background blobs */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-40 h-40 bg-rose-900/20 rounded-full translate-y-1/2 pointer-events-none" />

        <div className="relative">
          <p className="text-primary-200 text-sm font-medium">{greeting},</p>
          <h1 className="text-2xl font-extrabold mt-0.5">{firstName} 👋</h1>
          <p className="text-primary-200 text-sm mt-1.5 max-w-md">
            {overdueCount > 0
              ? `You have ${overdueCount} overdue book${overdueCount > 1 ? 's' : ''}. Please return them to avoid additional fines.`
              : stats.activeCount > 0
              ? `You currently have ${stats.activeCount} book${stats.activeCount > 1 ? 's' : ''} issued. Keep reading!`
              : 'Your library slate is clean. Browse books and start reading!'}
          </p>
          <Link
            to="/books"
            className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-white/20 hover:bg-white/30 text-white text-sm font-semibold rounded-xl transition-colors backdrop-blur-sm"
          >
            <FiBook size={14} /> Browse Books <FiArrowRight size={13} />
          </Link>
        </div>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard index={0} label="Active Issues" value={stats.activeCount} icon={FiBook} color="primary" sub="Currently borrowed" />
        <StatCard index={1} label="Returned" value={stats.returnedCount} icon={FiCheckCircle} color="emerald" sub="Total books" />
        <StatCard
          index={2}
          label="Unpaid Fines"
          value={formatCurrency(stats.totalFineAmount)}
          icon={FiAlertCircle}
          color={stats.totalFineAmount > 0 ? 'red' : 'emerald'}
          sub={unpaidFines.length > 0 ? `${unpaidFines.length} fine${unpaidFines.length > 1 ? 's' : ''}` : 'All clear'}
        />
        <StatCard index={3} label="Reservations" value={stats.reservationCount} icon={FiBookmark} color="amber" sub="In queue" />
      </div>

      {/* Outstanding fines alert */}
      {unpaidFines.length > 0 && (
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center justify-between gap-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-2xl p-4"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 bg-red-100 dark:bg-red-900/40 rounded-xl flex items-center justify-center flex-shrink-0">
              <FiAlertCircle className="text-red-600 dark:text-red-400" size={16} />
            </div>
            <div>
              <p className="font-semibold text-red-800 dark:text-red-300 text-sm">Outstanding Library Fines</p>
              <p className="text-red-600 dark:text-red-400 text-xs mt-0.5">
                {unpaidFines.length} unpaid fine{unpaidFines.length > 1 ? 's' : ''} totaling{' '}
                <strong>{formatCurrency(stats.totalFineAmount)}</strong>. Please clear them at the library desk.
              </p>
            </div>
          </div>
          <Link
            to="/my-fines"
            className="flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl transition-colors"
          >
            View Fines <FiArrowRight size={11} />
          </Link>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Active Issues — wider */}
        <motion.div
          custom={4}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          className="lg:col-span-3 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-primary-50 dark:bg-primary-900/30 rounded-lg flex items-center justify-center">
                <FiBook size={13} className="text-primary-600 dark:text-primary-400" />
              </div>
              <h2 className="text-sm font-bold text-gray-900 dark:text-white">Active Issues</h2>
            </div>
            <Link to="/my-books" className="flex items-center gap-1 text-xs text-primary-600 dark:text-primary-400 font-medium hover:gap-1.5 transition-all">
              View all <FiArrowRight size={11} />
            </Link>
          </div>

          <div className="p-4">
            {activeIssues.length === 0 ? (
              <EmptyState icon={FiBook} title="No active issues" message="Browse books and request to borrow." />
            ) : (
              <div className="space-y-2.5">
                {activeIssues.slice(0, 5).map((issue) => {
                  const overdue = issue.dueDate && isOverdue(issue.dueDate) && issue.status === 'issued';
                  const dueIn = issue.dueDate && !overdue ? daysUntilDue(issue.dueDate) : null;
                  return (
                    <div
                      key={issue._id}
                      className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${
                        overdue
                          ? 'bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800/50'
                          : 'bg-gray-50 dark:bg-slate-700/40 hover:bg-gray-100 dark:hover:bg-slate-700/60'
                      }`}
                    >
                      <img
                        src={issue.book?.coverImage?.url || BOOK_PLACEHOLDER}
                        alt={issue.book?.title}
                        className="w-9 h-12 rounded-lg object-cover flex-shrink-0 shadow-sm"
                        onError={imgFallback}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{issue.book?.title}</p>
                        <p className="text-xs text-gray-400 dark:text-slate-500 truncate">{issue.book?.author}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <Badge status={issue.status} />
                          {issue.dueDate && (
                            <span className={`text-xs flex items-center gap-0.5 ${overdue ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-gray-400 dark:text-slate-500'}`}>
                              <FiClock size={10} />
                              {overdue
                                ? `${daysOverdue(issue.dueDate)}d overdue`
                                : dueIn === 0
                                ? 'Due today'
                                : dueIn === 1
                                ? 'Due tomorrow'
                                : `Due ${formatDate(issue.dueDate)}`}
                            </span>
                          )}
                        </div>
                      </div>
                      {overdue && (
                        <span className="flex-shrink-0 text-xs font-bold text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30 px-2 py-0.5 rounded-full">
                          Overdue
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>

        {/* Right column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Actions */}
          <motion.div
            custom={5}
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm p-4"
          >
            <h2 className="text-sm font-bold text-gray-900 dark:text-white mb-3">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-2">
              {[
                { to: '/books',           icon: FiBook,       label: 'Browse Books',   bg: 'bg-primary-50 dark:bg-primary-900/20',   text: 'text-primary-700 dark:text-primary-400' },
                { to: '/my-books',        icon: FiTrendingUp, label: 'My Issues',      bg: 'bg-rose-50 dark:bg-rose-900/20',         text: 'text-rose-700 dark:text-rose-400' },
                { to: '/my-fines',        icon: FiAlertCircle,label: 'My Fines',       bg: 'bg-red-50 dark:bg-red-900/20',           text: 'text-red-700 dark:text-red-400' },
                { to: '/my-reservations', icon: FiBookmark,   label: 'Reservations',   bg: 'bg-amber-50 dark:bg-amber-900/20',       text: 'text-amber-700 dark:text-amber-500' },
              ].map(({ to, icon: Icon, label, bg, text }) => (
                <Link
                  key={to}
                  to={to}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl ${bg} hover:opacity-80 transition-opacity`}
                >
                  <Icon size={18} className={text} />
                  <span className={`text-xs font-semibold ${text}`}>{label}</span>
                </Link>
              ))}
            </div>
          </motion.div>

          {/* Active Reservations */}
          {activeReservations.length > 0 && (
            <motion.div
              custom={6}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-slate-700">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-amber-50 dark:bg-amber-900/30 rounded-lg flex items-center justify-center">
                    <FiBookmark size={12} className="text-amber-600 dark:text-amber-400" />
                  </div>
                  <h2 className="text-sm font-bold text-gray-900 dark:text-white">Reservations</h2>
                </div>
                <Link to="/my-reservations" className="text-xs text-primary-600 dark:text-primary-400 font-medium">View all</Link>
              </div>
              <div className="p-3 space-y-2">
                {activeReservations.slice(0, 3).map((r) => (
                  <div key={r._id} className="flex items-center gap-2.5 p-2 rounded-xl bg-amber-50/60 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800/30">
                    <img
                      src={r.book?.coverImage?.url || BOOK_PLACEHOLDER}
                      alt={r.book?.title}
                      className="w-8 h-11 rounded-lg object-cover flex-shrink-0"
                      onError={imgFallback}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">{r.book?.title}</p>
                      <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">Queue #{r.queuePosition}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Recent Return History */}
      {returnHistory.length > 0 && (
        <motion.div
          custom={7}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center">
                <FiCheckCircle size={13} className="text-emerald-600 dark:text-emerald-400" />
              </div>
              <h2 className="text-sm font-bold text-gray-900 dark:text-white">Recent Returns</h2>
            </div>
            <Link to="/my-books" className="flex items-center gap-1 text-xs text-primary-600 dark:text-primary-400 font-medium hover:gap-1.5 transition-all">
              Full history <FiArrowRight size={11} />
            </Link>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-slate-700/60">
            {returnHistory.slice(0, 4).map((issue) => (
              <div key={issue._id} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                <img
                  src={issue.book?.coverImage?.url || BOOK_PLACEHOLDER}
                  alt={issue.book?.title}
                  className="w-8 h-11 rounded-lg object-cover flex-shrink-0 shadow-sm"
                  onError={imgFallback}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{issue.book?.title}</p>
                  <p className="text-xs text-gray-400 dark:text-slate-500 truncate">{issue.book?.author}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-full">
                    <FiCheckCircle size={10} /> Returned
                  </span>
                  {issue.returnDate && (
                    <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5 flex items-center justify-end gap-0.5">
                      <FiCalendar size={10} /> {formatDate(issue.returnDate)}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
