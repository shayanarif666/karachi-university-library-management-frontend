import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiBook, FiClock, FiCheckCircle } from 'react-icons/fi';
import { issueService } from '../../services/issueService';
import { PageLoader } from '../../components/common/Loader';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import { formatDate, isOverdue, daysOverdue, BOOK_PLACEHOLDER, imgFallback } from '../../utils/helpers';

const TABS = [
  { key: '', label: 'All' },
  { key: 'pending,approved,issued', label: 'Active' },
  { key: 'returned', label: 'Returned' },
  { key: 'rejected', label: 'Rejected' },
];

export default function MyBooks() {
  const [issues, setIssues] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    issueService.getAll({ status: activeTab, page, limit: 10 })
      .then((res) => {
        setIssues(res.data.data);
        setPagination(res.data.pagination);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activeTab, page]);

  console.log(issues)

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="mb-6">
        <h1 className="page-title">My Books</h1>
        <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">Track all your borrowed books and requests.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-slate-800 p-1 rounded-xl mb-6 w-fit">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => { setActiveTab(tab.key); setPage(1); }}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.key
                ? 'bg-white dark:bg-slate-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <PageLoader />
      ) : issues.length === 0 ? (
        <EmptyState icon={FiBook} title="No books found" message="Your book issues will appear here." />
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          {issues.map((issue) => {
            const overdue = issue.status === 'issued' && issue.dueDate && isOverdue(issue.dueDate);
            return (
              <div key={issue._id} className={`card p-4 flex items-start gap-4 ${overdue ? 'border-l-4 border-red-500' : ''}`}>
                <img
                  src={issue.book?.coverImage || BOOK_PLACEHOLDER}
                  alt={issue.book?.title}
                  className="w-14 h-20 rounded-lg object-cover flex-shrink-0"
                  onError={imgFallback}
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 dark:text-white truncate">{issue.book?.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-slate-400">{issue.book?.author}</p>
                  <p className="text-xs text-gray-400 dark:text-slate-500 font-mono mt-0.5">ISBN: {issue.book?.ISBN}</p>

                  <div className="flex flex-wrap items-center gap-3 mt-2">
                    <Badge status={issue.status} />
                    <span className="text-xs text-gray-400">Requested: {formatDate(issue.requestDate)}</span>
                    {issue.issueDate && <span className="text-xs text-gray-400 flex items-center gap-0.5"><FiBook size={10} /> Issued: {formatDate(issue.issueDate)}</span>}
                    {issue.dueDate && issue.status === 'issued' && (
                      <span className={`text-xs font-medium flex items-center gap-0.5 ${overdue ? 'text-red-600 dark:text-red-400' : 'text-gray-400'}`}>
                        <FiClock size={10} />
                        {overdue ? `${daysOverdue(issue.dueDate)} days overdue!` : `Due: ${formatDate(issue.dueDate)}`}
                      </span>
                    )}
                    {issue.returnDate && (
                      <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                        <FiCheckCircle size={10} /> Returned: {formatDate(issue.returnDate)}
                      </span>
                    )}
                  </div>
                  {issue.notes && <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 italic">Note: {issue.notes}</p>}
                </div>
              </div>
            );
          })}
        </motion.div>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
