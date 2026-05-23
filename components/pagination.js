'use client';

import { COLORS } from '../lib/colors';
import { Icons } from './icons';

/** Returns the page numbers (and null for gaps) to render. */
function getPages(page, pageCount) {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, i) => i + 1);
  }
  const pages = [];
  // Always show first and last
  const near = new Set([1, pageCount, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pageCount));
  let prev = 0;
  for (const n of [...near].sort((a, b) => a - b)) {
    if (n - prev > 1) pages.push(null); // gap → ellipsis
    pages.push(n);
    prev = n;
  }
  return pages;
}

export function Pagination({ page, pageCount, onChange, showing, total }) {
  const btn = (active, disabled) => ({
    appearance: 'none',
    minWidth: 32,
    height: 32,
    padding: '0 10px',
    border: `1px solid ${active ? COLORS.primary : COLORS.border}`,
    background: active ? COLORS.primary : COLORS.surface,
    color: active ? 'white' : (disabled ? COLORS.inkFaint : COLORS.ink),
    borderRadius: 7,
    fontSize: 12.5,
    cursor: disabled ? 'default' : 'pointer',
    fontVariantNumeric: 'tabular-nums',
    font: 'inherit',
    fontWeight: active ? 600 : 400,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  });

  const pages = getPages(page, pageCount);

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ fontSize: 12.5, color: COLORS.inkMute }}>
        Showing{' '}
        <span style={{ color: COLORS.ink, fontWeight: 500 }}>{showing[0]}–{showing[1]}</span>{' '}
        of {total}
      </div>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <button disabled={page === 1} onClick={() => onChange(page - 1)} style={btn(false, page === 1)}>
          <Icons.ChevronLeft size={14} /> Prev
        </button>
        {pages.map((n, i) =>
          n === null ? (
            <span key={`gap-${i}`} style={{ fontSize: 12.5, color: COLORS.inkFaint, padding: '0 2px', userSelect: 'none' }}>…</span>
          ) : (
            <button key={n} onClick={() => onChange(n)} style={btn(n === page)}>{n}</button>
          )
        )}
        <button disabled={page === pageCount} onClick={() => onChange(page + 1)} style={btn(false, page === pageCount)}>
          Next <Icons.ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
