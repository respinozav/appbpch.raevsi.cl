import React, { useState, useEffect, useRef, useMemo } from 'react';
import { SapCodigoInternoItem } from '../api/client';
import { Search, ChevronDown, X, Check, Barcode } from 'lucide-react';

interface CodigoInternoComboboxProps {
  items: SapCodigoInternoItem[];
  value: string;
  onChange: (codigointerno: string) => void;
}

interface ScoredMatch {
  item: SapCodigoInternoItem;
  rank: number;
  matchType: 'exact' | 'prefix' | 'suffix' | 'substring' | 'text';
}

function filterAndRankItems(items: SapCodigoInternoItem[], rawQuery: string): ScoredMatch[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    return items.map((item) => ({ item, rank: 0, matchType: 'text' }));
  }

  const tokens = q.split(/\s+/).filter(Boolean);
  const matches: ScoredMatch[] = [];

  for (const item of items) {
    const code = (item.codigointerno || '').toLowerCase();
    const art = (item.articulo || '').toLowerCase();
    const mat = (item.materia || '').toLowerCase();
    const col = (item.color || '').toLowerCase();
    const asa = (item.colorasa || '').toLowerCase();
    const combined = `${code} ${art} ${mat} ${col} ${asa}`;

    if (code === q) {
      matches.push({ item, rank: 0, matchType: 'exact' });
    } else if (code.startsWith(q)) {
      matches.push({ item, rank: 1, matchType: 'prefix' });
    } else if (code.endsWith(q)) {
      matches.push({ item, rank: 2, matchType: 'suffix' });
    } else if (code.includes(q)) {
      matches.push({ item, rank: 3, matchType: 'substring' });
    } else if (tokens.every((t) => combined.includes(t))) {
      matches.push({ item, rank: 4, matchType: 'text' });
    }
  }

  matches.sort((a, b) => {
    if (a.rank !== b.rank) return a.rank - b.rank;
    return a.item.codigointerno.localeCompare(b.item.codigointerno);
  });

  return matches;
}

function renderHighlightedCode(code: string, rawQuery: string) {
  const q = rawQuery.trim();
  if (!q) return <span>{code}</span>;
  const idx = code.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <span>{code}</span>;

  const before = code.slice(0, idx);
  const match = code.slice(idx, idx + q.length);
  const after = code.slice(idx + q.length);

  return (
    <span>
      {before}
      <mark className="bg-emerald-200/80 dark:bg-teal-500/35 text-[#0D3B22] dark:text-[#6EE7B7] rounded px-0.5 font-black">
        {match}
      </mark>
      {after}
    </span>
  );
}

