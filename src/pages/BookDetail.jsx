import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiArrowLeft, FiStar, FiBook, FiBookmark, FiCheckCircle,
  FiAlertCircle, FiEdit2, FiTrash2, FiClock, FiLoader,
  FiGlobe, FiCalendar, FiFileText, FiHash, FiLayers,
} from 'react-icons/fi';
import { bookService } from '../services/bookService';
import { issueService } from '../services/issueService';
import { reservationService } from '../services/reservationService';
import { reviewService } from '../services/reviewService';
import { useAuth } from '../context/AuthContext';
import { PageLoader, Spinner } from '../components/common/Loader';
import Badge, { CategoryBadge, MetaBadge } from '../components/common/Badge';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { formatDate, BOOK_PLACEHOLDER, imgFallback, getErrorMessage } from '../utils/helpers';
import toast from 'react-hot-toast';

// ── Helpers ──────────────────────────────────────────────────────────────
function StarRating({ rating, onRate }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          onClick={() => onRate(s)}
          onMouseEnter={() => setHovered(s)}
          onMouseLeave={() => setHovered(0)}
          className="text-amber-400 transition-transform hover:scale-110"
        >
          <FiStar size={20} className={(hovered || rating) >= s ? 'fill-amber-400' : ''} />
        </button>
      ))}
    </div>
  );
}

// Returns config for the borrow button based on current issue/reservation status
function getBorrowConfig(issue, reservation, isAvailable) {
  if (issue) {
    if (issue.status === 'pending') {
      return {
        label: 'Pending Approval',
        icon: FiClock,
        cls: 'w-full py-2.5 flex items-center justify-center gap-2 rounded-xl font-semibold text-sm bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-700 cursor-not-allowed',
        disabled: true,
      };
    }
    if (issue.status === 'issued') {
      return {
        label: `Approved — Due ${formatDate(issue.dueDate)}`,
        icon: FiCheckCircle,
        cls: 'w-full py-2.5 flex items-center justify-center gap-2 rounded-xl font-semibold text-sm bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-700 cursor-not-allowed',
        disabled: true,
      };
    }
    if (issue.status === 'rejected') {
      // Allow re-request
      return null;
    }
  }

  if (reservation && reservation.status === 'active') {
    return {
      label: 'Reserved — In Queue',
      icon: FiBookmark,
      cls: 'w-full py-2.5 flex items-center justify-center gap-2 rounded-xl font-semibold text-sm bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-700 cursor-not-allowed',
      disabled: true,
    };
  }

  return null; // show default action button
}

const EMPTY_FORM = {
  title: '', author: '', ISBN: '', category: '', description: '',
  publisher: '', edition: '', year: '', language: 'English', pages: '', totalCopies: 1,
};

