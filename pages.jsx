// pages.jsx — Dashboard, Issues list, Create, Detail

// ── Dashboard ─────────────────────────────────────────────────────────────
function Dashboard({ firmName, name, setRoute }) {
  const counts = React.useMemo(() => {
    const c = { total: ISSUES.length, open: 0, progress: 0, resolved: 0, closed: 0, hold: 0 };
    ISSUES.forEach((i) => {
      if (i.status === 'Open') c.open++;
      else if (i.status === 'In Progress') c.progress++;
      else if (i.status === 'On Hold') c.hold++;
      else if (i.status === 'Resolved') c.resolved++;
      else if (i.status === 'Closed') c.closed++;
    });
    return c;
  }, []);

  const recent = ISSUES.slice(0, 6);

  const cards = [
    { label: 'Total issues',   value: counts.total,     sub: 'all time',         tone: COLORS.primary, trend: '+3 this week' },
    { label: 'Open',           value: counts.open,      sub: 'awaiting triage',  tone: STATUS_META['Open'].fg, trend: '2 added today' },
    { label: 'In progress',    value: counts.progress,  sub: 'being worked on',  tone: STATUS_META['In Progress'].fg, trend: 'median 4.1h to resolve' },
    { label: 'Resolved',       value: counts.resolved,  sub: 'this month',       tone: STATUS_META['Resolved'].fg, trend: '+1 since yesterday' },
  ];

  return (
    <div style={{ padding: '28px 36px 48px', display: 'flex', flexDirection: 'column', gap: 28 }}>
      {/* Welcome */}
      <div style={{
        display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between',
        gap: 24, flexWrap: 'wrap',
      }}>
        <div>
          <div style={{ fontSize: 12.5, color: COLORS.inkFaint, fontFamily: '"Geist Mono", monospace', letterSpacing: '0.08em', marginBottom: 6 }}>
            WEDNESDAY · MAY 20, 2026
          </div>
          <h2 style={{
            margin: 0, fontSize: 26, fontWeight: 500, letterSpacing: '-0.02em', color: COLORS.ink,
          }}>
            Welcome back, {name.split(' ')[0]}.
            <span style={{ color: COLORS.inkFaint, fontWeight: 400 }}> Here's what's going on at {firmName}.</span>
          </h2>
        </div>
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
        {cards.map((c) => (
          <div key={c.label} style={{
            background: COLORS.surface, border: `1px solid ${COLORS.border}`,
            borderRadius: 12, padding: '18px 18px 16px',
            display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 12.5, color: COLORS.inkMute, fontWeight: 500 }}>{c.label}</span>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: c.tone }} />
            </div>
            <div style={{
              fontSize: 36, fontWeight: 500, color: COLORS.ink, letterSpacing: '-0.025em',
              fontFamily: '"Geist", system-ui, sans-serif', lineHeight: 1, fontVariantNumeric: 'tabular-nums',
            }}>{c.value}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: 11.5 }}>
              <span style={{ color: COLORS.inkFaint }}>{c.sub}</span>
              <span style={{ color: COLORS.inkMute }}>{c.trend}</span>
            </div>
          </div>
        ))}
      </div>

      <ActivityChart />

      {/* Recent issues */}
      <section style={{
        background: COLORS.surface, border: `1px solid ${COLORS.border}`,
        borderRadius: 12, overflow: 'hidden',
      }}>
        <header style={{
          padding: '16px 20px 14px', borderBottom: `1px solid ${COLORS.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 600, color: COLORS.ink, letterSpacing: '-0.005em' }}>
            Recent issues
          </h3>
          <button onClick={() => setRoute({ page: 'issues' })} style={{
            appearance: 'none', border: 0, background: 'transparent', color: COLORS.primary,
            fontSize: 12.5, fontWeight: 500, cursor: 'pointer', font: 'inherit',
            display: 'inline-flex', alignItems: 'center', gap: 5,
          }}>View all <Icons.ChevronRight size={14}/></button>
        </header>
        <IssueTable issues={recent} onOpen={(id) => setRoute({ page: 'detail', id })} compact />
      </section>
    </div>
  );
}

function ActivityChart() {
  // Synthetic 14-day series
  const opened  = [3, 1, 2, 4, 2, 1, 0, 2, 3, 4, 2, 5, 3, 2];
  const resolved = [2, 2, 1, 3, 3, 1, 0, 1, 4, 3, 3, 4, 4, 3];
  const max = Math.max(...opened, ...resolved);
  const W = 560, H = 160, P = 24;
  const xStep = (W - P * 2) / (opened.length - 1);
  const yFor = (v) => H - P - (v / max) * (H - P * 2);
  const path = (arr) => arr.map((v, i) => `${i ? 'L' : 'M'} ${P + i * xStep} ${yFor(v)}`).join(' ');

  return (
    <div style={{
      background: COLORS.surface, border: `1px solid ${COLORS.border}`,
      borderRadius: 12, padding: '18px 20px 14px', display: 'flex', flexDirection: 'column', gap: 14,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 600, color: COLORS.ink }}>Activity</h3>
          <div style={{ fontSize: 12, color: COLORS.inkFaint, marginTop: 2 }}>Last 14 days</div>
        </div>
        <div style={{ display: 'flex', gap: 14, fontSize: 12, color: COLORS.inkMute }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: COLORS.primary }} /> Opened
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: COLORS.accent }} /> Resolved
          </span>
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" preserveAspectRatio="none" style={{ height: 160 }}>
        {/* gridlines */}
        {[0.25, 0.5, 0.75, 1].map((g) => (
          <line key={g} x1={P} x2={W - P} y1={P + g * (H - P * 2)} y2={P + g * (H - P * 2)}
                stroke={COLORS.border} strokeDasharray="2 4" />
        ))}
        {/* opened — filled area */}
        <path d={`${path(opened)} L ${W - P} ${H - P} L ${P} ${H - P} Z`}
              fill={COLORS.primary} opacity="0.08" />
        <path d={path(opened)}   fill="none" stroke={COLORS.primary} strokeWidth="1.75" />
        <path d={path(resolved)} fill="none" stroke={COLORS.accent}  strokeWidth="1.75" strokeDasharray="0" />
        {/* dots */}
        {opened.map((v, i) => (
          <circle key={'o' + i} cx={P + i * xStep} cy={yFor(v)} r="2.4" fill={COLORS.primary} />
        ))}
        {resolved.map((v, i) => (
          <circle key={'r' + i} cx={P + i * xStep} cy={yFor(v)} r="2.4" fill={COLORS.accent} />
        ))}
      </svg>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, color: COLORS.inkFaint, fontFamily: '"Geist Mono", monospace', padding: '0 18px' }}>
        <span>May 7</span><span>May 11</span><span>May 14</span><span>May 17</span><span>May 20</span>
      </div>
    </div>
  );
}

function QuickCreate({ setRoute }) {
  return (
    <div style={{
      background: COLORS.primary, color: 'white',
      borderRadius: 12, padding: 22, display: 'flex', flexDirection: 'column', gap: 16,
      position: 'relative', overflow: 'hidden',
    }}>
      <svg width="200" height="200" viewBox="0 0 200 200" style={{
        position: 'absolute', right: -40, bottom: -50, opacity: 0.1,
      }}>
        <circle cx="100" cy="100" r="80" fill="none" stroke="white" strokeWidth="1"/>
        <circle cx="100" cy="100" r="50" fill="none" stroke="white" strokeWidth="1"/>
        <circle cx="100" cy="100" r="20" fill="white"/>
      </svg>
      <div style={{ position: 'relative' }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 500, letterSpacing: '-0.01em' }}>Need a hand?</h3>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: 'rgba(255,255,255,0.72)', lineHeight: 1.5 }}>
          Open a new issue. We typically pick it up within the hour.
        </p>
      </div>
      <button onClick={() => setRoute({ page: 'create' })} style={{
        position: 'relative', appearance: 'none', cursor: 'pointer',
        background: COLORS.accent, color: 'oklch(0.22 0.04 70)', border: 0,
        height: 40, borderRadius: 8, fontSize: 13.5, fontWeight: 500,
        font: 'inherit', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        marginTop: 'auto',
      }}>
        <Icons.Plus size={16} /> Create new issue
      </button>
      <div style={{ position: 'relative', fontSize: 11.5, color: 'rgba(255,255,255,0.55)', display: 'flex', justifyContent: 'space-between' }}>
        <span>Average response</span>
        <span style={{ color: 'white', fontFamily: '"Geist Mono", monospace' }}>14 min</span>
      </div>
    </div>
  );
}

// ── Generic issue table (used on Dashboard + Issues) ────────────────────
function IssueTable({ issues, onOpen, compact = false, showAgent = true, showCategory = false }) {
  const cols = [
    { key: 'id',       label: 'Issue ID', w: 110 },
    { key: 'title',    label: 'Title',    w: 'auto' },
    showCategory && { key: 'category', label: 'Category', w: 150 },
    { key: 'priority', label: 'Priority', w: 110 },
    { key: 'status',   label: 'Status',   w: 130 },
    { key: 'created',  label: 'Created',  w: 110 },
    !compact && { key: 'updated',  label: 'Last update', w: 120 },
    showAgent && { key: 'agent',   label: 'Assigned', w: 170 },
  ].filter(Boolean);

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ background: COLORS.primaryFaint }}>
            {cols.map((c) => (
              <th key={c.key} style={{
                textAlign: 'left', padding: '10px 16px', fontSize: 11.5, fontWeight: 500,
                color: COLORS.inkMute, letterSpacing: '0.04em', textTransform: 'uppercase',
                width: c.w === 'auto' ? undefined : c.w, whiteSpace: 'nowrap',
                borderBottom: `1px solid ${COLORS.border}`,
              }}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {issues.map((iss, i) => (
            <tr key={iss.id}
              onClick={() => onOpen(iss.id)}
              style={{
                cursor: 'pointer', transition: 'background 0.1s',
                borderBottom: i === issues.length - 1 ? 'none' : `1px solid ${COLORS.border}`,
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'oklch(0.985 0.003 230)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <td style={cellSty()}>
                <span style={{ fontFamily: '"Geist Mono", ui-monospace, monospace', fontSize: 12, color: COLORS.inkMute }}>{iss.id}</span>
              </td>
              <td style={{ ...cellSty(), color: COLORS.ink, fontWeight: 450, maxWidth: 480 }}>
                <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{iss.title}</div>
              </td>
              {showCategory && (
                <td style={cellSty()}>
                  <span style={{
                    fontSize: 12, color: COLORS.inkMute,
                    padding: '2px 7px', borderRadius: 4, background: 'oklch(0.96 0.004 230)',
                  }}>{iss.category}</span>
                </td>
              )}
              <td style={cellSty()}><PriorityChip value={iss.priority} /></td>
              <td style={cellSty()}><StatusBadge value={iss.status} /></td>
              <td style={{ ...cellSty(), color: COLORS.inkMute, fontSize: 12.5, whiteSpace: 'nowrap' }}>{fmtDate(iss.created)}</td>
              {!compact && (
                <td style={{ ...cellSty(), color: COLORS.inkMute, fontSize: 12.5, whiteSpace: 'nowrap' }}>{fmtDate(iss.updated, { relative: true })}</td>
              )}
              {showAgent && (
                <td style={cellSty()}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <Avatar name={iss.agent} size={22} />
                    <span style={{ color: iss.agent === 'Unassigned' ? COLORS.inkFaint : COLORS.ink, fontSize: 12.5 }}>
                      {iss.agent}
                    </span>
                  </span>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const cellSty = () => ({ padding: '12px 16px', verticalAlign: 'middle' });

// ── Issues list page (full table + filters) ──────────────────────────────
function IssuesPage({ setRoute }) {
  const [query, setQuery]   = React.useState('');
  const [status, setStatus] = React.useState('All');
  const [priority, setPriority] = React.useState('All');
  const [category, setCategory] = React.useState('All');
  const [dateRange, setDateRange] = React.useState('All time');
  const [page, setPage] = React.useState(1);
  const PER_PAGE = 8;

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return ISSUES.filter((i) => {
      if (q && !i.title.toLowerCase().includes(q) && !i.id.toLowerCase().includes(q)) return false;
      if (status   !== 'All' && i.status   !== status)   return false;
      if (priority !== 'All' && i.priority !== priority) return false;
      if (category !== 'All' && i.category !== category) return false;
      return true;
    });
  }, [query, status, priority, category]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const pageIssues = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const activeFilters = [
    status   !== 'All' && { key: 'status',   label: status },
    priority !== 'All' && { key: 'priority', label: priority },
    category !== 'All' && { key: 'category', label: category },
    dateRange !== 'All time' && { key: 'date', label: dateRange },
  ].filter(Boolean);

  return (
    <div style={{ padding: '24px 36px 36px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Filter bar */}
      <div style={{
        background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12,
        padding: 14, display: 'flex', flexDirection: 'column', gap: 12,
      }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            border: `1px solid ${COLORS.border}`, borderRadius: 8,
            padding: '0 12px', height: 36, flex: '1 1 280px', minWidth: 240,
            background: COLORS.surface,
          }}>
            <Icons.Search size={15} stroke={COLORS.inkFaint} />
            <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }}
              placeholder="Search by keyword or Issue ID (e.g. SCP-1042)"
              style={{
                flex: 1, border: 0, outline: 'none', font: 'inherit', fontSize: 13,
                background: 'transparent', color: COLORS.ink, minWidth: 0,
              }} />
            {query && (
              <button onClick={() => setQuery('')} style={{ appearance: 'none', border: 0, background: 'transparent', cursor: 'pointer', color: COLORS.inkFaint, padding: 2, display: 'inline-flex' }}>
                <Icons.X size={13} />
              </button>
            )}
          </div>
          <Select value={status}   onChange={(v) => { setStatus(v); setPage(1); }}   label="Status"   options={['All', 'Open', 'In Progress', 'On Hold', 'Resolved', 'Closed']} />
          <Select value={priority} onChange={(v) => { setPriority(v); setPage(1); }} label="Priority" options={['All', 'Critical', 'High', 'Medium', 'Low']} />
          <Select value={category} onChange={(v) => { setCategory(v); setPage(1); }} label="Category" options={['All', ...CATEGORIES]} />
          <Select value={dateRange} onChange={setDateRange} label="Date" icon={Icons.Calendar} options={['All time', 'Last 7 days', 'Last 30 days', 'Last 90 days']} />
        </div>

        {activeFilters.length > 0 && (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11.5, color: COLORS.inkFaint, letterSpacing: '0.04em' }}>FILTERED BY</span>
            {activeFilters.map((f) => (
              <span key={f.key} style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '3px 5px 3px 9px', borderRadius: 6, fontSize: 12,
                background: 'oklch(0.96 0.012 215)', color: COLORS.primary, border: `1px solid color-mix(in oklch, ${COLORS.primary} 12%, white)`,
              }}>
                {f.label}
                <button onClick={() => {
                  if (f.key === 'status') setStatus('All');
                  if (f.key === 'priority') setPriority('All');
                  if (f.key === 'category') setCategory('All');
                  if (f.key === 'date') setDateRange('All time');
                }} style={{ appearance: 'none', border: 0, background: 'transparent', cursor: 'pointer', color: COLORS.primary, display: 'inline-flex', padding: 2 }}>
                  <Icons.X size={11} />
                </button>
              </span>
            ))}
            <button onClick={() => { setStatus('All'); setPriority('All'); setCategory('All'); setDateRange('All time'); }} style={{
              appearance: 'none', border: 0, background: 'transparent', color: COLORS.inkMute,
              fontSize: 12, cursor: 'pointer', textDecoration: 'underline', font: 'inherit',
            }}>Clear all</button>
          </div>
        )}
      </div>

      {/* Result count */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 2px' }}>
        <div style={{ fontSize: 13, color: COLORS.inkMute }}>
          <span style={{ color: COLORS.ink, fontWeight: 500 }}>{filtered.length}</span> {filtered.length === 1 ? 'issue' : 'issues'}
          {filtered.length !== ISSUES.length && <span style={{ color: COLORS.inkFaint }}> of {ISSUES.length} total</span>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: COLORS.inkMute }}>
          <span>Sorted by</span>
          <button style={{ appearance: 'none', border: `1px solid ${COLORS.border}`, background: COLORS.surface, color: COLORS.ink, padding: '4px 9px', borderRadius: 6, font: 'inherit', fontSize: 12, cursor: 'pointer', display: 'inline-flex', gap: 5, alignItems: 'center' }}>
            Last update <Icons.ChevronDown size={13} />
          </button>
        </div>
      </div>

      {/* Table */}
      <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, overflow: 'hidden' }}>
        {pageIssues.length > 0 ? (
          <IssueTable issues={pageIssues} onOpen={(id) => setRoute({ page: 'detail', id })} showCategory />
        ) : (
          <div style={{ padding: '64px 24px', textAlign: 'center', color: COLORS.inkFaint }}>
            <div style={{ fontSize: 14, color: COLORS.inkMute, fontWeight: 500, marginBottom: 4 }}>No issues match these filters.</div>
            <div style={{ fontSize: 12.5 }}>Try clearing one of the filters or broadening your search.</div>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pageIssues.length > 0 && (
        <Pagination page={page} pageCount={pageCount} onChange={setPage}
                    showing={[(page - 1) * PER_PAGE + 1, Math.min(page * PER_PAGE, filtered.length)]}
                    total={filtered.length} />
      )}
    </div>
  );
}

function Select({ value, onChange, label, options, icon: IconC }) {
  return (
    <label style={{
      display: 'inline-flex', alignItems: 'center', gap: 7,
      border: `1px solid ${COLORS.border}`, borderRadius: 8,
      padding: '0 4px 0 10px', height: 36, background: COLORS.surface,
      cursor: 'pointer',
    }}>
      {IconC && <IconC size={14} stroke={COLORS.inkFaint} />}
      <span style={{ fontSize: 12, color: COLORS.inkFaint }}>{label}:</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} style={{
        appearance: 'none', border: 0, background: 'transparent', font: 'inherit',
        fontSize: 13, color: COLORS.ink, padding: '0 22px 0 0', cursor: 'pointer', outline: 'none',
        backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'><path fill='${encodeURIComponent(COLORS.inkFaint)}' d='M0 0h10L5 6z'/></svg>")`,
        backgroundRepeat: 'no-repeat', backgroundPosition: 'right 6px center',
      }}>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}

