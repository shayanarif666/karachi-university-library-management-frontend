import { useState, useRef, useEffect, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronDown, FiCheck } from 'react-icons/fi';

/**
 * Select — a fully custom, beautiful dropdown that replaces native <select>.
 *
 * Props
 * ─────
 * value       string                      – currently selected value
 * onChange    (value: string) => void     – called when user picks an option
 * options     Array<{ value, label, icon? }>
 * placeholder string                      – shown when value is empty
 * label       string                      – optional floating label above trigger
 * prefix      React icon component        – optional icon inside the trigger
 * className   string                      – wrapper class overrides (for width)
 * size        'sm' | 'md'                 – trigger height (default md)
 */
export default function Select({
  value,
  onChange,
  options = [],
  placeholder = 'Select…',
  label,
  prefix: Prefix,
  className = '',
  size = 'md',
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const listRef = useRef(null);
  const id = useId();

  /* close on outside click */
  useEffect(() => {
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  /* scroll selected item into view when opened */
  useEffect(() => {
    if (!open || !listRef.current) return;
    const active = listRef.current.querySelector('[data-selected="true"]');
    active?.scrollIntoView({ block: 'nearest' });
  }, [open]);

  /* keyboard navigation */
  const handleKey = (e) => {
    if (!open) {
      if (['Enter', ' ', 'ArrowDown'].includes(e.key)) { e.preventDefault(); setOpen(true); }
      return;
    }
    const items = [...(listRef.current?.querySelectorAll('[role="option"]') || [])];
    const cur   = items.findIndex((el) => el === document.activeElement);
    if (e.key === 'ArrowDown')  { e.preventDefault(); items[Math.min(cur + 1, items.length - 1)]?.focus(); }
    if (e.key === 'ArrowUp')    { e.preventDefault(); items[Math.max(cur - 1, 0)]?.focus(); }
    if (e.key === 'Escape')     { setOpen(false); wrapRef.current?.querySelector('[role="combobox"]')?.focus(); }
    if (e.key === 'Enter') {
      e.preventDefault();
      const focused = items[cur];
      if (focused) { onChange(focused.dataset.value); setOpen(false); }
    }
  };

  const selected = options.find((o) => String(o.value) === String(value));
  const py = size === 'sm' ? 'py-1.5' : 'py-2.5';

  return (
    <div ref={wrapRef} className={`relative ${className}`} onKeyDown={handleKey}>
      {label && (
        <label htmlFor={id} className="label">
          {label}
        </label>
      )}

      {/* ── Trigger ── */}
      <button
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((o) => !o)}
        className={[
          'w-full flex items-center gap-2 px-3.5 text-sm text-left',
          'bg-white dark:bg-[#2a0606]',
          'border rounded-xl transition-all duration-200 outline-none',
          py,
          open
            ? 'border-primary-400 dark:border-primary-600 ring-2 ring-primary-500/20 shadow-sm'
            : 'border-gray-200 dark:border-[rgba(210,50,50,0.20)] hover:border-gray-300 dark:hover:border-[rgba(210,50,50,0.38)] shadow-sm',
        ].join(' ')}
      >
        {/* Optional prefix icon */}
        {Prefix && (
          <Prefix
            size={14}
            className={`flex-shrink-0 transition-colors ${open ? 'text-primary-500' : 'text-gray-400 dark:text-[rgba(255,150,150,0.45)]'}`}
          />
        )}

        {/* Label text */}
        <span
          className={`flex-1 truncate ${
            selected
              ? 'text-gray-900 dark:text-[rgba(255,215,215,0.90)] font-medium'
              : 'text-gray-400 dark:text-[rgba(255,150,150,0.40)]'
          }`}
        >
          {selected ? selected.label : placeholder}
        </span>

        {/* Chevron */}
        <FiChevronDown
          size={15}
          className={`flex-shrink-0 transition-all duration-200 ${
            open
              ? 'rotate-180 text-primary-500 dark:text-primary-400'
              : 'text-gray-400 dark:text-[rgba(255,150,150,0.45)]'
          }`}
        />
      </button>

      {/* ── Dropdown ── */}
      <AnimatePresence>
        {open && (
          <motion.ul
            ref={listRef}
            role="listbox"
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className={[
              'absolute z-50 w-full mt-1.5 py-1.5',
              'bg-white dark:bg-[#2a0606]',
              'border border-gray-200 dark:border-[rgba(210,50,50,0.20)]',
              'rounded-xl shadow-xl dark:shadow-[0_12px_32px_rgba(0,0,0,0.55)]',
              'max-h-60 overflow-y-auto',
              /* maroon-tinted scrollbar in dark mode */
              '[&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full',
              '[&::-webkit-scrollbar-thumb]:bg-gray-200 dark:[&::-webkit-scrollbar-thumb]:bg-[rgba(180,30,30,0.35)]',
            ].join(' ')}
          >
            {options.map((opt) => {
              const isSelected = String(opt.value) === String(value);
              return (
                <li key={opt.value} role="none">
                  <button
                    type="button"
                    role="option"
                    data-value={opt.value}
                    data-selected={isSelected}
                    aria-selected={isSelected}
                    onClick={() => { onChange(opt.value); setOpen(false); }}
                    className={[
                      'w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-left',
                      'transition-colors duration-100 outline-none focus:outline-none',
                      isSelected
                        ? 'bg-primary-50 dark:bg-primary-900/25 text-primary-700 dark:text-primary-300 font-semibold'
                        : 'text-gray-700 dark:text-[rgba(255,210,210,0.80)] hover:bg-gray-50 dark:hover:bg-[rgba(56,8,8,0.50)] focus:bg-gray-50 dark:focus:bg-[rgba(56,8,8,0.50)]',
                    ].join(' ')}
                  >
                    {/* Option icon */}
                    {opt.icon && (
                      <opt.icon
                        size={13}
                        className={`flex-shrink-0 ${isSelected ? 'text-primary-500' : 'text-gray-400 dark:text-[rgba(255,150,150,0.40)]'}`}
                      />
                    )}

                    <span className="flex-1 truncate">{opt.label}</span>

                    {/* Checkmark */}
                    {isSelected && (
                      <FiCheck size={13} className="flex-shrink-0 text-primary-600 dark:text-primary-400" />
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
