'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../components/auth-context';
import { Topbar } from '../../../components/topbar';
import { IssueTable } from '../../../components/issue-table';
import { ActivityChart } from '../../../components/activity-chart';
import { Icons } from '../../../components/icons';
import { COLORS } from '../../../lib/colors';
import { STATUS_META } from '../../../lib/data';

export default function DashboardPage() {
  const { auth } = useAuth();
  const router = useRouter();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/issues')
      .then((r) => r.json())
      .then((data) => { setIssues(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const counts = useMemo(() => {
    const c = { total: issues.length, open: 0, progress: 0, resolved: 0, hold: 0 };
    issues.forEach((i) => {
      if (i.status === 'Open')        c.open++;
      else if (i.status === 'In Progress') c.progress++;
      else if (i.status === 'On Hold')     c.hold++;
      else if (i.status === 'Resolved')    c.resolved++;
    });
    return c;
  }, [issues]);

  const recent = issues.slice(0, 6);

  const cards = [
    { label: 'Total issues',  value: counts.total,    sub: 'all time',        tone: COLORS.primary,               trend: 'from Fibery' },
    { label: 'Open',          value: counts.open,     sub: 'awaiting triage', tone: STATUS_META['Open'].fg,       trend: `${counts.hold} on hold` },
    { label: 'In progress',   value: counts.progress, sub: 'being worked on', tone: STATUS_META['In Progress'].fg,trend: 'median 4.1h to resolve' },
    { label: 'Resolved',      value: counts.resolved, sub: 'completed',       tone: STATUS_META['Resolved'].fg,   trend: 'SLA 99.4%' },
  ];

  const action = (
    <Link href="/create" style={{
      appearance: 'none', cursor: 'pointer', border: 0, borderRadius: 8,
      background: COLORS.primary, color: 'white', height: 36, padding: '0 14px',
      fontSize: 13, fontWeight: 500, font: 'inherit',
      display: 'inline-flex', alignItems: 'center', gap: 7, textDecoration: 'none',
    }}>
      <Icons.Plus size={15} /> Create issue
    </Link>
  );

  const name = auth?.name || 'there';
  const firmName = auth?.firm || 'your company';

  return (
    <>
      <Topbar title="Dashboard" action={action} />
      <div style={{ padding: '28px 36px 48px', display: 'flex', flexDirection: 'column', gap: 28 }}>

        {/* Welcome */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
          <div>
            <div style={{
              fontSize: 12.5, color: COLORS.inkFaint,
              fontFamily: '"Geist Mono", monospace', letterSpacing: '0.08em', marginBottom: 6,
            }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase()}
            </div>
            <h2 style={{ margin: 0, fontSize: 26, fontWeight: 500, letterSpacing: '-0.02em', color: COLORS.ink }}>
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
                fontSize: 36, fontWeight: 500, color: loading ? COLORS.border : COLORS.ink,
                letterSpacing: '-0.025em', lineHeight: 1,
                fontVariantNumeric: 'tabular-nums',
                minHeight: 36,
                background: loading ? COLORS.surfaceAlt : 'transparent',
                borderRadius: loading ? 6 : 0,
                animation: loading ? 'pulse 1.4s ease-in-out infinite' : 'none',
              }}>
                {loading ? '' : c.value}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: 11.5 }}>
                <span style={{ color: COLORS.inkFaint }}>{c.sub}</span>
                <span style={{ color: COLORS.inkMute }}>{c.trend}</span>
              </div>
            </div>
          ))}
        </div>

        <ActivityChart />

        {/* Recent issues */}
        <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.45} }`}</style>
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
            <Link href="/issues" style={{
              border: 0, background: 'transparent', color: COLORS.primary,
              fontSize: 12.5, fontWeight: 500, cursor: 'pointer', font: 'inherit',
              display: 'inline-flex', alignItems: 'center', gap: 5, textDecoration: 'none',
            }}>
              View all <Icons.ChevronRight size={14} />
            </Link>
          </header>
          {loading ? (
            <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} style={{
                  height: 40, borderRadius: 8, background: COLORS.surfaceAlt,
                  animation: 'pulse 1.4s ease-in-out infinite',
                  animationDelay: `${i * 0.1}s`,
                }} />
              ))}
            </div>
          ) : recent.length > 0 ? (
            <IssueTable issues={recent} onOpen={(id) => router.push(`/issues/${id}`)} compact />
          ) : (
            <div style={{ padding: '32px 20px', textAlign: 'center', color: COLORS.inkFaint, fontSize: 13 }}>
              No issues yet. <Link href="/create" style={{ color: COLORS.primary }}>Create the first one.</Link>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
