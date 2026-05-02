import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FiDollarSign, FiCheckCircle } from 'react-icons/fi';
import { fineService } from '../../services/fineService';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { PageLoader } from '../../components/common/Loader';
import { formatDate, formatCurrency, getErrorMessage } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function ManageFines() {
  const [fines, setFines] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('unpaid');
  const [page, setPage] = useState(1);
  const [payId, setPayId] = useState(null);
  const [paying, setPaying] = useState(false);

  const fetchFines = useCallback(() => {
    setLoading(true);
    fineService.getAll({ status: filter, page, limit: 15 })
      .then((res) => { setFines(res.data.data); setPagination(res.data.pagination); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filter, page]);

  useEffect(() => { fetchFines(); }, [fetchFines]);
  useEffect(() => { setPage(1); }, [filter]);

  const handleMarkPaid = async () => {
    setPaying(true);
    try {
      const res = await fineService.markPaid(payId);
      setFines((prev) => prev.map((f) => f._id === payId ? res.data.data : f));
      toast.success('Fine marked as paid');
      setPayId(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="page-title">Manage Fines</h1>
        <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">Track and collect library fines.</p>
      </div>

      <div className="flex gap-1 bg-gray-100 dark:bg-slate-800 p-1 rounded-xl mb-5 w-fit">
        {[['unpaid', 'Unpaid'], ['paid', 'Paid'], ['', 'All']].map(([val, label]) => (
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
        <EmptyState icon={FiDollarSign} title="No fines found" />
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-slate-700/50 border-b border-gray-100 dark:border-slate-700">
                <tr className="text-left text-xs text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                  <th className="px-4 py-3 font-semibold">User</th>
                  <th className="px-4 py-3 font-semibold">Book</th>
                  <th className="px-4 py-3 font-semibold">Days Late</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-slate-700/50">
                {fines.map((fine) => (
                  <tr key={fine._id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 dark:text-white">{fine.user?.name}</p>
                      <p className="text-xs text-gray-400">{fine.user?.studentId}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-gray-900 dark:text-white truncate max-w-[150px]">{fine.book?.title}</p>
                      <p className="text-xs text-gray-400">{fine.book?.author}</p>
                    </td>
                    <td className="px-4 py-3 text-center font-semibold text-red-500">{fine.daysLate}</td>
                    <td className="px-4 py-3 font-bold text-gray-900 dark:text-white">{formatCurrency(fine.amount)}</td>
                    <td className="px-4 py-3"><Badge status={fine.status} /></td>
                    <td className="px-4 py-3 text-xs text-gray-400">{formatDate(fine.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">
                        {fine.status === 'unpaid' && (
                          <button
                            onClick={() => setPayId(fine._id)}
                            className="p-2 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"
                            title="Mark as paid"
                          >
                            <FiCheckCircle size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />

      <ConfirmDialog
        isOpen={!!payId}
        onClose={() => setPayId(null)}
        onConfirm={handleMarkPaid}
        title="Mark Fine as Paid"
        message="Confirm that this fine has been collected from the student?"
        confirmText="Mark as Paid"
        variant="primary"
        loading={paying}
      />
    </div>
  );
}
