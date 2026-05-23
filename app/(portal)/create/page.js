'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Topbar } from '../../../components/topbar';
import { Icons } from '../../../components/icons';
import { COLORS } from '../../../lib/colors';
import { CATEGORIES, PRIORITY_META, STATUS_META } from '../../../lib/data';
import { useAuth } from '../../../components/auth-context';
import { fmtSize } from '../../../lib/utils';

function inputStyle(focused) {
  return {
    height: 42,
    padding: '0 14px',
    borderRadius: 8,
    font: 'inherit',
    fontSize: 14,
    border: `1px solid ${focused ? COLORS.primary : COLORS.border}`,
    background: COLORS.surface,
    color: COLORS.ink,
    outline: 'none',
    transition: 'border-color 0.12s, box-shadow 0.12s',
    boxShadow: focused
      ? `0 0 0 3px color-mix(in oklch, ${COLORS.primary} 12%, transparent)`
      : 'none',
  };
}

function btnPrimary(disabled = false) {
  return {
    appearance: 'none',
    cursor: disabled ? 'default' : 'pointer',
    height: 38,
    padding: '0 18px',
    border: 0,
    borderRadius: 8,
    background: disabled ? COLORS.disabledBg : COLORS.primary,
    color: 'white',
    fontSize: 13,
    fontWeight: 500,
    font: 'inherit',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  };
}

function btnSecondary() {
  return {
    appearance: 'none',
    cursor: 'pointer',
    height: 38,
    padding: '0 16px',
    border: `1px solid ${COLORS.border}`,
    background: COLORS.surface,
    color: COLORS.ink,
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 500,
    font: 'inherit',
  };
}

function Field({ label, required, helper, children }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span style={{ fontSize: 12.5, fontWeight: 500, color: COLORS.inkMute }}>
          {label} {required && <span style={{ color: COLORS.critical }}>*</span>}
        </span>
        {helper && <span style={{ fontSize: 11.5, color: COLORS.inkFaint }}>{helper}</span>}
      </div>
      {children}
    </label>
  );
}

function SelectField({ value, onChange, placeholder, options, focused, onFocus, onBlur }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onFocus={onFocus}
      onBlur={onBlur}
      style={{
        ...inputStyle(focused),
        appearance: 'none',
        cursor: 'pointer',
        paddingRight: 32,
        backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'><path fill='${encodeURIComponent(COLORS.inkMute)}' d='M0 0h10L5 6z'/></svg>")`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'right 14px center',
        color: value ? COLORS.ink : COLORS.inkFaint,
      }}
    >
      <option value="" disabled>{placeholder}</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

function PriorityPicker({ value, onChange }) {
  const opts = ['Low', 'Medium', 'High', 'Critical'];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
      {opts.map((o) => {
        const m = PRIORITY_META[o];
        const active = value === o;
        return (
          <button
            type="button"
            key={o}
            onClick={() => onChange(o)}
            style={{
              appearance: 'none',
              cursor: 'pointer',
              height: 42,
              font: 'inherit',
              fontSize: 12.5,
              border: active ? `1.5px solid ${m.dot}` : `1px solid ${COLORS.border}`,
              background: active ? `color-mix(in oklch, ${m.dot} 15%, var(--scp-mix-base))` : COLORS.surface,
              color: active ? `color-mix(in oklch, ${m.dot} 75%, var(--scp-mix-text))` : COLORS.ink,
              borderRadius: 8,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              fontWeight: active ? 500 : 400,
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: m.dot }} />
            {o}
          </button>
        );
      })}
    </div>
  );
}

