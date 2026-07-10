'use client';

import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../../../components/auth-context';
import { Topbar } from '../../../../components/topbar';
import { Icons } from '../../../../components/icons';
import { StatusBadge, PriorityChip, Avatar } from '../../../../components/primitives';
import { COLORS } from '../../../../lib/colors';
import { PRIORITY_META, STATUS_META } from '../../../../lib/data';

const RichEditor = dynamic(
  () => import('../../../../components/rich-editor').then((m) => m.RichEditor),
  { ssr: false, loading: () => <div style={{ height: 160, background: 'var(--scp-surface-alt)' }} /> },
);
import { fmtDate, fmtDateTime, fmtSize } from '../../../../lib/utils';

const sectionTitleSty = {
  margin: '0 0 14px',
  fontSize: 13,
  fontWeight: 600,
  color: COLORS.inkMute,
  letterSpacing: '0.04em',
  textTransform: 'uppercase',
};

const sidePanelTitleSty = {
  margin: '0 0 14px',
  fontSize: 11.5,
  fontWeight: 600,
  color: COLORS.inkMute,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
};

function DT({ children }) { return <dt style={{ color: COLORS.inkFaint }}>{children}</dt>; }
function DD({ children }) { return <dd style={{ margin: 0, color: COLORS.ink }}>{children}</dd>; }

function CommentItem({ entry, isYou }) {
  return (
    <li style={{ display: 'flex', gap: 14, padding: '8px 0 16px', position: 'relative' }}>
      <Avatar name={isYou ? 'You' : entry.actor} size={28} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4 }}>
          <span style={{ fontSize: 13, fontWeight: 500, color: COLORS.ink }}>
            {isYou ? 'You' : entry.actor}
          </span>
          {!isYou && (
            <span style={{
              fontSize: 10.5, padding: '1px 6px', borderRadius: 4,
              background: COLORS.primaryFaint, color: COLORS.primary,
              fontWeight: 500, letterSpacing: '0.03em',
            }}>SCOOPER</span>
          )}
          <span style={{ fontSize: 11.5, color: COLORS.inkFaint, fontFamily: '"Geist Mono", monospace', marginLeft: 'auto' }}>
            {fmtDateTime(entry.ts)}
          </span>
        </div>
        <div
          className="prose-desc"
          style={{
            background: isYou ? COLORS.surfaceYou : COLORS.surfaceAlt,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 10,
            padding: '11px 14px',
            fontSize: 13.5,
          }}
          dangerouslySetInnerHTML={{ __html: entry.text }}
        />
      </div>
    </li>
  );
}

function btnPrimary(disabled = false) {
  return {
    appearance: 'none', cursor: disabled ? 'default' : 'pointer',
    height: 38, padding: '0 18px', border: 0, borderRadius: 8,
    background: disabled ? COLORS.disabledBg : COLORS.primary,
    color: 'white', fontSize: 13, fontWeight: 500, font: 'inherit',
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
  };
}

function LoadingSkeleton() {
  return (
    <div style={{ padding: '24px 36px 48px', display: 'grid', gridTemplateColumns: '1fr 360px', gap: 22 }}>
      {[260, 120, 320].map((h, i) => (
        <div key={i} style={{
          height: h, borderRadius: 12,
          background: COLORS.surfaceAlt,
          animation: 'pulse 1.4s ease-in-out infinite',
          animationDelay: `${i * 0.1}s`,
          gridColumn: i === 2 ? 2 : 1,
          gridRow: i === 2 ? '1 / 3' : 'auto',
        }} />
      ))}
    </div>
  );
}