export const CodigoInternoCombobox: React.FC<CodigoInternoComboboxProps> = ({
  items,
  value,
  onChange,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const selectedItem = useMemo(
    () => items.find((c) => c.codigointerno === value) || null,
    [items, value]
  );

  // When value resets externally (e.g., after submitting batch), clear search query
  useEffect(() => {
    if (!value) {
      setSearchQuery('');
    }
  }, [value]);

  const filtered = useMemo(
    () => filterAndRankItems(items, searchQuery),
    [items, searchQuery]
  );

  useEffect(() => {
    setHighlightedIndex(0);
  }, [searchQuery, isOpen]);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Scroll highlighted option into view during keyboard navigation
  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const optionEl = listRef.current.querySelector(`[data-option-idx="${highlightedIndex}"]`) as HTMLElement | null;
    if (optionEl) {
      optionEl.scrollIntoView({ block: 'nearest' });
    }
  }, [highlightedIndex, isOpen]);

  const handleSelect = (item: SapCodigoInternoItem) => {
    onChange(item.codigointerno);
    setSearchQuery('');
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    setSearchQuery('');
    setIsOpen(true);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      setIsOpen(true);
      return;
    }

    if (!isOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.min(prev + 1, Math.max(filtered.length - 1, 0)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      if (filtered.length > 0 && filtered[highlightedIndex]) {
        e.preventDefault();
        handleSelect(filtered[highlightedIndex].item);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
    }
  };

  const displayValue = isOpen
    ? searchQuery
    : selectedItem
      ? `${selectedItem.codigointerno} · ${selectedItem.articulo} (${selectedItem.materia || 'HDPE'})`
      : searchQuery;

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Input + Search Magnifier + Clear + Dropdown Chevron */}
      <div
        onClick={() => {
          if (!isOpen) {
            setIsOpen(true);
            setTimeout(() => inputRef.current?.focus(), 0);
          }
        }}
        className={`flex items-center w-full rounded-xl border bg-white dark:bg-[#07181E] transition shadow-2xs cursor-text ${
          isOpen
            ? 'border-[#15803D] ring-4 ring-[#15803D]/10 dark:border-[#2DD4BF] dark:ring-[#2DD4BF]/15'
            : 'border-[#E5ECE6] hover:border-[#15803D]/50 dark:border-[#1B3D47] dark:hover:border-[#2DD4BF]/50'
        }`}
      >
        <Search className="w-4 h-4 text-[#15803D] dark:text-[#2DD4BF] ml-3 shrink-0 pointer-events-none" />

        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          value={displayValue}
          onFocus={() => {
            if (!isOpen) {
              setIsOpen(true);
            }
          }}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={
            selectedItem
              ? `${selectedItem.codigointerno} · ${selectedItem.articulo} — escribe para cambiar...`
              : 'Buscar código (ej. 1000... o ...142) o artículo...'
          }
          className="w-full px-2.5 py-2.5 text-xs bg-transparent outline-none text-[#0F1F16] dark:text-[#E6F6F3] placeholder-neutral-400 font-medium truncate"
        />

        {(searchQuery || value) && (
          <button
            type="button"
            onClick={handleClear}
            title="Limpiar selección o búsqueda"
            className="p-1.5 text-neutral-400 hover:text-red-600 rounded-lg transition cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            const next = !isOpen;
            setIsOpen(next);
            if (next) {
              setTimeout(() => inputRef.current?.focus(), 0);
            }
          }}
          title={isOpen ? 'Cerrar listado' : 'Desplegar todos los códigos internos'}
          className="px-2.5 py-2 text-neutral-500 hover:text-[#0D3B22] dark:text-[#8EB5BE] dark:hover:text-[#6EE7B7] border-l border-[#E5ECE6] dark:border-[#1B3D47] transition cursor-pointer shrink-0 flex items-center"
        >
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#15803D] dark:text-[#2DD4BF]' : ''}`}
          />
        </button>
      </div>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute left-0 right-0 mt-1.5 z-40 bg-white dark:bg-[#0B2027] rounded-xl border border-[#E5ECE6] dark:border-[#1B3D47] shadow-xl overflow-hidden">
          {/* Status bar */}
          <div className="px-3 py-1.5 bg-[#F7FAF7] dark:bg-[#081A21] border-b border-[#E5ECE6] dark:border-[#1B3D47] flex items-center justify-between text-[10px] font-mono text-neutral-500 dark:text-[#82AAB0]">
            <span>
              {searchQuery.trim()
                ? `${filtered.length} coincidencia${filtered.length === 1 ? '' : 's'} de ${items.length}`
                : `${items.length} códigos disponibles (busca inicio, final o artículo)`}
            </span>
            <span className="hidden sm:inline">↑↓ navegar · Enter elegir</span>
          </div>

          <div ref={listRef} className="max-h-64 overflow-y-auto divide-y divide-[#E5ECE6]/60 dark:divide-[#1B3D47]/60">
            {filtered.length === 0 ? (
              <div className="p-4 text-center text-xs text-neutral-400">
                No se encontraron artículos para <strong>"{searchQuery}"</strong>.
              </div>
            ) : (
              filtered.map(({ item, matchType }, idx) => {
                const isSelected = item.codigointerno === value;
                const isHighlighted = idx === highlightedIndex;

                return (
                  <button
                    key={item.uid}
                    type="button"
                    data-option-idx={idx}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    onClick={() => handleSelect(item)}
                    className={`w-full px-3 py-2 text-left text-xs transition flex items-center justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-[#EEF6F0] dark:bg-[#102B34] text-[#0D3B22] dark:text-[#6EE7B7] font-bold'
                        : isHighlighted
                          ? 'bg-[#F7FAF7] dark:bg-[#133540] text-[#0F1F16] dark:text-[#E6F6F3]'
                          : 'text-neutral-700 dark:text-[#CBE5E0]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EEF6F0] dark:bg-[#102B34] text-[#15803D] dark:text-[#2DD4BF] border border-[#15803D]/20 dark:border-[#2DD4BF]/25 font-mono text-[11px] font-bold shrink-0">
                        <Barcode className="w-3 h-3 shrink-0" />
                        {renderHighlightedCode(item.codigointerno, searchQuery)}
                      </span>
                      <span className="truncate font-semibold">{item.articulo}</span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {searchQuery.trim() && (matchType === 'prefix' || matchType === 'suffix') && (
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-[#15803D] dark:text-[#6EE7B7] border border-emerald-200 dark:border-emerald-500/30">
                          {matchType === 'prefix' ? 'Inicio' : 'Final'}
                        </span>
                      )}
                      <span className="text-[10px] font-mono text-neutral-400 dark:text-[#82AAB0]">
                        {item.materia || 'HDPE'}
                      </span>
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-[#15803D] dark:text-[#2DD4BF]" />
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
