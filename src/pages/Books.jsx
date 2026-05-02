import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiBook, FiPlus } from 'react-icons/fi';
import { bookService } from '../services/bookService';
import BookCard from '../components/common/BookCard';
import { SkeletonCard, Spinner } from '../components/common/Loader';
import SearchBar from '../components/common/SearchBar';
import Select from '../components/common/Select';
import Pagination from '../components/common/Pagination';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { useDebounce } from '../hooks/useDebounce';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, BOOK_PLACEHOLDER } from '../utils/helpers';
import { FiFilter, FiBarChart2, FiCheckCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const SORT_OPTIONS = [
  { value: '-createdAt',     label: 'Recently Added' },
  { value: 'title',          label: 'Title A-Z' },
  { value: '-title',         label: 'Title Z-A' },
  { value: '-averageRating', label: 'Top Rated' },
];

const EMPTY_FORM = {
  title: '', author: '', ISBN: '', category: '', description: '',
  publisher: '', edition: '', year: '', language: 'English', pages: '', totalCopies: 1,
};

export default function Books() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin' || user?.role === 'superadmin';

  const [searchParams, setSearchParams] = useSearchParams();
  const [books, setBooks]         = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading]     = useState(true);

  const [search,    setSearch]    = useState(searchParams.get('search') || '');
  const [category,  setCategory]  = useState('');
  const [available, setAvailable] = useState('');
  const [sort,      setSort]      = useState('-createdAt');
  const [page,      setPage]      = useState(1);

  const debouncedSearch = useDebounce(search, 400);

  // ── Admin modal state ──────────────────────────────────────────
  const [modalOpen,    setModalOpen]    = useState(false);
  const [editBook,     setEditBook]     = useState(null);   // null = add mode
  const [form,         setForm]         = useState(EMPTY_FORM);
  const [coverFile,    setCoverFile]    = useState(null);
  const [coverPreview, setCoverPreview] = useState('');
  const [saving,       setSaving]       = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting,     setDeleting]     = useState(false);

  // ── Data fetching ──────────────────────────────────────────────
  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await bookService.getAll({ search: debouncedSearch, category, available, sort, page, limit: 12 });
      setBooks(res.data.data);
      setPagination(res.data.pagination);
    } catch {}
    finally { setLoading(false); }
  }, [debouncedSearch, category, available, sort, page]);

  useEffect(() => { bookService.getCategories().then((r) => setCategories(r.data.data)).catch(() => {}); }, []);
  useEffect(() => { fetchBooks(); }, [fetchBooks]);
  useEffect(() => { setPage(1); }, [debouncedSearch, category, available, sort]);

  const handleSearch = (val) => {
    setSearch(val);
    if (val) setSearchParams({ search: val });
    else setSearchParams({});
  };

  // ── Admin handlers ─────────────────────────────────────────────
  const openAdd = () => {
    setEditBook(null);
    setForm(EMPTY_FORM);
    setCoverFile(null);
    setCoverPreview('');
    setModalOpen(true);
  };

  const openEdit = (book) => {
    setEditBook(book);
    setForm({
      title: book.title, author: book.author, ISBN: book.ISBN,
      category: book.category, description: book.description || '',
      publisher: book.publisher || '', edition: book.edition || '',
      year: book.year || '', language: book.language || 'English',
      pages: book.pages || '', totalCopies: book.totalCopies,
    });
    setCoverFile(null);
    setCoverPreview(book.coverImage?.url || '');
    setModalOpen(true);
  };

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v !== '') fd.append(k, v); });
      if (coverFile) fd.append('coverImage', coverFile);

      if (editBook) {
        await bookService.update(editBook._id, fd);
        toast.success('Book updated successfully');
      } else {
        await bookService.add(fd);
        toast.success('Book added successfully');
      }
      setModalOpen(false);
      fetchBooks();
      bookService.getCategories().then((r) => setCategories(r.data.data)).catch(() => {});
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await bookService.delete(deleteTarget._id);
      toast.success(`"${deleteTarget.title}" deleted`);
      setDeleteTarget(null);
      fetchBooks();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const setF = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  // ── Render ─────────────────────────────────────────────────────
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="page-title">Browse Books</h1>
          <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">
            {pagination ? `${pagination.total} books in our collection` : 'Exploring the library...'}
          </p>
        </div>

        {/* Add Book — visible only to admin / superadmin */}
        {isAdmin && (
          <button onClick={openAdd} className="btn-primary">
            <FiPlus size={16} /> Add Book
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <SearchBar value={search} onChange={handleSearch} placeholder="Search by title, author, ISBN..." className="flex-1" />
          <Select
            value={category}
            onChange={(v) => setCategory(v)}
            options={[{ value: '', label: 'All Categories' }, ...categories.map((c) => ({ value: c, label: c }))]}
            placeholder="All Categories"
            prefix={FiFilter}
            className="w-full sm:w-48"
          />
          <Select
            value={available}
            onChange={(v) => setAvailable(v)}
            options={[
              { value: '',      label: 'Any Status'   },
              { value: 'true',  label: 'Available'    },
              { value: 'false', label: 'Unavailable'  },
            ]}
            placeholder="Any Status"
            prefix={FiCheckCircle}
            className="w-full sm:w-40"
          />
          <Select
            value={sort}
            onChange={(v) => setSort(v)}
            options={SORT_OPTIONS}
            placeholder="Sort by…"
            prefix={FiBarChart2}
            className="w-full sm:w-48"
          />
        </div>
      </div>

      {/* Book Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
          {Array(12).fill(0).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : books.length === 0 ? (
        <EmptyState
          icon={FiBook}
          title="No books found"
          message="Try adjusting your search or filter criteria."
          action={isAdmin && <button onClick={openAdd} className="btn-primary text-sm"><FiPlus size={14} /> Add First Book</button>}
        />
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
          {books.map((book) => (
            <BookCard
              key={book._id}
              book={book}
              onEdit={isAdmin ? openEdit : undefined}
              onDelete={isAdmin ? (b) => setDeleteTarget(b) : undefined}
            />
          ))}
        </motion.div>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />

      {/* ── Add / Edit Book Modal ── */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editBook ? 'Edit Book' : 'Add New Book'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Cover upload */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-24 rounded-lg overflow-hidden bg-gray-100 dark:bg-slate-700 flex-shrink-0 border border-gray-200 dark:border-slate-600">
              {coverPreview
                ? <img src={coverPreview} alt="Cover" className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center"><FiBook className="text-gray-300" size={20} /></div>
              }
            </div>
            <div>
              <label className="btn-secondary text-sm cursor-pointer">
                {coverPreview ? 'Change Cover' : 'Upload Cover'}
                <input type="file" accept="image/*" className="hidden" onChange={handleCoverChange} />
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
              <input type="text" className="input" list="cats" value={form.category} onChange={setF('category')} required />
              <datalist id="cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>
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
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? <><Spinner size="sm" />{editBook ? 'Saving...' : 'Adding...'}</> : editBook ? 'Save Changes' : 'Add Book'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Delete Confirm ── */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Book"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmText="Delete Book"
        variant="danger"
        loading={deleting}
      />
    </div>
  );
}