export default function DetailPage() {
  const params = useParams();
  const rawId  = params.id; // e.g. "SCP-288"
  const { auth } = useAuth();

  const [issue, setIssue]         = useState(null);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [comments, setComments]   = useState([]);
  const [comment, setComment]     = useState('');
  const [commentFiles, setCommentFiles] = useState([]);
  const commentFileInputRef = useRef(null);
  const [posting, setPosting]         = useState(false);
  const [postError, setPostError]     = useState(null);
  const [focused, setFocused]         = useState(false);
  const [summary, setSummary]         = useState(null); // null | 'loading' | 'streaming' | 'done' | 'error'
  const [summaryText, setSummaryText] = useState('');
  const [btnActive, setBtnActive]     = useState(false);

  const [editing, setEditing]         = useState(false);
  const [editPriority, setEditPriority] = useState('');
  const [editDesc, setEditDesc]       = useState('');
  const [saving, setSaving]           = useState(false);
  const [saveError, setSaveError]     = useState(null);
  const [editAiGenerating, setEditAiGenerating] = useState(false);
  const [editAiBtnActive, setEditAiBtnActive]   = useState(false);
  const editEditorRef = useRef(null);

  const canEdit = issue && issue.status === 'Open' && issue.agent === 'Unassigned';

  const startEdit = () => {
    setEditPriority(issue.priority);
    setEditDesc(issue.descriptionMd ?? '');
    setSaveError(null);
    setEditing(true);
  };

  const cancelEdit = () => { setEditing(false); setSaveError(null); setEditAiGenerating(false); };

  const generateEditDescription = async () => {
    if (editAiGenerating) return;
    setEditAiGenerating(true);
    setEditAiBtnActive(true);
    setTimeout(() => setEditAiBtnActive(false), 600);
    try {
      const res = await fetch('/api/issues/generate-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: issue.title, category: issue.category, priority: editPriority, firm: issue.client }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? `HTTP ${res.status}`);
      }
      let text = '';
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
      }
      const html = text.trim().split(/\n\n+/).map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
      editEditorRef.current?.setHTML(html);
    } catch (err) {
      editEditorRef.current?.setHTML(`<p>Failed to generate: ${err.message}</p>`);
    } finally {
      setEditAiGenerating(false);
    }
  };

  const saveEdit = async () => {
    setSaving(true);
    setSaveError(null);
    const htmlContent = editEditorRef.current?.getHTML() ?? editDesc;
    try {
      const res = await fetch(`/api/issues/${issue.fiberyId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priority: editPriority, description: htmlContent }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? `HTTP ${res.status}`);
      }
      // Refresh issue data
      const updated = await fetch(`/api/issues/${rawId}`).then((r) => r.json());
      setIssue(updated);
      setEditing(false);
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (!rawId) return;
    setLoading(true);
    fetch(`/api/issues/${rawId}`)
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then((data) => {
        setIssue(data);
        setComments(data.comments ?? []);
        setLoading(false);
      })
      .catch((e) => { setError(e.message); setLoading(false); });
  }, [rawId]);

  const MAX_FILE_SIZE = 25 * 1024 * 1024;

  const addCommentFile = (file) => {
    if (file.size > MAX_FILE_SIZE) {
      setPostError(`${file.name} exceeds 25 MB and was skipped.`);
      return;
    }
    setCommentFiles((fs) => [...fs, { file, name: file.name, size: fmtSize(file.size), id: Math.random().toString(36).slice(2) }]);
  };
  const removeCommentFile = (id) => setCommentFiles((fs) => fs.filter((f) => f.id !== id));

  const post = async () => {
    if ((!comment.trim() && commentFiles.length === 0) || posting || !issue) return;
    setPosting(true);
    setPostError(null);
    try {
      const formData = new FormData();
      formData.append('text', comment.trim());
      commentFiles.forEach((f) => formData.append('files', f.file));

      const res = await fetch(`/api/issues/${issue.fiberyId}/comments`, {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        const newComment = await res.json();
        setComments((prev) => [...prev, newComment]);
        setComment('');
        setCommentFiles([]);
      } else {
        const body = await res.json().catch(() => ({}));
        setPostError(body.error ?? `Failed to post (${res.status})`);
      }
    } catch (err) {
      setPostError(err.message ?? 'Network error');
    } finally {
      setPosting(false);
    }
  };

  const generateSummary = async () => {
    if (summary === 'loading' || summary === 'streaming') return;
    setBtnActive(true);
    setSummary('loading');
    setSummaryText('');
    setTimeout(() => setBtnActive(false), 600);
    try {
      const res = await fetch(`/api/issues/${issue.fiberyId}/summary`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: issue.title,
          description: issue.description,
          comments,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? `HTTP ${res.status}`);
      }
      setSummary('streaming');
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        setSummaryText((prev) => prev + decoder.decode(value, { stream: true }));
      }
      setSummary('done');
    } catch (err) {
      setSummaryText(err.message);
      setSummary('error');
    }
  };

  const breadcrumb = (
    <>
      <Link href="/issues" style={{ color: COLORS.inkMute, textDecoration: 'none' }}>My Issues</Link>
      <Icons.ChevronRight size={12} stroke={COLORS.inkFaint} />
      <span>{rawId}</span>
    </>
  );

  if (loading) {
    return (
      <>
        <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.45} }`}</style>
        <Topbar title={rawId} breadcrumb={breadcrumb} />
        <LoadingSkeleton />
      </>
    );
  }

  if (error || !issue) {
    return (
      <>
        <Topbar title={rawId} breadcrumb={breadcrumb} />
        <div style={{ padding: '64px 36px', textAlign: 'center' }}>
          <div style={{ fontSize: 14, fontWeight: 500, color: COLORS.ink, marginBottom: 4 }}>
            Issue not found
          </div>
          <div style={{ fontSize: 12.5, color: COLORS.inkFaint }}>{error}</div>
        </div>
      </>
    );
  }

  const priorityMeta = PRIORITY_META[issue.priority] ?? PRIORITY_META.Medium;

  const isGenerating = summary === 'loading' || summary === 'streaming';

  return (
    <>
      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.45} }

        @keyframes sparkle-spin {
          0%   { transform: rotate(0deg) scale(1); }
          40%  { transform: rotate(180deg) scale(1.3); }
          100% { transform: rotate(360deg) scale(1); }
        }

        @keyframes summary-in {
          from { opacity: 0; transform: translateY(-10px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }

        @keyframes shimmer-sweep {
          0%   { background-position: -400px 0; }
          100% { background-position: 400px 0; }
        }

        @keyframes cursor-blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }

        @keyframes border-aurora {
          0%   { background-position: 0% 50%; }
          50%  { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        @keyframes orb-pulse {
          0%, 100% { transform: scale(1);   opacity: 0.6; }
          50%       { transform: scale(1.4); opacity: 1; }
        }

        .ai-btn {
          appearance: none; border: 0; cursor: pointer;
          display: inline-flex; align-items: center; gap: 6px;
          height: 30px; padding: 0 12px; border-radius: 7px;
          font: inherit; font-size: 12px; font-weight: 500;
          background: linear-gradient(135deg, oklch(0.22 0.06 280), oklch(0.28 0.07 215));
          color: #fff;
          transition: opacity 0.15s, box-shadow 0.15s;
        }
        .ai-btn:hover:not(:disabled) {
          opacity: 0.88;
          box-shadow: 0 0 0 3px oklch(0.65 0.18 280 / 0.25);
        }
        .ai-btn:disabled { opacity: 0.55; cursor: default; }
        .ai-btn-icon { display: flex; align-items: center; }
        .ai-btn-icon.active { animation: sparkle-spin 0.55s ease-out; }

        .prose-desc { font-size: 14px; line-height: 1.7; color: ${COLORS.ink}; }
        .prose-desc p  { margin: 0 0 10px; }
        .prose-desc p:last-child { margin-bottom: 0; }
        .prose-desc h1, .prose-desc h2, .prose-desc h3, .prose-desc h4 {
          margin: 16px 0 6px; font-weight: 600; color: ${COLORS.ink};
        }
        .prose-desc h1 { font-size: 18px; }
        .prose-desc h2 { font-size: 16px; }
        .prose-desc h3 { font-size: 14px; }
        .prose-desc ul, .prose-desc ol { margin: 0 0 10px; padding-left: 20px; }
        .prose-desc li { margin-bottom: 4px; }
        .prose-desc code {
          font-family: "Geist Mono", monospace; font-size: 12.5px;
          background: ${COLORS.surfaceCode}; padding: 1px 5px; border-radius: 4px;
        }
        .prose-desc pre {
          background: ${COLORS.surfaceCode}; border-radius: 8px; padding: 12px 14px;
          overflow-x: auto; margin: 0 0 10px;
        }
        .prose-desc pre code { background: none; padding: 0; font-size: 12.5px; }
        .prose-desc a { color: ${COLORS.primary}; text-decoration: none; }
        .prose-desc a:hover { text-decoration: underline; }
        .prose-desc blockquote {
          margin: 0 0 10px; padding: 8px 14px;
          border-left: 3px solid ${COLORS.border}; color: ${COLORS.inkMute};
        }
        .prose-desc hr { border: none; border-top: 1px solid ${COLORS.border}; margin: 14px 0; }
        .prose-desc strong { font-weight: 600; }
        .prose-desc img {
          max-width: 100%; height: auto; border-radius: 8px;
          border: 1px solid ${COLORS.border}; margin: 6px 0; display: block;
        }
        .prose-desc div { margin: 0; }
      `}</style>

      <Topbar title={issue.id} breadcrumb={breadcrumb} />
      <div style={{
        padding: '24px 36px 48px',
        display: 'grid',
        gridTemplateColumns: '1fr 360px',
        gap: 22,
        maxWidth: 1280,
        margin: '0 auto',
        width: '100%',
      }}>
        {/* Main */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>

          {/* Header card */}
          <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: '22px 24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, marginBottom: 10 }}>
              <span style={{
                fontFamily: '"Geist Mono", monospace', color: COLORS.inkMute,
                padding: '2px 7px', background: COLORS.surfaceCode, borderRadius: 4,
              }}>{issue.id}</span>
              <span style={{ color: COLORS.inkFaint }}>·</span>
              <span style={{ color: COLORS.inkMute }}>{issue.category}</span>
            </div>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 500, letterSpacing: '-0.015em', color: COLORS.ink, lineHeight: 1.3 }}>
              {issue.title}
            </h2>
            <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap', alignItems: 'center' }}>
              <StatusBadge value={issue.status} />
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '3px 9px', borderRadius: 6, fontSize: 11.5, fontWeight: 500,
                background: `color-mix(in oklch, ${priorityMeta.dot} 15%, var(--scp-mix-base))`,
                color: `color-mix(in oklch, ${priorityMeta.dot} 75%, var(--scp-mix-text))`,
              }}>
                <span style={{ width: 5, height: 5, borderRadius: '50%', background: priorityMeta.dot }} />
                {issue.priority} priority
              </span>
              <span style={{ fontSize: 12, color: COLORS.inkMute, marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Icons.Clock size={13} /> Updated {fmtDate(issue.updated, { relative: true })}
              </span>
              <button
                className="ai-btn"
                onClick={generateSummary}
                disabled={isGenerating}
              >
                <span className={`ai-btn-icon${btnActive ? ' active' : ''}`}>
                  <Icons.Sparkles size={13} />
                </span>
                {isGenerating ? 'Generating…' : 'AI Summary'}
              </button>
              {canEdit && !editing && (
                <button
                  onClick={startEdit}
                  style={{
                    appearance: 'none', border: `1px solid ${COLORS.border}`,
                    background: COLORS.surface, color: COLORS.ink,
                    height: 30, padding: '0 12px', borderRadius: 7,
                    font: 'inherit', fontSize: 12, fontWeight: 500, cursor: 'pointer',
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                  }}
                >
                  <Icons.Pencil size={13} /> Edit issue
                </button>
              )}
            </div>
          </div>

          {/* AI Summary card */}
          {summary && (
            <div style={{ animation: 'summary-in 0.35s cubic-bezier(0.16,1,0.3,1) both' }}>
              {/* Gradient border wrapper */}
              <div style={{
                borderRadius: 14,
                padding: 1.5,
                background: isGenerating
                  ? 'linear-gradient(270deg, oklch(0.6 0.22 280), oklch(0.62 0.2 215), oklch(0.68 0.18 180), oklch(0.62 0.2 215), oklch(0.6 0.22 280))'
                  : summary === 'error'
                    ? 'oklch(0.72 0.18 25)'
                    : 'linear-gradient(135deg, oklch(0.6 0.2 280), oklch(0.65 0.18 215), oklch(0.7 0.14 180))',
                backgroundSize: isGenerating ? '400% 400%' : '100%',
                animation: isGenerating ? 'border-aurora 2.5s ease infinite' : 'none',
              }}>
                <div style={{
                  background: COLORS.surface,
                  borderRadius: 12,
                  padding: '18px 22px',
                }}>
                  {/* Header row */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                    <div style={{
                      width: 26, height: 26, borderRadius: 7, flexShrink: 0,
                      background: 'linear-gradient(135deg, oklch(0.55 0.22 280), oklch(0.62 0.2 215))',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#fff',
                    }}>
                      <Icons.Sparkles size={13} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: COLORS.inkMute, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                      AI Summary
                    </span>
                    {summary === 'done' && (
                      <span style={{
                        marginLeft: 'auto', fontSize: 10.5, color: COLORS.inkFaint,
                        display: 'inline-flex', alignItems: 'center', gap: 4,
                      }}>
                        Powered by Amazon Bedrock
                      </span>
                    )}
                    {summary === 'error' && (
                      <span style={{ marginLeft: 'auto', fontSize: 11.5, color: 'oklch(0.52 0.18 25)' }}>
                        Failed to generate
                      </span>
                    )}
                    {isGenerating && (
                      <div style={{ marginLeft: 'auto', display: 'flex', gap: 5, alignItems: 'center' }}>
                        {[0, 1, 2].map((i) => (
                          <span key={i} style={{
                            width: 6, height: 6, borderRadius: '50%',
                            background: 'linear-gradient(135deg, oklch(0.6 0.22 280), oklch(0.65 0.18 215))',
                            animation: `orb-pulse 1.1s ease-in-out ${i * 0.18}s infinite`,
                            display: 'inline-block',
                          }} />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Loading shimmer */}
                  {summary === 'loading' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {[100, 85, 65].map((w, i) => (
                        <div key={i} style={{
                          height: 13, borderRadius: 6, width: `${w}%`,
                          background: `linear-gradient(90deg, ${COLORS.surfaceAlt} 25%, oklch(0.94 0.01 230) 50%, ${COLORS.surfaceAlt} 75%)`,
                          backgroundSize: '400px 100%',
                          animation: `shimmer-sweep 1.6s linear ${i * 0.12}s infinite`,
                        }} />
                      ))}
                    </div>
                  )}

                  {/* Streaming / done text */}
                  {(summary === 'streaming' || summary === 'done' || summary === 'error') && (
                    <p style={{
                      margin: 0, fontSize: 14, lineHeight: 1.7,
                      color: summary === 'error' ? 'oklch(0.45 0.15 25)' : COLORS.ink,
                      whiteSpace: 'pre-wrap',
                    }}>
                      {summaryText}
                      {summary === 'streaming' && (
                        <span style={{
                          display: 'inline-block', width: 2, height: '1em',
                          background: 'oklch(0.6 0.22 280)',
                          verticalAlign: 'text-bottom', marginLeft: 1,
                          borderRadius: 1,
                          animation: 'cursor-blink 0.8s ease-in-out infinite',
                        }} />
                      )}
                    </p>
                  )}

                  {/* Regenerate link */}
                  {(summary === 'done' || summary === 'error') && (
                    <button onClick={generateSummary} style={{
                      appearance: 'none', border: 0, background: 'none', cursor: 'pointer',
                      marginTop: 12, padding: 0,
                      fontSize: 11.5, color: COLORS.inkFaint,
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      font: 'inherit',
                    }}>
                      <Icons.Sparkles size={11} /> Regenerate
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Edit panel */}
          {editing && (
            <div style={{ background: COLORS.surface, border: `1.5px solid ${COLORS.primary}`, borderRadius: 12, padding: '20px 24px', boxShadow: `0 0 0 3px color-mix(in oklch, ${COLORS.primary} 10%, transparent)` }}>
              <h3 style={{ ...sectionTitleSty, marginBottom: 18 }}>Edit issue</h3>

              {/* Priority */}
              <div style={{ marginBottom: 18 }}>
                <div style={{ fontSize: 12, fontWeight: 500, color: COLORS.inkMute, marginBottom: 8 }}>Priority</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['Low', 'Medium', 'High', 'Critical'].map((p) => {
                    const dot = { Low: '#22c55e', Medium: '#f59e0b', High: '#f97316', Critical: '#ef4444' }[p];
                    const active = editPriority === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setEditPriority(p)}
                        style={{
                          appearance: 'none', cursor: 'pointer', height: 34, padding: '0 14px',
                          font: 'inherit', fontSize: 12.5,
                          border: active ? `1.5px solid ${dot}` : `1px solid ${COLORS.border}`,
                          background: active ? `color-mix(in oklch, ${dot} 12%, var(--scp-mix-base))` : COLORS.surface,
                          color: active ? `color-mix(in oklch, ${dot} 75%, var(--scp-mix-text))` : COLORS.ink,
                          borderRadius: 7,
                          display: 'inline-flex', alignItems: 'center', gap: 6,
                          fontWeight: active ? 500 : 400,
                        }}
                      >
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: dot }} />
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Description */}
              <div style={{ marginBottom: 18 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div style={{ fontSize: 12, fontWeight: 500, color: COLORS.inkMute }}>
                    Description <span style={{ fontWeight: 400, color: COLORS.inkFaint }}>(Markdown)</span>
                  </div>
                  <button
                    type="button"
                    className="ai-btn"
                    onClick={generateEditDescription}
                    disabled={editAiGenerating}
                    style={{ height: 26, padding: '0 10px', fontSize: 11.5 }}
                  >
                    <span className={`ai-btn-icon${editAiBtnActive ? ' active' : ''}`}>
                      <Icons.Sparkles size={11} />
                    </span>
                    {editAiGenerating ? 'Generating…' : 'AI Draft'}
                  </button>
                </div>
                <div style={{ border: `1px solid ${COLORS.border}`, borderRadius: 8, overflow: 'hidden' }}>
                  <RichEditor
                    ref={editEditorRef}
                    defaultValue={issue.description}
                    onChange={setEditDesc}
                    placeholder="Describe the issue in detail…"
                    minHeight={160}
                  />
                </div>
              </div>

              {saveError && (
                <div style={{ marginBottom: 14, padding: '9px 13px', background: '#fff0f0', border: '1px solid #fca5a5', borderRadius: 7, fontSize: 12.5, color: '#c00' }}>
                  {saveError}
                </div>
              )}

              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  onClick={saveEdit}
                  disabled={saving}
                  style={{
                    appearance: 'none', border: 0, cursor: saving ? 'default' : 'pointer',
                    height: 36, padding: '0 18px', borderRadius: 8,
                    background: saving ? COLORS.surfaceAlt : COLORS.primary,
                    color: saving ? COLORS.inkMute : 'white',
                    font: 'inherit', fontSize: 13, fontWeight: 500,
                  }}
                >
                  {saving ? 'Saving…' : 'Save changes'}
                </button>
                <button
                  onClick={cancelEdit}
                  disabled={saving}
                  style={{
                    appearance: 'none', border: `1px solid ${COLORS.border}`,
                    background: COLORS.surface, color: COLORS.ink,
                    cursor: 'pointer', height: 36, padding: '0 16px', borderRadius: 8,
                    font: 'inherit', fontSize: 13, fontWeight: 500,
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Description */}
          <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: '20px 24px' }}>
            <h3 style={sectionTitleSty}>Description</h3>
            {issue.description ? (
              <div
                className="prose-desc"
                dangerouslySetInnerHTML={{ __html: issue.description }}
              />
            ) : (
              <p style={{ margin: 0, fontSize: 13.5, color: COLORS.inkFaint, fontStyle: 'italic' }}>
                No description provided.
              </p>
            )}
          </div>

          {/* Comments */}
          <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: '20px 24px' }}>
            <h3 style={sectionTitleSty}>Comments {comments.length > 0 && `(${comments.length})`}</h3>

            {comments.length > 0 ? (
              <ol style={{ margin: '6px 0 0', padding: 0, listStyle: 'none', position: 'relative' }}>
                <span style={{ position: 'absolute', left: 13, top: 12, bottom: 12, width: 1, background: COLORS.border }} />
                {comments.map((c) => {
                  // Detect portal-user comments by the "<strong>Name:</strong> " prefix written by addComment
                  const authorMatch = c.text.match(/^<p>\s*<strong>(.+?):<\/strong>\s*/i);
                  const isYou = authorMatch
                    ? authorMatch[1] === (auth?.name ?? 'Portal User')
                    : false;
                  const displayText = authorMatch ? c.text.replace(authorMatch[0], '<p>') : c.text;
                  return (
                    <CommentItem
                      key={c.id}
                      entry={{ ...c, text: displayText, actor: authorMatch?.[1] ?? c.actor }}
                      isYou={isYou}
                    />
                  );
                })}
              </ol>
            ) : (
              <p style={{ margin: '0 0 16px', fontSize: 13, color: COLORS.inkFaint }}>
                No comments yet. Start the conversation below.
              </p>
            )}

            {/* Reply box */}
            <div style={{
              marginTop: comments.length > 0 ? 18 : 0,
              padding: 14,
              border: `1px solid ${focused ? COLORS.primary : COLORS.border}`,
              borderRadius: 10,
              background: COLORS.surfaceAlt,
              boxShadow: focused ? `0 0 0 3px color-mix(in oklch, ${COLORS.primary} 12%, transparent)` : 'none',
              transition: 'border-color 0.12s, box-shadow 0.12s',
            }}>
              <div style={{ display: 'flex', gap: 12 }}>
                <Avatar name="You" size={28} />
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) post(); }}
                  placeholder="Add a comment or reply to the team…"
                  style={{
                    flex: 1, border: 0, outline: 'none', resize: 'vertical',
                    minHeight: 64, background: 'transparent', font: 'inherit',
                    fontSize: 13.5, color: COLORS.ink, lineHeight: 1.5,
                  }}
                />
              </div>

              {commentFiles.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 10 }}>
                  {commentFiles.map((f) => (
                    <div key={f.id} style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      padding: '6px 8px', border: `1px solid ${COLORS.border}`,
                      borderRadius: 6, background: COLORS.surface,
                    }}>
                      <Icons.Paperclip size={13} stroke={COLORS.inkMute} />
                      <span style={{ flex: 1, fontSize: 12, color: COLORS.ink, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {f.name}
                      </span>
                      <span style={{ fontSize: 11, color: COLORS.inkFaint, fontFamily: '"Geist Mono", monospace' }}>
                        {f.size}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeCommentFile(f.id)}
                        style={{ appearance: 'none', border: 0, background: 'transparent', cursor: 'pointer', color: COLORS.inkFaint, padding: 2, display: 'inline-flex' }}
                      >
                        <Icons.X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                <div style={{ display: 'flex', gap: 4 }}>
                  <input
                    ref={commentFileInputRef}
                    type="file"
                    multiple
                    accept=".png,.jpg,.jpeg,.pdf,.log,.csv,image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      [...e.target.files].forEach(addCommentFile);
                      e.target.value = '';
                    }}
                  />
                  {[
                    { I: Icons.Paperclip, onClick: () => commentFileInputRef.current?.click() },
                    { I: Icons.Bold },
                    { I: Icons.Italic },
                  ].map(({ I, onClick }, i) => (
                    <button key={i} type="button" onClick={onClick} style={{
                      appearance: 'none', border: 0, background: 'transparent', cursor: 'pointer',
                      width: 26, height: 26, borderRadius: 5, color: COLORS.inkMute,
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    }}><I size={13} /></button>
                  ))}
                </div>
                <button
                  onClick={post}
                  disabled={(!comment.trim() && commentFiles.length === 0) || posting}
                  style={{ ...btnPrimary((!comment.trim() && commentFiles.length === 0) || posting), height: 32, padding: '0 14px', fontSize: 12.5 }}
                >
                  <Icons.Send size={13} /> {posting ? 'Posting…' : 'Post reply'}
                </button>
              </div>
              {postError && (
                <div style={{ marginTop: 8, fontSize: 12.5, color: 'oklch(0.52 0.16 25)' }}>
                  {postError}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Side panel */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 18 }}>
            <h4 style={sidePanelTitleSty}>Details</h4>
            <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '12px 14px', fontSize: 12.5 }}>
              <DT>Assigned to</DT>
              <DD>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                  <Avatar name={issue.agent} size={22} />
                  {issue.agent}
                </span>
              </DD>
              <DT>Project</DT>       <DD>{issue.category}</DD>
              <DT>Priority</DT>      <DD><PriorityChip value={issue.priority} /></DD>
              <DT>Status</DT>        <DD><StatusBadge value={issue.status} /></DD>
              <DT>Created</DT>       <DD>{fmtDateTime(issue.created)}</DD>
              <DT>Last update</DT>   <DD>{fmtDate(issue.updated, { relative: true })}</DD>
              {issue.client && <><DT>Client</DT><DD>{issue.client}</DD></>}
              <DT>Reporter</DT>      <DD>{auth?.name ?? 'You'}</DD>
            </dl>
          </div>

          <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 18 }}>
            <h4 style={sidePanelTitleSty}>Status history</h4>
            <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { status: 'Open', actor: auth?.name ?? 'You', ts: issue.created },
                ...(issue.status !== 'Open'
                  ? [{ status: issue.status, actor: issue.agent, ts: issue.updated }]
                  : []),
              ].map((h, i) => (
                <li key={i} style={{ display: 'flex', gap: 10, fontSize: 12 }}>
                  <span style={{
                    width: 8, height: 8, borderRadius: '50%', marginTop: 5,
                    background: STATUS_META[h.status]?.fg ?? COLORS.inkFaint,
                    flexShrink: 0,
                  }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                      <span style={{ color: COLORS.ink, fontWeight: 500 }}>{h.status}</span>
                      <span style={{ color: COLORS.inkFaint, fontSize: 11, fontFamily: '"Geist Mono", monospace' }}>
                        {fmtDate(h.ts, { relative: true })}
                      </span>
                    </div>
                    <div style={{ color: COLORS.inkMute, marginTop: 1, lineHeight: 1.4 }}>by {h.actor}</div>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 18 }}>
            <h4 style={sidePanelTitleSty}>Attachments</h4>
            {issue.attachments?.length ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
                {issue.attachments.map((f) => (
                  <a
                    key={f.id}
                    href={`/api/issues/${issue.fiberyId}/attachments/${f.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      fontSize: 12, color: COLORS.ink, textDecoration: 'none',
                    }}
                  >
                    <Icons.Paperclip size={13} stroke={COLORS.inkMute} />
                    <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {f.name}
                    </span>
                    <span style={{ fontSize: 11, color: COLORS.inkFaint, fontFamily: '"Geist Mono", monospace' }}>
                      {fmtSize(f.size)}
                    </span>
                  </a>
                ))}
              </div>
            ) : (
              <div style={{ fontSize: 12, color: COLORS.inkFaint, padding: '4px 0' }}>
                No attachments.
              </div>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