// ── Component ─────────────────────────────────────────────────────────────
export default function BookDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin' || user?.role === 'superadmin';
  const isStudent = user?.role === 'student';

  const [book,    setBook]    = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Student borrow/reserve state
  const [myIssue,       setMyIssue]       = useState(null);   // current issue for this book
  const [myReservation, setMyReservation] = useState(null);   // current reservation
  const [actionLoading, setActionLoading] = useState(false);

  // Review state
  const [myRating,        setMyRating]        = useState(0);
  const [myComment,       setMyComment]        = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  // Admin modal state
  const [editOpen,     setEditOpen]     = useState(false);
  const [deleteOpen,   setDeleteOpen]   = useState(false);
  const [form,         setForm]         = useState(EMPTY_FORM);
  const [coverFile,    setCoverFile]    = useState(null);
  const [coverPreview, setCoverPreview] = useState('');
  const [saving,       setSaving]       = useState(false);
  const [deleting,     setDeleting]     = useState(false);

  // ── Fetch book + reviews + student's issue/reservation for this book ──
  useEffect(() => {
    const fetchAll = async () => {
      try {
        const promises = [
          bookService.getOne(id),
          reviewService.getByBook(id),
        ];

        if (isStudent) {
          // Fetch the student's active/pending issues and reservations for this book
          promises.push(issueService.getAll({ book: id, limit: 5 }));
          promises.push(reservationService.getAll({ limit: 50 })); // filter below
        }

        const [bookRes, reviewRes, issueRes, resRes] = await Promise.all(promises);

        setBook(bookRes.data.data);
        setReviews(reviewRes.data.data);

        if (issueRes) {
          // Find the latest non-returned issue for this book
          const active = issueRes.data.data.find(
            (iss) => ['pending', 'issued'].includes(iss.status)
          );
          setMyIssue(active || null);
        }

        if (resRes) {
          const activeRes = resRes.data.data.find(
            (r) => r.book?._id === id && r.status === 'active'
          );
          setMyReservation(activeRes || null);
        }
      } catch {
        toast.error('Book not found');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [id, isStudent]);

  // ── Admin handlers ────────────────────────────────────────────────────
  const openEdit = () => {
    setForm({
      title: book.title, author: book.author, ISBN: book.ISBN,
      category: book.category, description: book.description || '',
      publisher: book.publisher || '', edition: book.edition || '',
      year: book.year || '', language: book.language || 'English',
      pages: book.pages || '', totalCopies: book.totalCopies,
    });
    setCoverFile(null);
    setCoverPreview(book.coverImage?.url || '');
    setEditOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v !== '') fd.append(k, v); });
      if (coverFile) fd.append('coverImage', coverFile);
      const res = await bookService.update(id, fd);
      setBook(res.data.data);
      setEditOpen(false);
      toast.success('Book updated successfully');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await bookService.delete(id);
      toast.success('Book deleted');
      navigate('/books');
    } catch (err) {
      toast.error(getErrorMessage(err));
      setDeleting(false);
    }
  };

  const setF = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  // ── Student: request to borrow ─────────────────────────────────────────
  const handleRequest = async () => {
    if (!user) return toast.error('Please login to borrow books');
    setActionLoading(true);
    try {
      const res = await issueService.request(id);
      setMyIssue(res.data.data);
      toast.success('Borrow request submitted! Awaiting admin approval.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  // ── Student: reserve ──────────────────────────────────────────────────
  const handleReserve = async () => {
    if (!user) return toast.error('Please login to reserve books');
    setActionLoading(true);
    try {
      const res = await reservationService.reserve(id);
      setMyReservation(res.data.data);
      toast.success('Book reserved! You will be notified when available.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  // ── Review ────────────────────────────────────────────────────────────
  const handleReview = async (e) => {
    e.preventDefault();
    if (!myRating) return toast.error('Please select a rating');
    setReviewSubmitting(true);
    try {
      await reviewService.add({ bookId: id, rating: myRating, comment: myComment });
      setMyRating(0);
      setMyComment('');
      toast.success('Review submitted! It will appear after admin approval.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setReviewSubmitting(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────
  if (loading) return <PageLoader />;
  if (!book)   return null;

  const isAvailable   = book.availableCopies > 0;
  const borrowCfg     = isStudent ? getBorrowConfig(myIssue, myReservation, isAvailable) : null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">

      {/* Top bar */}
      <div className="flex items-center justify-between mb-6">
        <Link
          to="/books"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
        >
          <FiArrowLeft size={14} /> Back to Books
        </Link>

        {/* Admin controls */}
        {isAdmin && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400 dark:text-slate-500 hidden sm:block">Admin:</span>
            <button
              onClick={openEdit}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/40 transition-colors"
            >
              <FiEdit2 size={14} /> Edit Book
            </button>
            <button
              onClick={() => setDeleteOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
            >
              <FiTrash2 size={14} /> Delete
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* ── Left: Cover + action ── */}
        <div className="lg:col-span-1">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="aspect-[2/3] rounded-2xl overflow-hidden shadow-xl mb-5">
              <img
                src={book.coverImage?.url || book.coverImage || BOOK_PLACEHOLDER}
                alt={book.title}
                className="w-full h-full object-cover"
                onError={imgFallback}
              />
            </div>

            {/* Availability strip */}
            <div className={`flex items-center gap-2 p-3 rounded-xl mb-3 ${
              isAvailable ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'bg-red-50 dark:bg-red-900/20'
            }`}>
              {isAvailable
                ? <FiCheckCircle className="text-emerald-600" size={16} />
                : <FiAlertCircle className="text-red-500" size={16} />
              }
              <span className={`text-sm font-medium ${isAvailable ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                {isAvailable ? `${book.availableCopies} of ${book.totalCopies} copies available` : 'Currently unavailable'}
              </span>
            </div>

            {/* ── Action button (students only) ── */}
            {isStudent && (
              <div className="space-y-2">
                {borrowCfg ? (
                  /* Status pill — non-interactive */
                  <div className={borrowCfg.cls}>
                    <borrowCfg.icon size={15} />
                    {borrowCfg.label}
                  </div>
                ) : isAvailable ? (
                  /* Available → Request to Borrow */
                  <button
                    onClick={handleRequest}
                    disabled={actionLoading}
                    className="btn-primary w-full py-2.5"
                  >
                    {actionLoading
                      ? <><Spinner size="sm" /> Submitting…</>
                      : <><FiBook size={15} /> Request to Borrow</>
                    }
                  </button>
                ) : (
                  /* Unavailable → Reserve */
                  <button
                    onClick={handleReserve}
                    disabled={actionLoading}
                    className="btn-secondary w-full py-2.5"
                  >
                    {actionLoading
                      ? <><Spinner size="sm" /> Reserving…</>
                      : <><FiBookmark size={15} /> Reserve Book</>
                    }
                  </button>
                )}

                {/* Guest CTA */}
              </div>
            )}

            {!user && (
              <Link to="/login" className="btn-primary w-full py-2.5 flex items-center justify-center gap-2 mt-1">
                <FiBook size={15} /> Login to Borrow
              </Link>
            )}
          </motion.div>
        </div>

        {/* ── Right: Details + Reviews ── */}
        <div className="lg:col-span-2 space-y-6">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            {/* Category + Language chips */}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <CategoryBadge category={book.category} />
              {book.language && <MetaBadge icon={FiGlobe} label={book.language} />}
              {book.year     && <MetaBadge icon={FiCalendar} label={book.year} />}
              {book.pages    && <MetaBadge icon={FiFileText} label={`${book.pages} pages`} />}
            </div>

            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 leading-tight">{book.title}</h1>
            <p className="text-lg text-gray-500 dark:text-slate-400 mb-4">by <span className="font-medium text-gray-700 dark:text-slate-300">{book.author}</span></p>

            {/* Rating */}
            {book.ratingCount > 0 && (
              <div className="flex items-center gap-2 mb-5">
                <div className="flex items-center gap-0.5">
                  {[1,2,3,4,5].map((s) => (
                    <FiStar key={s} size={15} className={`${s <= Math.round(book.averageRating) ? 'text-amber-400 fill-amber-400' : 'text-gray-300 dark:text-slate-600'}`} />
                  ))}
                </div>
                <span className="font-bold text-gray-900 dark:text-white">{book.averageRating.toFixed(1)}</span>
                <span className="text-gray-400 text-sm">({book.ratingCount} {book.ratingCount === 1 ? 'review' : 'reviews'})</span>
              </div>
            )}

            {/* Meta grid — ISBN, publisher, edition */}
            <div className="grid grid-cols-2 gap-2.5 mb-6">
              {[
                { label: 'ISBN',      value: book.ISBN,      icon: FiHash    },
                { label: 'Publisher', value: book.publisher, icon: FiLayers  },
                { label: 'Edition',   value: book.edition,   icon: FiBook    },
              ].filter(({ value: v }) => v).map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className="flex items-start gap-2.5 bg-gray-50 dark:bg-[rgba(42,6,6,0.60)] rounded-xl p-3 border border-gray-100 dark:border-[rgba(210,50,50,0.10)]"
                >
                  <div className="w-7 h-7 rounded-lg bg-gray-100 dark:bg-[rgba(56,8,8,0.60)] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Icon size={13} className="text-gray-400 dark:text-[rgba(255,150,150,0.50)]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] text-gray-400 dark:text-[rgba(255,150,150,0.45)] font-semibold uppercase tracking-widest mb-0.5">{label}</p>
                    <p className="text-sm text-gray-900 dark:text-[rgba(255,215,215,0.90)] font-medium truncate">{value}</p>
                  </div>
                </div>
              ))}
            </div>

            {book.description && (
              <div className="card p-5">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Description</h3>
                <p className="text-gray-600 dark:text-slate-400 text-sm leading-relaxed">{book.description}</p>
              </div>
            )}
          </motion.div>

          {/* ── Reviews ── */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            <h2 className="section-title mb-4">Reviews</h2>

            {/* Add review (students only) */}
            {isStudent && (
              <form onSubmit={handleReview} className="card p-4 mb-4 space-y-3">
                <p className="text-sm font-medium text-gray-700 dark:text-slate-300">Write a Review</p>
                <StarRating rating={myRating} onRate={setMyRating} />
                <textarea
                  value={myComment}
                  onChange={(e) => setMyComment(e.target.value)}
                  className="input resize-none"
                  rows={3}
                  placeholder="Share your thoughts about this book… (optional)"
                />
                <button type="submit" className="btn-primary text-sm" disabled={reviewSubmitting}>
                  {reviewSubmitting ? 'Submitting…' : 'Submit Review'}
                </button>
                <p className="text-xs text-gray-400">
                  * Only students who have returned this book can submit a review. Reviews appear after admin approval.
                </p>
              </form>
            )}

            {reviews.length === 0 ? (
              <p className="text-gray-400 dark:text-slate-500 text-sm">No approved reviews yet.</p>
            ) : (
              <div className="space-y-3">
                {reviews.map((review) => (
                  <div key={review._id} className="card p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-600 to-primary-900 flex items-center justify-center text-white text-xs font-bold">
                          {review.user?.name?.[0]?.toUpperCase()}
                        </div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{review.user?.name}</p>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[1,2,3,4,5].map((s) => (
                          <FiStar key={s} size={12} className={s <= review.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200'} />
                        ))}
                      </div>
                    </div>
                    {review.comment && <p className="text-sm text-gray-600 dark:text-slate-400">{review.comment}</p>}
                    <p className="text-xs text-gray-400 mt-2">{formatDate(review.createdAt)}</p>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* ── Edit Book Modal (admin) ── */}
      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title="Edit Book" size="lg">
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-24 rounded-lg overflow-hidden bg-gray-100 dark:bg-slate-700 flex-shrink-0 border border-gray-200 dark:border-slate-600">
              {coverPreview
                ? <img src={coverPreview} alt="Cover" className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center"><FiBook className="text-gray-300" size={20} /></div>
              }
            </div>
            <div>
              <label className="btn-secondary text-sm cursor-pointer">
                Change Cover
                <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                  const f = e.target.files[0];
                  if (f) { setCoverFile(f); setCoverPreview(URL.createObjectURL(f)); }
                }} />
              </label>
              <p className="text-xs text-gray-400 mt-1">JPG, PNG, WebP · Max 5 MB</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label">Title *</label>
              <input type="text" className="input" value={form.title} onChange={setF('title')} required />
            </div>
            <div>
              <label className="label">Author *</label>
              <input type="text" className="input" value={form.author} onChange={setF('author')} required />
            </div>
            <div>
              <label className="label">ISBN *</label>
              <input type="text" className="input" value={form.ISBN} onChange={setF('ISBN')} required />
            </div>
            <div>
              <label className="label">Category *</label>
              <input type="text" className="input" value={form.category} onChange={setF('category')} required />
            </div>
            <div>
              <label className="label">Publisher</label>
              <input type="text" className="input" value={form.publisher} onChange={setF('publisher')} />
            </div>
            <div>
              <label className="label">Edition</label>
              <input type="text" className="input" value={form.edition} onChange={setF('edition')} />
            </div>
            <div>
              <label className="label">Year</label>
              <input type="number" className="input" value={form.year} onChange={setF('year')} min="1000" max={new Date().getFullYear()} />
            </div>
            <div>
              <label className="label">Pages</label>
              <input type="number" className="input" value={form.pages} onChange={setF('pages')} min="1" />
            </div>
            <div>
              <label className="label">Language</label>
              <input type="text" className="input" value={form.language} onChange={setF('language')} />
            </div>
            <div>
              <label className="label">Total Copies *</label>
              <input type="number" className="input" value={form.totalCopies} onChange={setF('totalCopies')} min="1" required />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Description</label>
              <textarea className="input resize-none" rows={3} value={form.description} onChange={setF('description')} />
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-2 border-t border-gray-100 dark:border-slate-700">
            <button type="button" onClick={() => setEditOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? <><Spinner size="sm" />Saving…</> : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Delete Confirm (admin) ── */}
      <ConfirmDialog
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete Book"
        message={`Are you sure you want to delete "${book?.title}"? This cannot be undone.`}
        confirmText="Delete Book"
        variant="danger"
        loading={deleting}
      />
    </div>
  );
}
