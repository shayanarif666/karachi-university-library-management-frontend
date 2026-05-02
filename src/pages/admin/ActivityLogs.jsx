import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FiActivity, FiLayers } from 'react-icons/fi';
import { adminService } from '../../services/adminService';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import SearchBar from '../../components/common/SearchBar';
import Select from '../../components/common/Select';
import { PageLoader } from '../../components/common/Loader';
import { useDebounce } from '../../hooks/useDebounce';
import { formatDateTime } from '../../utils/helpers';

const ACTION_COLORS = {
  USER_REGISTERED:   'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  USER_LOGIN:        'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  BOOK_ADDED:        'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400',
  BOOK_UPDATED:      'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  BOOK_DELETED:      'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  ISSUE_REQUESTED:   'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  ISSUE_APPROVED:    'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  ISSUE_REJECTED:    'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  BOOK_RETURNED:     'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400',
  FINE_PAID:         'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  BOOK_RESERVED:     'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  USER_DEACTIVATED:  'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  USER_ACTIVATED:    'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
};

export default function ActivityLogs() {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [entityType, setEntityType] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search);

  const fetchLogs = useCallback(() => {
    setLoading(true);
    adminService.getLogs({ action: debouncedSearch, entityType, page, limit: 20 })
      .then((res) => { setLogs(res.data.data); setPagination(res.data.pagination); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [debouncedSearch, entityType, page]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);
  useEffect(() => { setPage(1); }, [debouncedSearch, entityType]);

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="page-title">Activity Logs</h1>
        <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">Full audit trail of all system actions.</p>
      </div>

      <div className="flex gap-3 mb-5">
        <SearchBar value={search} onChange={setSearch} placeholder="Filter by action..." className="flex-1" />
        <Select
          value={entityType}
          onChange={(v) => { setEntityType(v); setPage(1); }}
          options={[
            { value: '', label: 'All Types' },
            ...['Book', 'Issue', 'Fine', 'Reservation', 'Review', 'User'].map((t) => ({ value: t, label: t })),
          ]}
          placeholder="All Types"
          prefix={FiLayers}
          className="w-44"
        />
      </div>

      {loading ? (
        <PageLoader />
      ) : logs.length === 0 ? (
        <EmptyState icon={FiActivity} title="No logs found" />
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
          {logs.map((log) => (
            <div key={log._id} className="card p-4 flex items-start gap-4">
              <div className={`badge flex-shrink-0 mt-0.5 ${ACTION_COLORS[log.action] || 'bg-gray-100 text-gray-600 dark:bg-slate-700 dark:text-slate-400'}`}>
                {log.entityType}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-mono font-bold text-gray-700 dark:text-slate-300">{log.action}</span>
                  {log.user && (
                    <span className="text-xs text-gray-400">by <span className="font-medium text-gray-600 dark:text-slate-300">{log.user.name}</span> ({log.user.role})</span>
                  )}
                </div>
                {log.details && <p className="text-sm text-gray-600 dark:text-slate-400 mt-0.5">{log.details}</p>}
                <p className="text-xs text-gray-400 mt-1">{formatDateTime(log.createdAt)}</p>
              </div>
            </div>
          ))}
        </motion.div>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
