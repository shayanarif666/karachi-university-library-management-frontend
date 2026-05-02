import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPlus, FiEdit2, FiTrash2, FiBook, FiEye, FiFilter } from 'react-icons/fi';
import { bookService } from '../../services/bookService';
import SearchBar from '../../components/common/SearchBar';
import Select from '../../components/common/Select';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import { PageLoader, Spinner } from '../../components/common/Loader';
import { useDebounce } from '../../hooks/useDebounce';
import { getErrorMessage, BOOK_PLACEHOLDER, imgFallback } from '../../utils/helpers';
import { CategoryBadge } from '../../components/common/Badge';
import toast from 'react-hot-toast';

const EMPTY_FORM = {
  title: '', author: '', ISBN: '', category: '', description: '',
  publisher: '', edition: '', year: '', language: 'English', pages: '', totalCopies: 1,
};

export default function ManageBooks() {
  const navigate = useNavigate();
  const location = useLocation();
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search);

  const [modalOpen, setModalOpen] = useState(false);
  const [editBook, setEditBook] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchBooks = useCallback(() => {
    setLoading(true);
    bookService.getAll({ search: debouncedSearch, category, page, limit: 15 })
      .then((res) => { setBooks(res.data.data); setPagination(res.data.pagination); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [debouncedSearch, category, page]);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);
  useEffect(() => { bookService.getCategories().then((r) => setCategories(r.data.data)).catch(() => {}); }, []);
  useEffect(() => { setPage(1); }, [debouncedSearch, category]);

  // Auto-open edit modal when navigated from AdminBookDetail
  useEffect(() => {
    if (location.state?.editBook) {
      openEdit(location.state.editBook);
      // Clear state so refreshing doesn't re-open the modal
      window.history.replaceState({}, '');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openAdd = () => { setEditBook(null); setForm(EMPTY_FORM); setCoverFile(null); setCoverPreview(''); setModalOpen(true); };
  const openEdit = (book) => {
    setEditBook(book);
    setForm({
      title: book.title, author: book.author, ISBN: book.ISBN, category: book.category,
      description: book.description || '', publisher: book.publisher || '',
      edition: book.edition || '', year: book.year || '', language: book.language || 'English',
      pages: book.pages || '', totalCopies: book.totalCopies,
    });
    setCoverFile(null);
    setCoverPreview(book.coverImage || '');
    setModalOpen(true);
  };

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    console.log(file);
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
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await bookService.delete(deleteId);
      toast.success('Book deleted');
      setDeleteId(null);
      fetchBooks();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const setF = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">Manage Books</h1>
          <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">{pagination?.total || 0} books in catalog</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><FiPlus size={16} /> Add Book</button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-5">
        <SearchBar value={search} onChange={setSearch} placeholder="Search books..." className="flex-1" />
        <Select
          value={category}
          onChange={(v) => setCategory(v)}
          options={[{ value: '', label: 'All Categories' }, ...categories.map((c) => ({ value: c, label: c }))]}
          placeholder="All Categories"
          prefix={FiFilter}
          className="w-48"
        />
      </div>

      {loading ? (
        <PageLoader />
      ) : books.length === 0 ? (
        <EmptyState icon={FiBook} title="No books found" action={<button onClick={openAdd} className="btn-primary text-sm">Add First Book</button>} />
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-slate-700/50 border-b border-gray-100 dark:border-slate-700">
                <tr className="text-left text-xs text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                  <th className="px-4 py-3 font-semibold">Book</th>
                  <th className="px-4 py-3 font-semibold">ISBN</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Copies</th>
                  <th className="px-4 py-3 font-semibold">Rating</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-slate-700/50">
                {books.map((book) => (
                  <tr key={book._id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={book?.coverImage || BOOK_PLACEHOLDER} alt={book.title} className="w-8 h-11 rounded object-cover" onError={imgFallback} />
                        <div className="min-w-0">
                          <p className="font-medium text-gray-900 dark:text-white truncate max-w-[200px]">{book.title}</p>
                          <p className="text-xs text-gray-400">{book.author}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{book.ISBN}</td>
                    <td className="px-4 py-3"><CategoryBadge category={book.category} /></td>
                    <td className="px-4 py-3">
                      <span className={`font-semibold ${book.availableCopies === 0 ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400'}`}>
                        {book.availableCopies}
                      </span>
                      <span className="text-gray-400 text-xs"> / {book.totalCopies}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-amber-500">{book.averageRating > 0 ? `★ ${book.averageRating.toFixed(1)}` : '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => navigate(`/admin/books/${book._id}`)} title="View details" className="p-2 rounded-lg text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"><FiEye size={14} /></button>
                        <button onClick={() => openEdit(book)} title="Edit book" className="p-2 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"><FiEdit2 size={14} /></button>
                        <button onClick={() => setDeleteId(book._id)} title="Delete book" className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"><FiTrash2 size={14} /></button>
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

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editBook ? 'Edit Book' : 'Add New Book'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Cover upload */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-22 rounded-lg overflow-hidden bg-gray-100 dark:bg-slate-700 flex-shrink-0 border border-gray-200 dark:border-slate-600">
              {coverPreview ? <img src={coverPreview} alt="Cover" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><FiBook className="text-gray-300" size={20} /></div>}
            </div>
            <div>
              <label className="btn-secondary text-sm cursor-pointer">
                Upload Cover
                <input type="file" accept="image/*" className="hidden" onChange={handleCoverChange} />
              </label>
              <p className="text-xs text-gray-400 mt-1">JPG, PNG, WebP · Max 5MB</p>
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
              <input type="text" className="input" list="categories" value={form.category} onChange={setF('category')} required />
              <datalist id="categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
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

          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? <><Spinner size="sm" />{editBook ? 'Saving...' : 'Adding...'}</> : editBook ? 'Save Changes' : 'Add Book'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Book"
        message="Are you sure you want to delete this book? This action cannot be undone."
        confirmText="Delete Book"
        variant="danger"
        loading={deleting}
      />
    </div>
  );
}
