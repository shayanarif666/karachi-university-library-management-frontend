import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiStar, FiBook, FiEdit2, FiTrash2, FiBookmark, FiClock, FiCheckCircle, FiLoader } from 'react-icons/fi';
import { BOOK_PLACEHOLDER, truncate, imgFallback, getErrorMessage } from '../../utils/helpers';
import { CategoryBadge } from './Badge';
import { useAuth } from '../../context/AuthContext';
import { issueService } from '../../services/issueService';
import { reservationService } from '../../services/reservationService';
import toast from 'react-hot-toast';

export default function BookCard({ book, onEdit, onDelete }) {
  const { user } = useAuth();
  const isAdmin   = user?.role === 'admin' || user?.role === 'superadmin';
  const isStudent = user?.role === 'student';
  const isAvailable = book.availableCopies > 0;

  // Track per-card borrow/reserve state without a full page reload
  // null  = default (show action button)
  // 'loading'   = request in flight
  // 'pending'   = request submitted, awaiting approval
  // 'reserved'  = reservation created
  const [borrowState, setBorrowState] = useState(null);

  const handleRequest = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { toast.error('Please login first'); return; }
    setBorrowState('loading');
    try {
      await issueService.request(book._id);
      setBorrowState('pending');
      toast.success('Borrow request submitted!');
    } catch (err) {
      setBorrowState(null);
      toast.error(getErrorMessage(err));
    }
  };

  const handleReserve = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { toast.error('Please login first'); return; }
    setBorrowState('loading');
    try {
      await reservationService.reserve(book._id);
      setBorrowState('reserved');
      toast.success('Book reserved!');
    } catch (err) {
      setBorrowState(null);
      toast.error(getErrorMessage(err));
    }
  };

  // ── Action button config ──────────────────────────────────────────────
  const renderActionBtn = () => {
    if (!isStudent) return null;

    if (borrowState === 'loading') {
      return (
        <button disabled className="w-full mt-3 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold bg-gray-100 dark:bg-slate-700 text-gray-400 cursor-not-allowed">
          <FiLoader size={12} className="animate-spin" /> Processing…
        </button>
      );
    }

    if (borrowState === 'pending') {
      return (
        <div className="w-full mt-3 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-700">
          <FiClock size={12} /> Pending Approval
        </div>
      );
    }

    if (borrowState === 'reserved') {
      return (
        <div className="w-full mt-3 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-700">
          <FiBookmark size={12} /> Reserved
        </div>
      );
    }

    if (isAvailable) {
      return (
        <button
          onClick={handleRequest}
          className="w-full mt-3 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold bg-primary-600 hover:bg-primary-700 text-white transition-colors shadow-sm shadow-primary-600/30"
        >
          <FiBook size={12} /> Request to Borrow
        </button>
      );
    }

    return (
      <button
        onClick={handleReserve}
        className="w-full mt-3 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors border border-gray-200 dark:border-slate-600"
      >
        <FiBookmark size={12} /> Reserve Book
      </button>
    );
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="card overflow-hidden group relative flex flex-col"
    >
      {/* Admin action overlay */}
      {isAdmin && (
        <div className="absolute top-2 left-2 z-10 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onEdit?.(book); }}
            className="w-7 h-7 bg-white dark:bg-slate-800 rounded-lg shadow flex items-center justify-center text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-colors"
            title="Edit book"
          >
            <FiEdit2 size={13} />
          </button>
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete?.(book); }}
            className="w-7 h-7 bg-white dark:bg-slate-800 rounded-lg shadow flex items-center justify-center text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            title="Delete book"
          >
            <FiTrash2 size={13} />
          </button>
        </div>
      )}

      <Link to={`/books/${book._id}`} className="block flex-1">
        {/* Cover */}
        <div className="relative h-56 overflow-hidden bg-gray-100 dark:bg-slate-700">
          <img
            src={book.coverImage?.url || book.coverImage || BOOK_PLACEHOLDER}
            alt={book.title}
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
            onError={imgFallback}
          />
          {/* Availability badge */}
          <span className={`absolute top-2 right-2 badge ${
            isAvailable ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
          }`}>
            {isAvailable ? `${book.availableCopies} Available` : 'Unavailable'}
          </span>
          {/* Category */}
          <div className="absolute bottom-2 left-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-black/55 text-white backdrop-blur-sm border border-white/10">
              <FiBook size={8} />
              {book.category}
            </span>
          </div>
        </div>

        {/* Info */}
        <div className="p-4 pb-2">
          <h3 className="font-semibold text-gray-900 dark:text-white text-sm leading-snug mb-1 line-clamp-2">
            {book.title}
          </h3>
          <p className="text-gray-500 dark:text-slate-400 text-xs mb-3">{truncate(book.author, 40)}</p>

          <div className="flex items-center justify-between">
            {book.ratingCount > 0 ? (
              <div className="flex items-center gap-1 text-amber-500">
                <FiStar size={12} className="fill-amber-500" />
                <span className="text-xs font-medium">{book.averageRating.toFixed(1)}</span>
                <span className="text-gray-400 text-xs">({book.ratingCount})</span>
              </div>
            ) : (
              <span className="text-gray-400 text-xs">No ratings yet</span>
            )}
            <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-slate-400">
              <FiBook size={11} />
              <span>{book.totalCopies} {book.totalCopies === 1 ? 'copy' : 'copies'}</span>
            </div>
          </div>
        </div>
      </Link>

      {/* Action button lives outside the Link so clicks don't navigate */}
      <div className="px-4 pb-4">
        {renderActionBtn()}
      </div>
    </motion.div>
  );
}
