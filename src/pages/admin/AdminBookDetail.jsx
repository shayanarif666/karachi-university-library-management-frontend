import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiArrowLeft, FiEdit2, FiStar, FiBook,
  FiCheckCircle, FiAlertCircle, FiTrash2,
  FiGlobe, FiCalendar, FiFileText, FiHash, FiLayers,
} from 'react-icons/fi';
import { bookService } from '../../services/bookService';
import { adminService } from '../../services/adminService';
import { PageLoader } from '../../components/common/Loader';
import { BOOK_PLACEHOLDER, imgFallback, formatDate, getErrorMessage } from '../../utils/helpers';
import { CategoryBadge, MetaBadge } from '../../components/common/Badge';
import toast from 'react-hot-toast';

const Stars = ({ rating }) => (
  <span className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((s) => (
      <FiStar key={s} size={13}
        className={s <= rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200 dark:text-slate-700'} />
    ))}
  </span>
);

export default function AdminBookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [book, setBook]       = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [approvingId, setApprovingId] = useState(null);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [bookRes, reviewRes] = await Promise.all([
          bookService.getOne(id),
          adminService.getReviews({ book: id, status: 'all', limit: 20 }),
        ]);
        setBook(bookRes.data.data);
        setReviews(reviewRes.data.data);
      } catch {
        toast.error('Failed to load book details');
        navigate('/admin/books');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [id, navigate]);

  const handleApproveReview = async (reviewId, approve) => {
    setApprovingId(reviewId);
    try {
      await adminService.approveReview(reviewId, approve);
      setReviews((prev) =>
        prev.map((r) => r._id === reviewId ? { ...r, isApproved: approve } : r)
      );
      toast.success(approve ? 'Review approved' : 'Review revoked');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setApprovingId(null);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await adminService.deleteReview(reviewId);
      setReviews((prev) => prev.filter((r) => r._id !== reviewId));
      toast.success('Review deleted');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader />;
  if (!book)   return null;

  return (
    <div className="animate-fade-in space-y-6">
      {/* Back */}
      <button
        onClick={() => navigate('/admin/books')}
        className="flex items-center gap-2 text-sm text-gray-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
      >
        <FiArrowLeft size={15} /> Back to Books
      </button>

      {/* ── Book hero card ─────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="card flex flex-col sm:flex-row gap-6 p-8"
      >
        {/* Cover */}
        <img
          src={book.coverImage || BOOK_PLACEHOLDER}
          alt={book.title}
          className="w-32 h-44 rounded-lg object-cover flex-shrink-0 shadow-md"
          onError={imgFallback}
        />

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              {/* Category + meta chips */}
              <div className="flex flex-wrap items-center gap-1.5 mb-2">
                <CategoryBadge category={book.category} />
                {book.language && <MetaBadge icon={FiGlobe}     label={book.language} />}
                {book.year     && <MetaBadge icon={FiCalendar}  label={book.year}     />}
                {book.pages    && <MetaBadge icon={FiFileText}  label={`${book.pages} pp`} />}
              </div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white leading-tight">{book.title}</h1>
              <p className="text-gray-500 dark:text-slate-400 text-sm mt-0.5">
                by <span className="font-medium text-gray-700 dark:text-slate-300">{book.author}</span>
              </p>
            </div>
            <button
              onClick={() => navigate('/admin/books', { state: { editBook: book } })}
              className="btn-secondary text-sm flex items-center gap-1.5"
            >
              <FiEdit2 size={13} /> Edit Book
            </button>
          </div>

          {/* Meta grid */}
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {[
              { label: 'ISBN',      value: book.ISBN,             icon: FiHash    },
              { label: 'Publisher', value: book.publisher || '—', icon: FiLayers  },
              { label: 'Edition',   value: book.edition   || '—', icon: FiBook    },
            ].map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="flex items-start gap-2 bg-gray-50 dark:bg-[rgba(42,6,6,0.55)] rounded-xl p-2.5 border border-gray-100 dark:border-[rgba(210,50,50,0.09)]"
              >
                <div className="w-6 h-6 rounded-lg bg-gray-100 dark:bg-[rgba(56,8,8,0.55)] flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Icon size={11} className="text-gray-400 dark:text-[rgba(255,150,150,0.45)]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-gray-400 dark:text-[rgba(255,150,150,0.45)] font-semibold uppercase tracking-widest">{label}</p>
                  <p className="text-xs font-semibold text-gray-800 dark:text-slate-200 mt-0.5 truncate">{value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Copy stats */}
          <div className="mt-4 flex flex-wrap gap-3">
            <div className="flex items-center gap-1.5 text-sm">
              <FiBook size={14} className="text-primary-500" />
              <span className="text-gray-500 dark:text-slate-400">Total:</span>
              <span className="font-semibold text-gray-900 dark:text-white">{book.totalCopies}</span>
            </div>
            <div className="flex items-center gap-1.5 text-sm">
              <FiCheckCircle size={14} className="text-emerald-500" />
              <span className="text-gray-500 dark:text-slate-400">Available:</span>
              <span className={`font-semibold ${book.availableCopies === 0 ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400'}`}>
                {book.availableCopies}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-sm">
              <FiStar size={14} className="text-amber-400" />
              <span className="text-gray-500 dark:text-slate-400">Rating:</span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {book.averageRating > 0 ? `${book.averageRating.toFixed(1)} (${book.ratingCount})` : 'No ratings'}
              </span>
            </div>
          </div>

          {/* Description */}
          {book.description && (
            <p className="mt-4 text-sm text-gray-600 dark:text-slate-400 leading-relaxed line-clamp-3">
              {book.description}
            </p>
          )}
        </div>
      </motion.div>

      {/* ── Reviews ──────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card p-8"
      >
        <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <FiStar size={16} className="text-amber-400" />
          Reviews
          <span className="text-xs font-normal text-gray-400 ml-1">({reviews.length})</span>
        </h2>

        {reviews.length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-slate-500 py-4 text-center">No reviews yet</p>
        ) : (
          <div className="space-y-3">
            {reviews.map((review) => (
              <div
                key={review._id}
                className={`flex items-start gap-3 p-3 rounded-xl border transition-colors ${
                  review.isApproved
                    ? 'border-emerald-100 dark:border-emerald-800/30 bg-emerald-50/50 dark:bg-emerald-900/10'
                    : 'border-amber-100 dark:border-amber-800/30 bg-amber-50/50 dark:bg-amber-900/10'
                }`}
              >
                {/* Avatar */}
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-600 to-primary-900 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {review.user?.name?.[0]?.toUpperCase() || '?'}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">{review.user?.name}</span>
                      <Stars rating={review.rating} />
                      <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${
                        review.isApproved
                          ? 'bg-emerald-100 dark:bg-emerald-800/40 text-emerald-700 dark:text-emerald-400'
                          : 'bg-amber-100 dark:bg-amber-800/40 text-amber-700 dark:text-amber-400'
                      }`}>
                        {review.isApproved ? 'Approved' : 'Pending'}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400">
                      {formatDate(review.createdAt)}
                    </span>
                  </div>
                  {review.comment && (
                    <p className="mt-1 text-sm text-gray-600 dark:text-slate-300 leading-relaxed">
                      {review.comment}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  {review.isApproved ? (
                    <button
                      onClick={() => handleApproveReview(review._id, false)}
                      disabled={approvingId === review._id}
                      title="Revoke approval"
                      className="p-1.5 rounded-lg text-amber-500 hover:bg-amber-100 dark:hover:bg-amber-900/30 transition-colors disabled:opacity-50"
                    >
                      <FiAlertCircle size={14} />
                    </button>
                  ) : (
                    <button
                      onClick={() => handleApproveReview(review._id, true)}
                      disabled={approvingId === review._id}
                      title="Approve review"
                      className="p-1.5 rounded-lg text-emerald-500 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-colors disabled:opacity-50"
                    >
                      <FiCheckCircle size={14} />
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteReview(review._id)}
                    title="Delete review"
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    <FiTrash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
