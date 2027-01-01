import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';

export interface SelectGroup {
  label: string;
  options: readonly string[];
}

interface SearchableSelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options?: readonly string[];
  groups?: readonly SelectGroup[];
  placeholder: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
}

export function SearchableSelect({
  id,
  value,
  onChange,
  options,
  groups,
  placeholder,
  searchPlaceholder = 'Type to search...',
  disabled = false,
  ariaLabel,
}: SearchableSelectProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (disabled && open) {
      setOpen(false);
      setQuery('');
    }
  }, [disabled, open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => searchInputRef.current?.focus(), 20);
      return () => clearTimeout(t);
    }
    setQuery('');
  }, [open]);

  const normalizedGroups = useMemo<SelectGroup[]>(() => {
    const q = query.trim().toLowerCase();
    if (groups && groups.length > 0) {
      return groups
        .map((g) => ({
          label: g.label,
          options: q ? g.options.filter((opt) => opt.toLowerCase().includes(q)) : g.options,
        }))
        .filter((g) => g.options.length > 0);
    }
    const flat = options || [];
    const filtered = q ? flat.filter((opt) => opt.toLowerCase().includes(q)) : flat;
    return filtered.length > 0 ? [{ label: '', options: filtered }] : [];
  }, [groups, options, query]);

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel || placeholder}
        onClick={() => {
          if (!disabled) setOpen((prev) => !prev);
        }}
        className={`w-full px-3 py-2.5 rounded-xl border text-sm text-left flex items-center justify-between gap-2 transition ${
          disabled
            ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
            : open
            ? 'bg-white border-saffron-500 ring-2 ring-saffron-500/15 text-navy-900'
            : 'bg-white border-slate-300 hover:border-slate-400 focus:border-saffron-500 focus:outline-none text-navy-900'
        }`}
      >
        <span className={`truncate ${value ? 'text-navy-900 font-medium' : 'text-slate-400'}`}>
          {value || placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform ${
            disabled ? 'text-slate-300' : 'text-slate-400'
          } ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && !disabled && (
        <div
          role="listbox"
          className="absolute left-0 right-0 z-40 mt-1.5 rounded-xl bg-white border border-slate-200 shadow-xl overflow-hidden"
        >
          <div className="p-2 border-b border-slate-100 bg-slate-50/70">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full pl-8 pr-7 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-navy-900 focus:border-saffron-500 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear filter"
                  className="absolute right-2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="max-h-52 overflow-y-auto py-1">
            {normalizedGroups.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-slate-400">
                No matching option found
              </div>
            ) : (
              normalizedGroups.map((group) => (
                <div key={group.label || 'default'}>
                  {group.label && (
                    <div className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 bg-slate-50/80 sticky top-0">
                      {group.label}
                    </div>
                  )}
                  {group.options.map((opt) => {
                    const selected = opt === value;
                    return (
                      <button
                        key={opt}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          onChange(opt);
                          setOpen(false);
                        }}
                        className={`w-full px-3 py-2 text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition ${
                          selected
                            ? 'bg-orange-50 text-saffron-700 font-bold'
                            : 'text-navy-900 hover:bg-cream-50'
                        }`}
                      >
                        <span className="truncate">{opt}</span>
                        {selected && <Check className="w-3.5 h-3.5 text-saffron-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
