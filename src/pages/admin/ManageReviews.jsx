import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FiStar, FiCheck, FiX, FiTrash2, FiMessageSquare } from 'react-icons/fi';
import { adminService } from '../../services/adminService';
import Pagination from '../../components/common/Pagination';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { PageLoader } from '../../components/common/Loader';
import { BOOK_PLACEHOLDER, imgFallback, getErrorMessage } from '../../utils/helpers';
import toast from 'react-hot-toast';

const TABS = [
  { key: 'pending', label: 'Pending Approval' },
  { key: 'approved', label: 'Approved' },
];

const Stars = ({ rating }) => (
  <span className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((s) => (
      <FiStar
        key={s}
        size={12}
        className={s <= rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300 dark:text-slate-600'}
      />
    ))}
  </span>
);

export default function ManageReviews() {
  const [tab, setTab] = useState('pending');
  const [reviews, setReviews] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const [actionLoading, setActionLoading] = useState(null); // review id being acted on
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchReviews = useCallback(() => {
    setLoading(true);
    adminService.getReviews({ status: tab, page, limit: 15 })
      .then((res) => {
        setReviews(res.data.data);
        setPagination(res.data.pagination);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [tab, page]);

  useEffect(() => { fetchReviews(); }, [fetchReviews]);
  useEffect(() => { setPage(1); }, [tab]);

  const handleApprove = async (id, approve) => {
    setActionLoading(id);
    try {
      await adminService.approveReview(id, approve);
      toast.success(approve ? 'Review approved and published' : 'Review rejected');
      fetchReviews();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await adminService.deleteReview(deleteId);
      toast.success('Review deleted');
      setDeleteId(null);
      fetchReviews();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const pendingCount = tab === 'pending' ? (pagination?.total ?? 0) : null;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <h1 className="page-title">Review Moderation</h1>
        <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">
          Approve student reviews before they appear on book pages
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-5 bg-gray-100 dark:bg-slate-800/60 rounded-xl p-1 w-fit">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
              tab === t.key
                ? 'bg-white dark:bg-primary-700 text-primary-700 dark:text-white shadow-sm'
                : 'text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-white'
            }`}
          >
            {t.label}
            {t.key === 'pending' && pendingCount !== null && pendingCount > 0 && (
              <span className="ml-2 bg-red-500 text-white text-xs font-bold rounded-full px-1.5 py-0.5">
                {pendingCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <PageLoader />
      ) : reviews.length === 0 ? (
        <div className="card flex flex-col items-center justify-center py-16 text-center">
          <FiMessageSquare size={40} className="text-gray-300 dark:text-slate-600 mb-3" />
          <p className="text-gray-500 dark:text-slate-400 font-medium">
            {tab === 'pending' ? 'No reviews awaiting approval' : 'No approved reviews yet'}
          </p>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          {reviews.map((review) => (
            <div
              key={review._id}
              className="card flex flex-col sm:flex-row sm:items-start gap-4"
            >
              {/* Book cover */}
              <img
                src={review.book?.coverImage?.url || BOOK_PLACEHOLDER}
                alt={review.book?.title}
                className="w-12 h-16 rounded object-cover flex-shrink-0"
                onError={imgFallback}
              />

              {/* Body */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white text-sm truncate max-w-xs">
                      {review.book?.title}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">by {review.book?.author}</p>
                  </div>
                  <Stars rating={review.rating} />
                </div>

                {/* Reviewer */}
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-1.5">
                  <span className="font-medium text-gray-700 dark:text-slate-200">{review.user?.name}</span>
                  {review.user?.email && <span className="ml-1.5 text-gray-400">({review.user.email})</span>}
                  <span className="ml-2 text-gray-300 dark:text-slate-600">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </p>

                {/* Comment */}
                {review.comment && (
                  <p className="mt-2 text-sm text-gray-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                    "{review.comment}"
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="flex sm:flex-col gap-2 flex-shrink-0">
                {tab === 'pending' ? (
                  <>
                    <button
                      onClick={() => handleApprove(review._id, true)}
                      disabled={actionLoading === review._id}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-xs font-medium hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors disabled:opacity-50"
                    >
                      <FiCheck size={13} /> Approve
                    </button>
                    <button
                      onClick={() => handleApprove(review._id, false)}
                      disabled={actionLoading === review._id}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-500 dark:text-red-400 text-xs font-medium hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors disabled:opacity-50"
                    >
                      <FiX size={13} /> Reject
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => handleApprove(review._id, false)}
                    disabled={actionLoading === review._id}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 text-xs font-medium hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors disabled:opacity-50"
                  >
                    <FiX size={13} /> Revoke
                  </button>
                )}
                <button
                  onClick={() => setDeleteId(review._id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-50 dark:bg-slate-700/50 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 text-xs font-medium transition-colors"
                >
                  <FiTrash2 size={13} /> Delete
                </button>
              </div>
            </div>
          ))}
        </motion.div>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Review"
        message="Permanently delete this review? This cannot be undone."
        confirmText="Delete"
        variant="danger"
        loading={deleting}
      />
    </div>
  );
}
