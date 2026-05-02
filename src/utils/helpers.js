import { format, formatDistanceToNow, isPast, differenceInDays } from 'date-fns';

export const formatDate = (date) => {
  if (!date) return '—';
  return format(new Date(date), 'MMM dd, yyyy');
};

export const formatDateTime = (date) => {
  if (!date) return '—';
  return format(new Date(date), 'MMM dd, yyyy • h:mm a');
};

export const timeAgo = (date) => {
  if (!date) return '—';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const isOverdue = (dueDate) => {
  if (!dueDate) return false;
  return isPast(new Date(dueDate));
};

export const daysUntilDue = (dueDate) => {
  if (!dueDate) return null;
  return differenceInDays(new Date(dueDate), new Date());
};

export const daysOverdue = (dueDate) => {
  if (!dueDate) return 0;
  const diff = differenceInDays(new Date(), new Date(dueDate));
  return diff > 0 ? diff : 0;
};

export const getStatusColor = (status) => {
  const colors = {
    pending:  'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    approved: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400',
    issued:   'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    returned: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    rejected: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
    unpaid:   'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
    paid:     'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    active:   'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400',
    fulfilled:'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    cancelled:'bg-gray-100 text-gray-500 dark:bg-gray-800/60 dark:text-gray-400',
    expired:  'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    overdue:  'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
  };
  return colors[status] || 'bg-gray-100 text-gray-600 dark:bg-gray-800/60 dark:text-gray-400';
};

export const getErrorMessage = (error) => {
  return error?.response?.data?.message || error?.message || 'Something went wrong';
};

export const truncate = (str, length = 60) => {
  if (!str) return '';
  return str.length > length ? `${str.slice(0, length)}...` : str;
};

export const formatCurrency = (amount) => `$${(amount || 0).toFixed(2)}`;

// Local SVG served by Vite/static host — never triggers a network request
export const BOOK_PLACEHOLDER = '/book-placeholder.svg';

// onError handler for <img> — prevents infinite retry loop when src fails
export const imgFallback = (e) => {
  e.target.onerror = null;          // detach handler so it never fires again
  e.target.src = BOOK_PLACEHOLDER;
};
