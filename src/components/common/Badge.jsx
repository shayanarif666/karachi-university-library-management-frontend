import { FiBook, FiGlobe, FiHash, FiCalendar, FiFileText } from 'react-icons/fi';
import { getStatusColor } from '../../utils/helpers';

/* ═══════════════════════════════════════════════════════════════
   STATUS BADGE
   Usage: <Badge status="issued" /> or <Badge status="pending" label="Awaiting" />
   Enhanced with animated ping dot for live statuses.
═══════════════════════════════════════════════════════════════ */

const STATUS_LABELS = {
  pending:   'Pending',
  issued:    'Issued',
  returned:  'Returned',
  rejected:  'Rejected',
  approved:  'Approved',
  unpaid:    'Unpaid',
  paid:      'Paid',
  active:    'Active',
  fulfilled: 'Fulfilled',
  cancelled: 'Cancelled',
  expired:   'Expired',
  overdue:   'Overdue',
};

/* Statuses that show an animated ping dot */
const LIVE_STATUSES = {
  pending: 'bg-amber-400',
  issued:  'bg-blue-400',
  active:  'bg-teal-400',
  unpaid:  'bg-red-400',
};

export default function Badge({ status, label }) {
  const classes   = getStatusColor(status);
  const text      = label || STATUS_LABELS[status] || status;
  const dotColor  = LIVE_STATUSES[status];

  return (
    <span className={`badge gap-1.5 ${classes}`}>
      {dotColor && (
        <span className="relative flex h-1.5 w-1.5 flex-shrink-0">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${dotColor} opacity-70`} />
          <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${dotColor}`} />
        </span>
      )}
      {text}
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════════
   CATEGORY BADGE
   Usage: <CategoryBadge category="Fiction" />
   Each category name deterministically maps to a color from the palette.
═══════════════════════════════════════════════════════════════ */

const CATEGORY_PALETTE = [
  // bg classes must be full strings (JIT needs them to be static)
  { bg: 'bg-violet-100 dark:bg-violet-900/25',  text: 'text-violet-700 dark:text-violet-300',  dot: 'bg-violet-500'  },
  { bg: 'bg-blue-100 dark:bg-blue-900/25',      text: 'text-blue-700 dark:text-blue-300',      dot: 'bg-blue-500'    },
  { bg: 'bg-teal-100 dark:bg-teal-900/25',      text: 'text-teal-700 dark:text-teal-300',      dot: 'bg-teal-500'    },
  { bg: 'bg-emerald-100 dark:bg-emerald-900/25',text: 'text-emerald-700 dark:text-emerald-300',dot: 'bg-emerald-500' },
  { bg: 'bg-amber-100 dark:bg-amber-900/25',    text: 'text-amber-700 dark:text-amber-300',    dot: 'bg-amber-500'   },
  { bg: 'bg-orange-100 dark:bg-orange-900/25',  text: 'text-orange-700 dark:text-orange-300',  dot: 'bg-orange-500'  },
  { bg: 'bg-pink-100 dark:bg-pink-900/25',      text: 'text-pink-700 dark:text-pink-300',      dot: 'bg-pink-500'    },
  { bg: 'bg-indigo-100 dark:bg-indigo-900/25',  text: 'text-indigo-700 dark:text-indigo-300',  dot: 'bg-indigo-500'  },
  { bg: 'bg-cyan-100 dark:bg-cyan-900/25',      text: 'text-cyan-700 dark:text-cyan-300',      dot: 'bg-cyan-500'    },
  { bg: 'bg-rose-100 dark:bg-rose-900/25',      text: 'text-rose-700 dark:text-rose-300',      dot: 'bg-rose-500'    },
];

/** Deterministic hash — same string always → same bucket */
function hashStr(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(31, h) + str.charCodeAt(i) | 0;
  }
  return Math.abs(h);
}

export function CategoryBadge({ category, className = '' }) {
  if (!category) return null;
  const { bg, text } = CATEGORY_PALETTE[hashStr(category) % CATEGORY_PALETTE.length];

  return (
    <span
      className={[
        'inline-flex items-center gap-1.5',
        'px-2.5 py-1 rounded-full',
        'text-xs font-semibold tracking-wide',
        bg, text, className,
      ].join(' ')}
    >
      <FiBook size={9} className="flex-shrink-0" />
      {category}
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════════
   META BADGE
   Minimal chip for metadata: language, year, pages, ISBN, etc.
   Usage: <MetaBadge icon={FiGlobe} label="English" />
          <MetaBadge icon={FiCalendar} label={2019} />
═══════════════════════════════════════════════════════════════ */

export function MetaBadge({ icon: Icon = FiHash, label, className = '' }) {
  if (!label) return null;
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5',
        'px-2.5 py-1 rounded-lg',
        'text-xs font-medium',
        'bg-gray-100 dark:bg-[rgba(42,6,6,0.70)]',
        'text-gray-600 dark:text-[rgba(255,185,185,0.60)]',
        'border border-gray-200 dark:border-[rgba(210,50,50,0.12)]',
        className,
      ].join(' ')}
    >
      <Icon size={10} className="flex-shrink-0 opacity-70" />
      {label}
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════════
   LANGUAGE BADGE  (MetaBadge shorthand with globe icon)
═══════════════════════════════════════════════════════════════ */
export function LanguageBadge({ language, className }) {
  return <MetaBadge icon={FiGlobe} label={language} className={className} />;
}

/* ═══════════════════════════════════════════════════════════════
   TAG BADGE  — generic pill; pass any Tailwind color name
   Usage: <TagBadge color="emerald" label="Available" />
═══════════════════════════════════════════════════════════════ */

const TAG_COLORS = {
  emerald: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/25 dark:text-emerald-300',
  red:     'bg-red-100 text-red-600 dark:bg-red-900/25 dark:text-red-300',
  amber:   'bg-amber-100 text-amber-700 dark:bg-amber-900/25 dark:text-amber-300',
  blue:    'bg-blue-100 text-blue-700 dark:bg-blue-900/25 dark:text-blue-300',
  primary: 'bg-primary-100 text-primary-700 dark:bg-primary-900/25 dark:text-primary-300',
  gray:    'bg-gray-100 text-gray-600 dark:bg-[rgba(42,6,6,0.70)] dark:text-[rgba(255,185,185,0.60)]',
};

export function TagBadge({ color = 'gray', label, icon: Icon, className = '' }) {
  const cls = TAG_COLORS[color] || TAG_COLORS.gray;
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5',
        'px-2.5 py-1 rounded-full',
        'text-xs font-semibold',
        cls, className,
      ].join(' ')}
    >
      {Icon && <Icon size={10} className="flex-shrink-0" />}
      {label}
    </span>
  );
}
