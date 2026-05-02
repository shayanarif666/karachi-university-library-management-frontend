import { motion } from 'framer-motion';

export default function StatCard({ label, value, icon: Icon, color = 'primary', trend }) {
  const colors = {
    primary:  { bg: 'bg-primary-50 dark:bg-primary-900/20',  icon: 'text-primary-600 dark:text-primary-400',  iconBg: 'bg-primary-100 dark:bg-primary-900/40' },
    emerald:  { bg: 'bg-emerald-50 dark:bg-emerald-900/20',  icon: 'text-emerald-600 dark:text-emerald-400',  iconBg: 'bg-emerald-100 dark:bg-emerald-900/40' },
    amber:    { bg: 'bg-amber-50 dark:bg-amber-900/20',      icon: 'text-amber-600 dark:text-amber-400',      iconBg: 'bg-amber-100 dark:bg-amber-900/40' },
    red:      { bg: 'bg-red-50 dark:bg-red-900/20',          icon: 'text-red-600 dark:text-red-400',          iconBg: 'bg-red-100 dark:bg-red-900/40' },
    purple:   { bg: 'bg-violet-50 dark:bg-violet-900/20',    icon: 'text-violet-600 dark:text-violet-400',    iconBg: 'bg-violet-100 dark:bg-violet-900/40' },
    blue:     { bg: 'bg-sky-50 dark:bg-sky-900/20',          icon: 'text-sky-600 dark:text-sky-400',          iconBg: 'bg-sky-100 dark:bg-sky-900/40' },
    teal:     { bg: 'bg-teal-50 dark:bg-teal-900/20',        icon: 'text-teal-600 dark:text-teal-400',        iconBg: 'bg-teal-100 dark:bg-teal-900/40' },
  };

  const c = colors[color] || colors.primary;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={`card p-5 ${c.bg} border-0`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-slate-400">{label}</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{value ?? '—'}</p>
          {trend && <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">{trend}</p>}
        </div>
        {Icon && (
          <div className={`w-12 h-12 ${c.iconBg} rounded-xl flex items-center justify-center flex-shrink-0`}>
            <Icon className={c.icon} size={22} />
          </div>
        )}
      </div>
    </motion.div>
  );
}
