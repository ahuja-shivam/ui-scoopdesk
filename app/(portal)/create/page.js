'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { Topbar } from '../../../components/topbar';
import { Icons } from '../../../components/icons';
import { COLORS } from '../../../lib/colors';
import { CATEGORIES, PRIORITY_META, STATUS_META } from '../../../lib/data';
import { useAuth } from '../../../components/auth-context';
import { fmtSize } from '../../../lib/utils';

const RichEditor = dynamic(
  () => import('../../../components/rich-editor').then((m) => m.RichEditor),
  { ssr: false, loading: () => <div style={{ height: 220, borderRadius: '0 0 8px 8px', background: COLORS.surfaceAlt }} /> },
);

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
        [...e.dataTransfer.files].forEach(onAdd);
      }}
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
      <input
        type="file"
        multiple
        accept=".png,.jpg,.jpeg,.pdf,.log,.csv,image/*"
        style={{ display: 'none' }}
        onChange={(e) => {
          [...e.target.files].forEach(onAdd);
          e.target.value = '';
        }}
      />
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
  const [aiTitleGenerating, setAiTitleGenerating] = useState(false);
  const [aiTitleBtnActive, setAiTitleBtnActive]   = useState(false);
  const editorRef = useRef(null);

  const generateDescription = async () => {
    if (aiGenerating || !title.trim()) return;
    setAiGenerating(true);
    setAiBtnActive(true);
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
      let text = '';
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
      }
      // Convert plain text to HTML paragraphs and push into Quill
      const html = text.trim().split(/\n\n+/).map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
      editorRef.current?.setHTML(html);
    } catch (err) {
      editorRef.current?.setHTML(`<p>Failed to generate: ${err.message}</p>`);
    } finally {
      setAiGenerating(false);
    }
  };

  const generateTitle = async () => {
    const plainDescription = description.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (aiTitleGenerating || plainDescription.length <= 10) return;
    setAiTitleGenerating(true);
    setAiTitleBtnActive(true);
    setTimeout(() => setAiTitleBtnActive(false), 600);
    try {
      const res = await fetch('/api/issues/generate-title', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: plainDescription, category, priority, firm: auth?.firm }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
      setTitle((data.title ?? '').slice(0, 120));
    } catch (err) {
      setSubmitError(`Failed to generate title: ${err.message}`);
    } finally {
      setAiTitleGenerating(false);
    }
  };

  const titleRem = 120 - title.length;
  const descText = description.replace(/<[^>]+>/g, '').trim();
  const canSubmit = title.trim().length > 4 && category && descText.length > 10 && !submitting;

  const MAX_FILE_SIZE = 25 * 1024 * 1024;

  const addFile = (file) => {
    if (file.size > MAX_FILE_SIZE) {
      setSubmitError(`${file.name} exceeds 25 MB and was skipped.`);
      return;
    }
    setFiles((fs) => [...fs, { file, name: file.name, size: fmtSize(file.size), id: Math.random().toString(36).slice(2) }]);
  };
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

      if (files.length) {
        const formData = new FormData();
        files.forEach((f) => formData.append('files', f.file));
        try {
          const uploadRes = await fetch(`/api/issues/${data.fiberyId}/attachments`, {
            method: 'POST',
            body: formData,
          });
          if (!uploadRes.ok) {
            const body = await uploadRes.json().catch(() => ({}));
            console.error('Attachment upload failed:', body.error);
          }
        } catch (uploadErr) {
          console.error('Attachment upload failed:', uploadErr.message);
        }
      }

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
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ fontSize: 12.5, fontWeight: 500, color: COLORS.inkMute }}>
                Issue title <span style={{ color: COLORS.critical }}>*</span>
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 11.5, color: COLORS.inkFaint }}>{titleRem} characters left</span>
                <button
                  type="button"
                  className="ai-gen-btn"
                  onClick={generateTitle}
                  disabled={aiTitleGenerating || descText.length <= 10}
                  title={descText.length <= 10 ? 'Add a description first' : 'Generate title with AI'}
                >
                  <span className={`ai-gen-icon${aiTitleBtnActive ? ' active' : ''}`}>
                    <Icons.Sparkles size={12} />
                  </span>
                  {aiTitleGenerating ? 'Generating…' : 'AI Draft'}
                </button>
              </div>
            </div>
            <input
              value={title}
              maxLength={120}
              onChange={(e) => setTitle(e.target.value)}
              onFocus={() => setFocused('title')}
              onBlur={() => setFocused(null)}
              placeholder="Brief one-line summary of the issue"
              style={inputStyle(focused === 'title')}
            />
          </div>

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
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ fontSize: 12.5, fontWeight: 500, color: COLORS.inkMute }}>
                Description <span style={{ color: COLORS.critical }}>*</span>
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 11.5, color: COLORS.inkFaint }}>
                  Be as specific as possible — affected users, steps to reproduce, error messages.
                </span>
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
            </div>
            <div style={{
              border: `1px solid ${COLORS.border}`,
              borderRadius: 8,
              overflow: 'hidden',
              background: COLORS.surface,
            }}>
              <RichEditor
                ref={editorRef}
                placeholder="Describe the issue in detail…"
                onChange={setDescription}
                minHeight={180}
              />
            </div>
          </div>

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
