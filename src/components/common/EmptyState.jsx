import { motion } from 'framer-motion';
import { FiInbox } from 'react-icons/fi';

export default function EmptyState({ title = 'Nothing here', message = '', icon: Icon = FiInbox, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 text-center"
    >
      <div className="w-16 h-16 bg-gray-100 dark:bg-slate-700 rounded-2xl flex items-center justify-center mb-4">
        <Icon className="text-gray-400 dark:text-slate-400" size={28} />
      </div>
      <h3 className="text-base font-semibold text-gray-700 dark:text-slate-300">{title}</h3>
      {message && <p className="text-sm text-gray-400 dark:text-slate-500 mt-1 max-w-xs">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </motion.div>
  );
}
