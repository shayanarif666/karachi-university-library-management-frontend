import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiAlertCircle, FiCheckCircle, FiDollarSign } from 'react-icons/fi';
import { fineService } from '../../services/fineService';
import { PageLoader } from '../../components/common/Loader';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import StatCard from '../../components/common/StatCard';
import { formatDate, formatCurrency } from '../../utils/helpers';

export default function MyFines() {
  const [fines, setFines] = useState([]);
  const [summary, setSummary] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [fineRes, summaryRes] = await Promise.all([
          fineService.getAll({ status: filter, page, limit: 10 }),
          fineService.getSummary(),
        ]);
        setFines(fineRes.data.data);
        setPagination(fineRes.data.pagination);
        setSummary(summaryRes.data.data);
      } catch {} finally { setLoading(false); }
    };
    fetchAll();
  }, [filter, page]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="mb-6">
        <h1 className="page-title">My Fines</h1>
        <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">Track and manage your library fines.</p>
      </div>

      {summary && (
        <div className="grid grid-cols-2 gap-4 mb-6">
          <StatCard
            label="Unpaid Fines"
            value={formatCurrency(summary.unpaid?.total || 0)}
            icon={FiAlertCircle}
            color={summary.unpaid?.total > 0 ? 'red' : 'emerald'}
            trend={`${summary.unpaid?.count || 0} pending ${summary.unpaid?.count === 1 ? 'fine' : 'fines'}`}
          />
          <StatCard
            label="Total Paid"
            value={formatCurrency(summary.paid?.total || 0)}
            icon={FiCheckCircle}
            color="emerald"
            trend={`${summary.paid?.count || 0} paid ${summary.paid?.count === 1 ? 'fine' : 'fines'}`}
          />
        </div>
      )}

      {/* Filter */}
      <div className="flex gap-1 bg-gray-100 dark:bg-slate-800 p-1 rounded-xl mb-5 w-fit">
        {[['', 'All'], ['unpaid', 'Unpaid'], ['paid', 'Paid']].map(([val, label]) => (
          <button
            key={val}
            onClick={() => { setFilter(val); setPage(1); }}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              filter === val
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
      ) : fines.length === 0 ? (
        <EmptyState icon={FiDollarSign} title="No fines" message="You have no fines. Keep returning books on time!" />
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          {fines.map((fine) => (
            <div key={fine._id} className={`card p-4 ${fine.status === 'unpaid' ? 'border-l-4 border-red-400' : 'border-l-4 border-emerald-400'}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 dark:text-white">{fine.book?.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-slate-400">{fine.book?.author}</p>
                  <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-400">
                    <span>{fine.daysLate} day{fine.daysLate > 1 ? 's' : ''} late</span>
                    <span>Rate: {formatCurrency(fine.perDayRate)}/day</span>
                    {fine.issue?.dueDate && <span>Due: {formatDate(fine.issue.dueDate)}</span>}
                    {fine.issue?.returnDate && <span>Returned: {formatDate(fine.issue.returnDate)}</span>}
                    {fine.paidAt && <span>Paid: {formatDate(fine.paidAt)}</span>}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className={`text-xl font-bold ${fine.status === 'unpaid' ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                    {formatCurrency(fine.amount)}
                  </p>
                  <Badge status={fine.status} />
                  {fine.status === 'unpaid' && (
                    <p className="text-xs text-gray-400 mt-1">Pay at library desk</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
