import Modal from './Modal';
import { Spinner } from './Loader';

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', variant = 'danger', loading = false }) {
  const btnClass = variant === 'danger' ? 'btn-danger' : 'btn-primary';
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <p className="text-sm text-gray-600 dark:text-slate-400">{message}</p>
      <div className="flex gap-3 justify-end mt-5">
        <button onClick={onClose} className="btn-secondary" disabled={loading}>Cancel</button>
        <button onClick={onConfirm} className={btnClass} disabled={loading}>
          {loading ? <Spinner size="sm" /> : confirmText}
        </button>
      </div>
    </Modal>
  );
}
