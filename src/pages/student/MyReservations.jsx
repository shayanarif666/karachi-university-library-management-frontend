import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiBookmark, FiX } from 'react-icons/fi';
import { reservationService } from '../../services/reservationService';
import { PageLoader } from '../../components/common/Loader';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';
import { formatDate, BOOK_PLACEHOLDER, imgFallback, getErrorMessage } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function MyReservations() {
  const [reservations, setReservations] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [cancelId, setCancelId] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const fetchReservations = () => {
    setLoading(true);
    reservationService.getAll({ page, limit: 10 })
      .then((res) => { setReservations(res.data.data); setPagination(res.data.pagination); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(fetchReservations, [page]);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await reservationService.cancel(cancelId);
      toast.success('Reservation cancelled');
      setReservations((prev) => prev.filter((r) => r._id !== cancelId));
      setCancelId(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="mb-6">
        <h1 className="page-title">My Reservations</h1>
        <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">Books you have reserved in queue.</p>
      </div>

      {loading ? (
        <PageLoader />
      ) : reservations.length === 0 ? (
        <EmptyState icon={FiBookmark} title="No reservations" message="Reserve unavailable books to get notified when they're available." />
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          {reservations.map((r) => (
            <div key={r._id} className="card p-4 flex items-center gap-4">
              <img
                src={r.book?.coverImage?.url || BOOK_PLACEHOLDER}
                alt={r.book?.title}
                className="w-12 h-16 rounded-lg object-cover flex-shrink-0"
                onError={imgFallback}
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 dark:text-white truncate">{r.book?.title}</h3>
                <p className="text-sm text-gray-500 dark:text-slate-400">{r.book?.author}</p>
                <div className="flex flex-wrap items-center gap-3 mt-1">
                  <Badge status={r.status} />
                  <span className="text-xs text-gray-400">Queue #{r.queuePosition}</span>
                  <span className="text-xs text-gray-400">Reserved: {formatDate(r.reservedAt)}</span>
                  {r.expiresAt && <span className="text-xs text-amber-600 dark:text-amber-400">Expires: {formatDate(r.expiresAt)}</span>}
                </div>
              </div>
              {r.status === 'active' && (
                <button
                  onClick={() => setCancelId(r._id)}
                  className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex-shrink-0"
                  title="Cancel reservation"
                >
                  <FiX size={16} />
                </button>
              )}
            </div>
          ))}
        </motion.div>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />

      <ConfirmDialog
        isOpen={!!cancelId}
        onClose={() => setCancelId(null)}
        onConfirm={handleCancel}
        title="Cancel Reservation"
        message="Are you sure you want to cancel this reservation? You will lose your queue position."
        confirmText="Cancel Reservation"
        variant="danger"
        loading={cancelling}
      />
    </div>
  );
}