function Pagination({ page, pageCount, onChange, showing, total }) {
  const btn = (active, disabled) => ({
    appearance: 'none', minWidth: 32, height: 32, padding: '0 10px',
    border: `1px solid ${active ? COLORS.primary : COLORS.border}`,
    background: active ? COLORS.primary : COLORS.surface,
    color: active ? 'white' : (disabled ? COLORS.inkFaint : COLORS.ink),
    borderRadius: 7, fontSize: 12.5, cursor: disabled ? 'default' : 'pointer',
    fontVariantNumeric: 'tabular-nums', font: 'inherit', fontWeight: active ? 600 : 400,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 4,
  });
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ fontSize: 12.5, color: COLORS.inkMute }}>
        Showing <span style={{ color: COLORS.ink, fontWeight: 500 }}>{showing[0]}–{showing[1]}</span> of {total}
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        <button disabled={page === 1} onClick={() => onChange(page - 1)} style={btn(false, page === 1)}>
          <Icons.ChevronLeft size={14} /> Prev
        </button>
        {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
          <button key={n} onClick={() => onChange(n)} style={btn(n === page)}>{n}</button>
        ))}
        <button disabled={page === pageCount} onClick={() => onChange(page + 1)} style={btn(false, page === pageCount)}>
          Next <Icons.ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

Object.assign(window, { Dashboard, IssuesPage, IssueTable, Pagination });
