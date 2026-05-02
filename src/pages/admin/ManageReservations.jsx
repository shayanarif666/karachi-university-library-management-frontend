import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FiBookmark, FiX } from 'react-icons/fi';
import { reservationService } from '../../services/reservationService';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { PageLoader } from '../../components/common/Loader';
import { formatDate, BOOK_PLACEHOLDER, imgFallback, getErrorMessage } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function ManageReservations() {
  const [reservations, setReservations] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('active');
  const [page, setPage] = useState(1);
  const [cancelId, setCancelId] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const fetchReservations = useCallback(() => {
    setLoading(true);
    reservationService.getAll({ status: filter, page, limit: 15 })
      .then((res) => { setReservations(res.data.data); setPagination(res.data.pagination); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filter, page]);

  useEffect(() => { fetchReservations(); }, [fetchReservations]);
  useEffect(() => { setPage(1); }, [filter]);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await reservationService.cancel(cancelId);
      toast.success('Reservation cancelled');
      fetchReservations();
      setCancelId(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="page-title">Manage Reservations</h1>
        <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">View and manage the book reservation queue.</p>
      </div>

      <div className="flex gap-1 bg-gray-100 dark:bg-slate-800 p-1 rounded-xl mb-5 w-fit">
        {[['active', 'Active'], ['fulfilled', 'Fulfilled'], ['cancelled', 'Cancelled'], ['expired', 'Expired'], ['', 'All']].map(([val, label]) => (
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
      ) : reservations.length === 0 ? (
        <EmptyState icon={FiBookmark} title="No reservations found" />
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-slate-700/50 border-b border-gray-100 dark:border-slate-700">
                <tr className="text-left text-xs text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                  <th className="px-4 py-3 font-semibold">Book</th>
                  <th className="px-4 py-3 font-semibold">User</th>
                  <th className="px-4 py-3 font-semibold">Queue #</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Reserved</th>
                  <th className="px-4 py-3 font-semibold">Expires</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-slate-700/50">
                {reservations.map((r) => (
                  <tr key={r._id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={r.book?.coverImage?.url || BOOK_PLACEHOLDER} alt="" className="w-8 h-11 rounded object-cover" onError={imgFallback} />
                        <div className="min-w-0">
                          <p className="font-medium text-gray-900 dark:text-white truncate max-w-[150px]">{r.book?.title}</p>
                          <p className="text-xs text-gray-400">{r.book?.author}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 dark:text-white">{r.user?.name}</p>
                      <p className="text-xs text-gray-400">{r.user?.studentId}</p>
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-primary-600 dark:text-primary-400">#{r.queuePosition}</td>
                    <td className="px-4 py-3"><Badge status={r.status} /></td>
                    <td className="px-4 py-3 text-xs text-gray-400">{formatDate(r.reservedAt)}</td>
                    <td className="px-4 py-3 text-xs text-amber-500">{r.expiresAt ? formatDate(r.expiresAt) : '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">
                        {r.status === 'active' && (
                          <button onClick={() => setCancelId(r._id)} className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors" title="Cancel">
                            <FiX size={15} />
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
        isOpen={!!cancelId}
        onClose={() => setCancelId(null)}
        onConfirm={handleCancel}
        title="Cancel Reservation"
        message="Cancel this reservation? The user will lose their queue position."
        confirmText="Cancel Reservation"
        variant="danger"
        loading={cancelling}
      />
    </div>
  );
}
