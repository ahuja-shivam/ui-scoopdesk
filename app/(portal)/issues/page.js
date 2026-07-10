'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Topbar } from '../../../components/topbar';
import { IssueTable } from '../../../components/issue-table';
import { Pagination } from '../../../components/pagination';
import { Icons } from '../../../components/icons';
import { COLORS } from '../../../lib/colors';

function Select({ value, onChange, label, options, icon: IconC }) {
  return (
    <label style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 7,
      border: `1px solid ${COLORS.border}`,
      borderRadius: 8,
      padding: '0 4px 0 10px',
      height: 36,
      background: COLORS.surface,
      cursor: 'pointer',
    }}>
      {IconC && <IconC size={14} stroke={COLORS.inkFaint} />}
      <span style={{ fontSize: 12, color: COLORS.inkFaint }}>{label}:</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          appearance: 'none',
          border: 0,
          background: 'transparent',
          font: 'inherit',
          fontSize: 13,
          color: COLORS.ink,
          padding: '0 22px 0 0',
          cursor: 'pointer',
          outline: 'none',
          backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'><path fill='${encodeURIComponent(COLORS.inkFaint)}' d='M0 0h10L5 6z'/></svg>")`,
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'right 6px center',
        }}
      >
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}

function ScopeToggle({ value, onChange }) {
  return (
    <div style={{
      display: 'inline-flex',
      border: `1px solid ${COLORS.border}`,
      borderRadius: 8,
      padding: 2,
      background: COLORS.surface,
    }}>
      {[
        { key: 'mine', label: 'Only mine' },
        { key: 'all',  label: 'All issues' },
      ].map((o) => {
        const active = value === o.key;
        return (
          <button
            key={o.key}
            type="button"
            onClick={() => onChange(o.key)}
            style={{
              appearance: 'none',
              border: 0,
              cursor: 'pointer',
              borderRadius: 6,
              padding: '0 12px',
              height: 30,
              font: 'inherit',
              fontSize: 12.5,
              fontWeight: active ? 500 : 400,
              background: active ? COLORS.primary : 'transparent',
              color: active ? 'white' : COLORS.inkMute,
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function Skeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} style={{
          height: 52,
          background: COLORS.surfaceAlt,
          borderBottom: `1px solid ${COLORS.border}`,
          borderRadius: i === 0 ? '8px 8px 0 0' : i === 5 ? '0 0 8px 8px' : 0,
          animation: 'pulse 1.4s ease-in-out infinite',
          animationDelay: `${i * 0.08}s`,
        }} />
      ))}
    </div>
  );
}

export default function IssuesPage() {
  const router = useRouter();
  const [issues, setIssues]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [query, setQuery]       = useState('');
  const [status, setStatus]     = useState('All');
  const [priority, setPriority] = useState('All');
  const [category, setCategory] = useState('All');
  const [scope, setScope]       = useState('mine');
  const [page, setPage]         = useState(1);
  const PER_PAGE = 8;

  useEffect(() => {
    setLoading(true);
    fetch(`/api/issues${scope === 'mine' ? '?scope=mine' : ''}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => { setIssues(data); setLoading(false); })
      .catch((e) => { setError(e.message); setLoading(false); });
  }, [scope]);

  // Derive unique categories from live data
  const categories = useMemo(
    () => [...new Set(issues.map((i) => i.category).filter(Boolean))].sort(),
    [issues],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return issues.filter((i) => {
      if (q && !i.title.toLowerCase().includes(q) && !i.id.toLowerCase().includes(q)) return false;
      if (status   !== 'All' && i.status   !== status)   return false;
      if (priority !== 'All' && i.priority !== priority) return false;
      if (category !== 'All' && i.category !== category) return false;
      return true;
    });
  }, [issues, query, status, priority, category]);

  const pageCount  = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const pageIssues = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const activeFilters = [
    status   !== 'All' && { key: 'status',   label: status },
    priority !== 'All' && { key: 'priority', label: priority },
    category !== 'All' && { key: 'category', label: category },
  ].filter(Boolean);

  const action = (
    <Link href="/create" style={{
      appearance: 'none',
      cursor: 'pointer',
      border: 0,
      borderRadius: 8,
      background: COLORS.primary,
      color: 'white',
      height: 36,
      padding: '0 14px',
      fontSize: 13,
      fontWeight: 500,
      font: 'inherit',
      display: 'inline-flex',
      alignItems: 'center',
      gap: 7,
      textDecoration: 'none',
    }}>
      <Icons.Plus size={15} /> Create issue
    </Link>
  );

  return (
    <>
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.45} }`}</style>
      <Topbar title="My Issues" action={action} />
      <div style={{ padding: '24px 36px 36px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Filter bar */}
        <div style={{
          background: COLORS.surface,
          border: `1px solid ${COLORS.border}`,
          borderRadius: 12,
          padding: 14,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <ScopeToggle value={scope} onChange={(v) => { setScope(v); setPage(1); }} />
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              border: `1px solid ${COLORS.border}`,
              borderRadius: 8,
              padding: '0 12px',
              height: 36,
              flex: '1 1 280px',
              minWidth: 240,
              background: COLORS.surface,
            }}>
              <Icons.Search size={15} stroke={COLORS.inkFaint} />
              <input
                value={query}
                onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                placeholder="Search by keyword or Issue ID (e.g. SCP-288)"
                style={{
                  flex: 1,
                  border: 0,
                  outline: 'none',
                  font: 'inherit',
                  fontSize: 13,
                  background: 'transparent',
                  color: COLORS.ink,
                  minWidth: 0,
                }}
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  style={{ appearance: 'none', border: 0, background: 'transparent', cursor: 'pointer', color: COLORS.inkFaint, padding: 2, display: 'inline-flex' }}
                >
                  <Icons.X size={13} />
                </button>
              )}
            </div>
            <Select
              value={status}
              onChange={(v) => { setStatus(v); setPage(1); }}
              label="Status"
              options={['All', 'Open', 'In Progress', 'On Hold', 'Resolved', 'Closed']}
            />
            <Select
              value={priority}
              onChange={(v) => { setPriority(v); setPage(1); }}
              label="Priority"
              options={['All', 'Critical', 'High', 'Medium', 'Low']}
            />
            <Select
              value={category}
              onChange={(v) => { setCategory(v); setPage(1); }}
              label="Project"
              options={['All', ...categories]}
            />
          </div>

          {activeFilters.length > 0 && (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontSize: 11.5, color: COLORS.inkFaint, letterSpacing: '0.04em' }}>FILTERED BY</span>
              {activeFilters.map((f) => (
                <span key={f.key} style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '3px 5px 3px 9px',
                  borderRadius: 6,
                  fontSize: 12,
                  background: COLORS.primaryFaint,
                  color: COLORS.primary,
                  border: `1px solid color-mix(in oklch, ${COLORS.primary} 20%, transparent)`,
                }}>
                  {f.label}
                  <button
                    onClick={() => {
                      if (f.key === 'status')   setStatus('All');
                      if (f.key === 'priority') setPriority('All');
                      if (f.key === 'category') setCategory('All');
                    }}
                    style={{ appearance: 'none', border: 0, background: 'transparent', cursor: 'pointer', color: COLORS.primary, display: 'inline-flex', padding: 2 }}
                  >
                    <Icons.X size={11} />
                  </button>
                </span>
              ))}
              <button
                onClick={() => { setStatus('All'); setPriority('All'); setCategory('All'); }}
                style={{ appearance: 'none', border: 0, background: 'transparent', color: COLORS.inkMute, fontSize: 12, cursor: 'pointer', textDecoration: 'underline', font: 'inherit' }}
              >Clear all</button>
            </div>
          )}
        </div>

        {/* Result count */}
        {!loading && !error && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 2px' }}>
            <div style={{ fontSize: 13, color: COLORS.inkMute }}>
              <span style={{ color: COLORS.ink, fontWeight: 500 }}>{filtered.length}</span>{' '}
              {filtered.length === 1 ? 'issue' : 'issues'}
              {filtered.length !== issues.length && (
                <span style={{ color: COLORS.inkFaint }}> of {issues.length} total</span>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: COLORS.inkMute }}>
              <span>Sorted by</span>
              <button style={{
                appearance: 'none',
                border: `1px solid ${COLORS.border}`,
                background: COLORS.surface,
                color: COLORS.ink,
                padding: '4px 9px',
                borderRadius: 6,
                font: 'inherit',
                fontSize: 12,
                cursor: 'pointer',
                display: 'inline-flex',
                gap: 5,
                alignItems: 'center',
              }}>
                Last update <Icons.ChevronDown size={13} />
              </button>
            </div>
          </div>
        )}

        {/* Table */}
        <div style={{
          background: COLORS.surface,
          border: `1px solid ${COLORS.border}`,
          borderRadius: 12,
          overflow: 'hidden',
        }}>
          {loading ? (
            <Skeleton />
          ) : error ? (
            <div style={{ padding: '48px 24px', textAlign: 'center' }}>
              <div style={{ fontSize: 13.5, color: COLORS.ink, fontWeight: 500, marginBottom: 4 }}>
                Could not load issues
              </div>
              <div style={{ fontSize: 12.5, color: COLORS.inkFaint }}>{error}</div>
            </div>
          ) : pageIssues.length > 0 ? (
            <IssueTable
              issues={pageIssues}
              onOpen={(id) => router.push(`/issues/${id}`)}
              showCategory
            />
          ) : (
            <div style={{ padding: '64px 24px', textAlign: 'center', color: COLORS.inkFaint }}>
              <div style={{ fontSize: 14, color: COLORS.inkMute, fontWeight: 500, marginBottom: 4 }}>
                No issues match these filters.
              </div>
              <div style={{ fontSize: 12.5 }}>
                Try clearing one of the filters or broadening your search.
              </div>
            </div>
          )}
        </div>

        {/* Pagination */}
        {!loading && pageIssues.length > 0 && (
          <Pagination
            page={page}
            pageCount={pageCount}
            onChange={setPage}
            showing={[(page - 1) * PER_PAGE + 1, Math.min(page * PER_PAGE, filtered.length)]}
            total={filtered.length}
          />
        )}
      </div>
    </>
  );
}
