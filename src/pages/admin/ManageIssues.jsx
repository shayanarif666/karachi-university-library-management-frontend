import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FiCheck, FiX, FiRotateCcw, FiFileText } from 'react-icons/fi';
import { issueService } from '../../services/issueService';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { PageLoader } from '../../components/common/Loader';
import { formatDate, isOverdue, daysOverdue, BOOK_PLACEHOLDER, imgFallback, getErrorMessage } from '../../utils/helpers';
import toast from 'react-hot-toast';

const STATUS_TABS = [
  { key: '', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'issued', label: 'Issued' },
  { key: 'returned', label: 'Returned' },
  { key: 'rejected', label: 'Rejected' },
];

export default function ManageIssues() {
  const [issues, setIssues] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('pending');
  const [page, setPage] = useState(1);
  const [actionId, setActionId] = useState(null);
  const [actionType, setActionType] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchIssues = useCallback(() => {
    setLoading(true);
    issueService.getAll({ status: tab, page, limit: 15 })
      .then((res) => { setIssues(res.data.data); setPagination(res.data.pagination); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [tab, page]);

  useEffect(() => { fetchIssues(); }, [fetchIssues]);
  useEffect(() => { setPage(1); }, [tab]);

  const confirmAction = (id, type) => { setActionId(id); setActionType(type); };

  const handleAction = async () => {
    setActionLoading(true);
    try {
      if (actionType === 'approve') await issueService.approve(actionId);
      else if (actionType === 'reject') await issueService.reject(actionId);
      else if (actionType === 'return') await issueService.return(actionId);
      toast.success(`Book ${actionType === 'return' ? 'returned' : actionType + 'd'} successfully`);
      setActionId(null);
      fetchIssues();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const actionLabels = { approve: 'Approve Issue', reject: 'Reject Request', return: 'Process Return' };
  const actionMessages = {
    approve: 'Approve this book issue request? The book will be marked as issued.',
    reject:  'Reject this issue request?',
    return:  'Mark this book as returned? Fines will be calculated automatically if overdue.',
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="page-title">Manage Issues</h1>
        <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">Approve, reject, and process book returns.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-slate-800 p-1 rounded-xl mb-5 overflow-x-auto w-fit">
        {STATUS_TABS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => { setTab(key); setPage(1); }}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              tab === key
                ? 'bg-white dark:bg-slate-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 dark:text-slate-400 hover:text-gray-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <PageLoader />
      ) : issues.length === 0 ? (
        <EmptyState icon={FiFileText} title="No issues found" message="Issue requests will appear here." />
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-slate-700/50 border-b border-gray-100 dark:border-slate-700">
                <tr className="text-left text-xs text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                  <th className="px-4 py-3 font-semibold">Book</th>
                  <th className="px-4 py-3 font-semibold">User</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Requested</th>
                  <th className="px-4 py-3 font-semibold">Due Date</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-slate-700/50">
                {issues.map((issue) => {
                  const overdue = issue.status === 'issued' && issue.dueDate && isOverdue(issue.dueDate);
                  return (
                    <tr key={issue._id} className={`hover:bg-gray-50 dark:hover:bg-slate-700/30 ${overdue ? 'bg-red-50/50 dark:bg-red-900/5' : ''}`}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={issue.book?.coverImage?.url || BOOK_PLACEHOLDER} alt="" className="w-8 h-11 rounded object-cover" onError={imgFallback} />
                          <div className="min-w-0">
                            <p className="font-medium text-gray-900 dark:text-white truncate max-w-[150px]">{issue.book?.title}</p>
                            <p className="text-xs text-gray-400">{issue.book?.author}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900 dark:text-white">{issue.user?.name}</p>
                        <p className="text-xs text-gray-400">{issue.user?.studentId}</p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge status={issue.status} />
                        {overdue && <p className="text-xs text-red-500 mt-0.5">{daysOverdue(issue.dueDate)}d overdue</p>}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-400">{formatDate(issue.requestDate)}</td>
                      <td className="px-4 py-3 text-xs">
                        {issue.dueDate ? (
                          <span className={overdue ? 'text-red-500 font-semibold' : 'text-gray-400'}>{formatDate(issue.dueDate)}</span>
                        ) : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {issue.status === 'pending' && (
                            <>
                              <button onClick={() => confirmAction(issue._id, 'approve')} className="p-2 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors" title="Approve"><FiCheck size={15} /></button>
                              <button onClick={() => confirmAction(issue._id, 'reject')} className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors" title="Reject"><FiX size={15} /></button>
                            </>
                          )}
                          {issue.status === 'issued' && (
                            <button onClick={() => confirmAction(issue._id, 'return')} className="p-2 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors" title="Process Return"><FiRotateCcw size={15} /></button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />

      <ConfirmDialog
        isOpen={!!actionId}
        onClose={() => setActionId(null)}
        onConfirm={handleAction}
        title={actionType ? actionLabels[actionType] : ''}
        message={actionType ? actionMessages[actionType] : ''}
        confirmText={actionType ? actionLabels[actionType] : ''}
        variant={actionType === 'reject' ? 'danger' : 'primary'}
        loading={actionLoading}
      />
    </div>
  );
}