function Dropzone({ onAdd }) {
  const [over, setOver] = useState(false);
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        [...e.dataTransfer.files].forEach((f) => onAdd(f.name, fmtSize(f.size)));
      }}
      onClick={() => onAdd(
        `screenshot-${Math.floor(Math.random() * 99)}.png`,
        `${(Math.random() * 2 + 0.3).toFixed(1)} MB`
      )}
      style={{
        border: `1.5px dashed ${over ? COLORS.primary : COLORS.borderStrong}`,
        background: over ? COLORS.primaryFaint : COLORS.surfaceAlt,
        borderRadius: 10,
        padding: '22px 18px',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8,
        transition: 'all 0.15s',
      }}
    >
      <Icons.Upload size={22} stroke={over ? COLORS.primary : COLORS.inkMute} />
      <div style={{ fontSize: 13, color: COLORS.ink, fontWeight: 500 }}>
        Drop files here, or <span style={{ color: COLORS.primary }}>browse</span>
      </div>
      <div style={{ fontSize: 11.5, color: COLORS.inkFaint }}>
        PNG, JPG, PDF, LOG, CSV — up to 25 MB each
      </div>
    </div>
  );
}

export default function CreatePage() {
  const router = useRouter();
  const { auth } = useAuth();
  const [title, setTitle]             = useState('');
  const [category, setCategory]       = useState('');
  const [priority, setPriority]       = useState('Medium');
  const [description, setDescription] = useState('');
  const [files, setFiles]             = useState([]);
  const [focused, setFocused]         = useState(null);
  const [submitting, setSubmitting]   = useState(false);
  const [createdId, setCreatedId]     = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiBtnActive, setAiBtnActive]   = useState(false);

  const generateDescription = async () => {
    if (aiGenerating || !title.trim()) return;
    setAiGenerating(true);
    setAiBtnActive(true);
    setDescription('');
    setTimeout(() => setAiBtnActive(false), 600);
    try {
      const res = await fetch('/api/issues/generate-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, category, priority, firm: auth?.firm }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? `HTTP ${res.status}`);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        setDescription((prev) => prev + decoder.decode(value, { stream: true }));
      }
    } catch (err) {
      setDescription(`Failed to generate: ${err.message}`);
    } finally {
      setAiGenerating(false);
    }
  };

  const titleRem = 120 - title.length;
  const canSubmit = title.trim().length > 4 && category && description.trim().length > 10 && !submitting;

  const addFile = (name, size) =>
    setFiles((fs) => [...fs, { name, size, id: Math.random().toString(36).slice(2) }]);
  const removeFile = (id) => setFiles((fs) => fs.filter((f) => f.id !== id));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch('/api/issues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, category, priority, description }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
      setCreatedId(data.id);
    } catch (err) {
      setSubmitError(err.message);
      setSubmitting(false);
    }
  };

  if (createdId) {
    return (
      <>
        <Topbar title="Create Issue" />
        <div style={{ padding: '64px 36px', display: 'flex', justifyContent: 'center' }}>
          <div style={{
            maxWidth: 480,
            background: COLORS.surface,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 12,
            padding: 36,
            textAlign: 'center',
          }}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%',
              margin: '0 auto 18px',
              background: STATUS_META['Resolved'].bg,
              color: STATUS_META['Resolved'].fg,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Icons.Check size={26} />
            </div>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: COLORS.ink, letterSpacing: '-0.015em' }}>
              Issue submitted
            </h2>
            <p style={{ margin: '8px 0 0', fontSize: 13.5, color: COLORS.inkMute, lineHeight: 1.55 }}>
              We've logged your issue as{' '}
              <span style={{ fontFamily: '"Geist Mono", monospace', color: COLORS.ink }}>{createdId}</span>.
              Our team typically picks up new issues within an hour.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 24 }}>
              <button onClick={() => router.push('/dashboard')} style={btnSecondary()}>
                Back to dashboard
              </button>
              <button onClick={() => router.push('/issues')} style={btnPrimary()}>
                View my issues
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{`
        @keyframes sparkle-spin {
          0%   { transform: rotate(0deg) scale(1); }
          40%  { transform: rotate(180deg) scale(1.3); }
          100% { transform: rotate(360deg) scale(1); }
        }
        @keyframes cursor-blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }
        .ai-gen-btn {
          appearance: none; border: 0; cursor: pointer;
          display: inline-flex; align-items: center; gap: 5px;
          height: 24px; padding: 0 10px; border-radius: 6px;
          font: inherit; font-size: 11.5px; font-weight: 500;
          background: linear-gradient(135deg, oklch(0.22 0.06 280), oklch(0.28 0.07 215));
          color: #fff; transition: opacity 0.15s;
        }
        .ai-gen-btn:hover:not(:disabled) { opacity: 0.85; }
        .ai-gen-btn:disabled { opacity: 0.5; cursor: default; }
        .ai-gen-icon.active { animation: sparkle-spin 0.55s ease-out; }
      `}</style>
      <Topbar title="Create Issue" />
      <div style={{
        padding: '24px 36px 48px',
        display: 'grid',
        gridTemplateColumns: '1fr 320px',
        gap: 24,
        maxWidth: 1200,
        margin: '0 auto',
        width: '100%',
      }}>
        <form
          onSubmit={handleSubmit}
          style={{
            background: COLORS.surface,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 12,
            padding: '24px 28px',
            display: 'flex',
            flexDirection: 'column',
            gap: 22,
          }}
        >
          {/* Title */}
          <Field label="Issue title" required helper={`${titleRem} characters left`}>
            <input
              value={title}
              maxLength={120}
              onChange={(e) => setTitle(e.target.value)}
              onFocus={() => setFocused('title')}
              onBlur={() => setFocused(null)}
              placeholder="Brief one-line summary of the issue"
              style={inputStyle(focused === 'title')}
            />
          </Field>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Field label="Category" required>
              <SelectField
                value={category}
                onChange={setCategory}
                placeholder="Select a category…"
                options={CATEGORIES}
                focused={focused === 'cat'}
                onFocus={() => setFocused('cat')}
                onBlur={() => setFocused(null)}
              />
            </Field>

            <Field label="Priority" required helper="How urgent is this for your team?">
              <PriorityPicker value={priority} onChange={setPriority} />
            </Field>
          </div>

          {/* Description */}
          <Field
            label="Description"
            required
            helper="Be as specific as possible — affected users, steps to reproduce, error messages."
          >
            <div style={{
              border: `1px solid ${focused === 'desc' ? COLORS.primary : COLORS.border}`,
              borderRadius: 8,
              background: COLORS.surface,
              overflow: 'hidden',
              transition: 'border-color 0.12s, box-shadow 0.12s',
              boxShadow: focused === 'desc'
                ? `0 0 0 3px color-mix(in oklch, ${COLORS.primary} 12%, transparent)`
                : 'none',
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                padding: '6px 8px',
                borderBottom: `1px solid ${COLORS.border}`,
                background: COLORS.surfaceAlt,
              }}>
                {[Icons.Bold, Icons.Italic, Icons.Link, Icons.List].map((I, i) => (
                  <button
                    key={i}
                    type="button"
                    style={{
                      appearance: 'none',
                      border: 0,
                      background: 'transparent',
                      cursor: 'pointer',
                      width: 28,
                      height: 28,
                      borderRadius: 5,
                      color: COLORS.inkMute,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'var(--scp-surface-hover)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <I size={14} />
                  </button>
                ))}
                <span style={{ width: 1, height: 16, background: COLORS.border, margin: '0 6px' }} />
                <span style={{ fontSize: 11, color: COLORS.inkFaint, padding: '0 4px' }}>Markdown supported</span>
                <span style={{ flex: 1 }} />
                <button
                  type="button"
                  className="ai-gen-btn"
                  onClick={generateDescription}
                  disabled={aiGenerating || title.trim().length <= 4}
                  title={title.trim().length <= 4 ? 'Add a title first' : 'Generate description with AI'}
                >
                  <span className={`ai-gen-icon${aiBtnActive ? ' active' : ''}`}>
                    <Icons.Sparkles size={12} />
                  </span>
                  {aiGenerating ? 'Generating…' : 'AI Draft'}
                </button>
              </div>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onFocus={() => setFocused('desc')}
                onBlur={() => setFocused(null)}
                placeholder={aiGenerating ? '' : 'Describe the issue in detail…'}
                readOnly={aiGenerating}
                rows={8}
                style={{
                  width: '100%',
                  border: 0,
                  outline: 'none',
                  font: 'inherit',
                  fontSize: 13.5,
                  padding: '14px 14px',
                  resize: 'vertical',
                  minHeight: 160,
                  color: COLORS.ink,
                  lineHeight: 1.6,
                  background: 'transparent',
                  caretColor: aiGenerating ? 'transparent' : COLORS.primary,
                }}
              />
            </div>
          </Field>

          {/* Attachments */}
          <Field label="Attachments" helper="Logs, screenshots, exports. Max 25 MB per file.">
            <Dropzone onAdd={addFile} />
            {files.length > 0 && (
              <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {files.map((f) => (
                  <div key={f.id} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 10px',
                    border: `1px solid ${COLORS.border}`,
                    borderRadius: 8,
                    background: COLORS.surfaceAlt,
                  }}>
                    <Icons.Paperclip size={15} stroke={COLORS.inkMute} />
                    <span style={{
                      flex: 1,
                      fontSize: 12.5,
                      color: COLORS.ink,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}>{f.name}</span>
                    <span style={{ fontSize: 11, color: COLORS.inkFaint, fontFamily: '"Geist Mono", monospace' }}>
                      {f.size}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFile(f.id)}
                      style={{
                        appearance: 'none',
                        border: 0,
                        background: 'transparent',
                        cursor: 'pointer',
                        color: COLORS.inkFaint,
                        padding: 4,
                        display: 'inline-flex',
                      }}
                    >
                      <Icons.X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Field>

          {/* Error */}
          {submitError && (
            <div style={{
              padding: '10px 14px', borderRadius: 8, fontSize: 12.5,
              background: 'color-mix(in oklch, oklch(0.58 0.16 25) 10%, var(--scp-mix-base))',
              color: 'oklch(0.48 0.14 25)',
              border: '1px solid color-mix(in oklch, oklch(0.58 0.16 25) 20%, transparent)',
            }}>
              {submitError}
            </div>
          )}

          {/* Actions */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 10,
            paddingTop: 16,
            borderTop: `1px solid ${COLORS.border}`,
            marginTop: 4,
          }}>
            <button type="button" onClick={() => router.push('/dashboard')} style={btnSecondary()}>
              Cancel
            </button>
            <button type="submit" disabled={!canSubmit} style={btnPrimary(!canSubmit)}>
              {submitting ? 'Submitting…' : 'Submit issue'}
            </button>
          </div>
        </form>

        {/* Side panel: tips */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{
            background: COLORS.surface,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 12,
            padding: '18px 18px 16px',
          }}>
            <h4 style={{ margin: 0, fontSize: 13, fontWeight: 600, color: COLORS.ink }}>What to expect</h4>
            <ol style={{
              margin: '12px 0 0',
              padding: 0,
              listStyle: 'none',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}>
              {[
                { t: 'Submitted',   s: "You'll get an email with the issue ID." },
                { t: 'Triaged',     s: 'A Scooper engineer is assigned, usually within an hour.' },
                { t: 'In progress', s: 'You can comment and add files on the issue page.' },
                { t: 'Resolved',    s: 'You confirm or reopen. Closed after 7 days of silence.' },
              ].map((step, i) => (
                <li key={i} style={{ display: 'flex', gap: 12 }}>
                  <span style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    flexShrink: 0,
                    background: COLORS.primaryFaint,
                    color: COLORS.primary,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                    fontWeight: 600,
                    fontFamily: '"Geist Mono", monospace',
                  }}>{i + 1}</span>
                  <div>
                    <div style={{ fontSize: 12.5, fontWeight: 500, color: COLORS.ink }}>{step.t}</div>
                    <div style={{ fontSize: 12, color: COLORS.inkMute, marginTop: 1, lineHeight: 1.4 }}>
                      {step.s}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div style={{
            background: COLORS.accentFaint,
            border: `1px solid color-mix(in oklch, ${COLORS.accent} 25%, var(--scp-mix-base))`,
            borderRadius: 12,
            padding: '14px 16px',
            fontSize: 12.5,
            color: COLORS.accentInk,
            lineHeight: 1.5,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, marginBottom: 4 }}>
              <Icons.Bell size={14} /> Critical and after-hours
            </div>
            Production-down or security issues — also page the on-call line at{' '}
            <span style={{ fontFamily: '"Geist Mono", monospace' }}>+1 (628) 555-0143</span>.
          </div>
        </aside>
      </div>
    </>
  );
}
