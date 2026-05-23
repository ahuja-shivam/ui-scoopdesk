// pages2.jsx — Create Issue + Issue Detail

// ── Create Issue ─────────────────────────────────────────────────────────
function CreatePage({ setRoute }) {
  const [title, setTitle] = React.useState('');
  const [category, setCategory] = React.useState('');
  const [priority, setPriority] = React.useState('Medium');
  const [description, setDescription] = React.useState('');
  const [files, setFiles] = React.useState([]);
  const [focused, setFocused] = React.useState(null);
  const [submitted, setSubmitted] = React.useState(false);

  const titleRem = 120 - title.length;
  const canSubmit = title.trim().length > 4 && category && description.trim().length > 10;

  const addFile = (name, size) => setFiles((fs) => [...fs, { name, size, id: Math.random().toString(36).slice(2) }]);
  const removeFile = (id) => setFiles((fs) => fs.filter((f) => f.id !== id));

  if (submitted) {
    return (
      <div style={{ padding: '64px 36px', display: 'flex', justifyContent: 'center' }}>
        <div style={{
          maxWidth: 480, background: COLORS.surface, border: `1px solid ${COLORS.border}`,
          borderRadius: 12, padding: 36, textAlign: 'center',
        }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%', margin: '0 auto 18px',
            background: 'oklch(0.95 0.04 155)', color: STATUS_META.Resolved.fg,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          }}><Icons.Check size={26} /></div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: COLORS.ink, letterSpacing: '-0.015em' }}>
            Issue submitted
          </h2>
          <p style={{ margin: '8px 0 0', fontSize: 13.5, color: COLORS.inkMute, lineHeight: 1.55 }}>
            We've logged your issue as <span style={{ fontFamily: '"Geist Mono", monospace', color: COLORS.ink }}>SCP-1043</span>.
            You'll receive an email confirmation and our team typically picks up new issues within an hour.
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 24 }}>
            <button onClick={() => setRoute({ page: 'dashboard' })} style={btnSecondary()}>Back to dashboard</button>
            <button onClick={() => setRoute({ page: 'issues' })}    style={btnPrimary()}>View my issues</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px 36px 48px', display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, maxWidth: 1200, margin: '0 auto', width: '100%' }}>
      <form onSubmit={(e) => { e.preventDefault(); if (canSubmit) setSubmitted(true); }} style={{
        background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12,
        padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 22,
      }}>
        {/* Title */}
        <Field label="Issue title" required helper={`${titleRem} characters left`}>
          <input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)}
            onFocus={() => setFocused('title')} onBlur={() => setFocused(null)}
            placeholder="Brief one-line summary of the issue"
            style={inputStyle(focused === 'title')} />
        </Field>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Field label="Category" required>
            <SelectField value={category} onChange={setCategory} placeholder="Select a category…"
                         options={CATEGORIES} focused={focused === 'cat'}
                         onFocus={() => setFocused('cat')} onBlur={() => setFocused(null)} />
          </Field>

          <Field label="Priority" required helper="How urgent is this for your team?">
            <PriorityPicker value={priority} onChange={setPriority} />
          </Field>
        </div>

        {/* Description */}
        <Field label="Description" required
               helper="Be as specific as possible — affected users, steps to reproduce, error messages.">
          <div style={{
            border: `1px solid ${focused === 'desc' ? COLORS.primary : COLORS.border}`,
            borderRadius: 8, background: COLORS.surface, overflow: 'hidden',
            transition: 'border-color 0.12s, box-shadow 0.12s',
            boxShadow: focused === 'desc' ? `0 0 0 3px color-mix(in oklch, ${COLORS.primary} 12%, transparent)` : 'none',
          }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 2, padding: '6px 8px',
              borderBottom: `1px solid ${COLORS.border}`, background: 'oklch(0.985 0.003 230)',
            }}>
              {[Icons.Bold, Icons.Italic, Icons.Link, Icons.List].map((I, i) => (
                <button key={i} type="button" style={{
                  appearance: 'none', border: 0, background: 'transparent', cursor: 'pointer',
                  width: 28, height: 28, borderRadius: 5, color: COLORS.inkMute,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'oklch(0.95 0.005 230)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                ><I size={14} /></button>
              ))}
              <span style={{ width: 1, height: 16, background: COLORS.border, margin: '0 6px' }} />
              <span style={{ fontSize: 11, color: COLORS.inkFaint, padding: '0 4px' }}>Markdown supported</span>
            </div>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)}
              onFocus={() => setFocused('desc')} onBlur={() => setFocused(null)}
              placeholder="Describe the issue in detail…"
              rows={8}
              style={{
                width: '100%', border: 0, outline: 'none', font: 'inherit', fontSize: 13.5,
                padding: '14px 14px', resize: 'vertical', minHeight: 160, color: COLORS.ink,
                lineHeight: 1.6, background: 'transparent',
              }} />
          </div>
        </Field>

        {/* Attachments */}
        <Field label="Attachments" helper="Logs, screenshots, exports. Max 25 MB per file.">
          <Dropzone onAdd={addFile} />
          {files.length > 0 && (
            <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {files.map((f) => (
                <div key={f.id} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '8px 10px', border: `1px solid ${COLORS.border}`,
                  borderRadius: 8, background: 'oklch(0.985 0.003 230)',
                }}>
                  <Icons.Paperclip size={15} stroke={COLORS.inkMute} />
                  <span style={{ flex: 1, fontSize: 12.5, color: COLORS.ink, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.name}</span>
                  <span style={{ fontSize: 11, color: COLORS.inkFaint, fontFamily: '"Geist Mono", monospace' }}>{f.size}</span>
                  <button type="button" onClick={() => removeFile(f.id)} style={{
                    appearance: 'none', border: 0, background: 'transparent', cursor: 'pointer',
                    color: COLORS.inkFaint, padding: 4, display: 'inline-flex',
                  }}><Icons.X size={13} /></button>
                </div>
              ))}
            </div>
          )}
        </Field>

        {/* Actions */}
        <div style={{
          display: 'flex', justifyContent: 'flex-end', gap: 10,
          paddingTop: 16, borderTop: `1px solid ${COLORS.border}`, marginTop: 4,
        }}>
          <button type="button" onClick={() => setRoute({ page: 'dashboard' })} style={btnSecondary()}>Cancel</button>
          <button type="submit" disabled={!canSubmit} style={btnPrimary(!canSubmit)}>
            Submit issue
          </button>
        </div>
      </form>

      {/* Side panel: tips */}
      <aside style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{
          background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12,
          padding: '18px 18px 16px',
        }}>
          <h4 style={{ margin: 0, fontSize: 13, fontWeight: 600, color: COLORS.ink }}>What to expect</h4>
          <ol style={{ margin: '12px 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { t: 'Submitted', s: 'You\'ll get an email with the issue ID.' },
              { t: 'Triaged',   s: 'A Scooper engineer is assigned, usually within an hour.' },
              { t: 'In progress', s: 'You can comment and add files on the issue page.' },
              { t: 'Resolved',    s: 'You confirm or reopen. Closed after 7 days of silence.' },
            ].map((step, i) => (
              <li key={i} style={{ display: 'flex', gap: 12 }}>
                <span style={{
                  width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
                  background: COLORS.primaryFaint, color: COLORS.primary,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 600, fontFamily: '"Geist Mono", monospace',
                }}>{i + 1}</span>
                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 500, color: COLORS.ink }}>{step.t}</div>
                  <div style={{ fontSize: 12, color: COLORS.inkMute, marginTop: 1, lineHeight: 1.4 }}>{step.s}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div style={{
          background: 'oklch(0.97 0.02 70)', border: `1px solid color-mix(in oklch, ${COLORS.accent} 25%, white)`,
          borderRadius: 12, padding: '14px 16px', fontSize: 12.5, color: 'oklch(0.32 0.06 70)',
          lineHeight: 1.5,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, marginBottom: 4 }}>
            <Icons.Bell size={14} /> Critical and after-hours
          </div>
          Production-down or security issues — also page the on-call line at <span style={{ fontFamily: '"Geist Mono", monospace' }}>+1 (628) 555-0143</span>.
        </div>
      </aside>
    </div>
  );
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
    <select value={value} onChange={(e) => onChange(e.target.value)} onFocus={onFocus} onBlur={onBlur}
      style={{
        ...inputStyle(focused), appearance: 'none', cursor: 'pointer',
        paddingRight: 32,
        backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'><path fill='${encodeURIComponent(COLORS.inkMute)}' d='M0 0h10L5 6z'/></svg>")`,
        backgroundRepeat: 'no-repeat', backgroundPosition: 'right 14px center',
        color: value ? COLORS.ink : COLORS.inkFaint,
      }}>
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
          <button type="button" key={o} onClick={() => onChange(o)} style={{
            appearance: 'none', cursor: 'pointer', height: 42, font: 'inherit', fontSize: 12.5,
            border: active ? `1.5px solid ${m.dot}` : `1px solid ${COLORS.border}`,
            background: active ? `color-mix(in oklch, ${m.dot} 12%, white)` : COLORS.surface,
            color: active ? `color-mix(in oklch, ${m.dot} 70%, black)` : COLORS.ink,
            borderRadius: 8, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            fontWeight: active ? 500 : 400,
          }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: m.dot }} />
            {o}
          </button>
        );
      })}
    </div>
  );
}

function Dropzone({ onAdd }) {
  const [over, setOver] = React.useState(false);
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false);
        [...e.dataTransfer.files].forEach((f) => onAdd(f.name, fmtSize(f.size)));
      }}
      onClick={() => onAdd(`screenshot-${Math.floor(Math.random()*99)}.png`, `${(Math.random() * 2 + 0.3).toFixed(1)} MB`)}
      style={{
        border: `1.5px dashed ${over ? COLORS.primary : COLORS.borderStrong}`,
        background: over ? COLORS.primaryFaint : 'oklch(0.985 0.003 230)',
        borderRadius: 10, padding: '22px 18px', cursor: 'pointer',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
        transition: 'all 0.15s',
      }}>
      <Icons.Upload size={22} stroke={over ? COLORS.primary : COLORS.inkMute} />
      <div style={{ fontSize: 13, color: COLORS.ink, fontWeight: 500 }}>
        Drop files here, or <span style={{ color: COLORS.primary }}>browse</span>
      </div>
      <div style={{ fontSize: 11.5, color: COLORS.inkFaint }}>PNG, JPG, PDF, LOG, CSV — up to 25 MB each</div>
    </div>
  );
}

function fmtSize(b) {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1024 / 1024).toFixed(1)} MB`;
}

function btnPrimary(disabled = false) {
  return {
    appearance: 'none', cursor: disabled ? 'default' : 'pointer',
    height: 38, padding: '0 18px', border: 0, borderRadius: 8,
    background: disabled ? 'oklch(0.85 0.012 230)' : COLORS.primary,
    color: 'white', fontSize: 13, fontWeight: 500, font: 'inherit',
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
  };
}
function btnSecondary() {
  return {
    appearance: 'none', cursor: 'pointer', height: 38, padding: '0 16px',
    border: `1px solid ${COLORS.border}`, background: COLORS.surface, color: COLORS.ink,
    borderRadius: 8, fontSize: 13, fontWeight: 500, font: 'inherit',
  };
}

// ── Issue Detail ─────────────────────────────────────────────────────────
function DetailPage({ id, setRoute }) {
  const issue = ISSUES.find((i) => i.id === id) || ISSUES[0];
  const activity = ACTIVITY[issue.id] || generateActivity(issue);

  const [comment, setComment] = React.useState('');
  const [localActivity, setLocalActivity] = React.useState(activity);
  const [focused, setFocused] = React.useState(false);

  const post = () => {
    if (!comment.trim()) return;
    setLocalActivity([...localActivity, {
      type: 'comment', ts: new Date().toISOString(), actor: 'You', text: comment,
    }]);
    setComment('');
  };

  return (
    <div style={{ padding: '24px 36px 48px', display: 'grid', gridTemplateColumns: '1fr 360px', gap: 22, maxWidth: 1280, margin: '0 auto', width: '100%' }}>
      {/* Main */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
        {/* Header card */}
        <div style={{
          background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12,
          padding: '22px 24px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, marginBottom: 10 }}>
            <span style={{ fontFamily: '"Geist Mono", monospace', color: COLORS.inkMute, padding: '2px 7px', background: 'oklch(0.96 0.004 230)', borderRadius: 4 }}>
              {issue.id}
            </span>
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
              background: `color-mix(in oklch, ${PRIORITY_META[issue.priority].dot} 12%, white)`,
              color: `color-mix(in oklch, ${PRIORITY_META[issue.priority].dot} 70%, black)`,
            }}>
              <span style={{ width: 5, height: 5, borderRadius: '50%', background: PRIORITY_META[issue.priority].dot }} />
              {issue.priority} priority
            </span>
            <span style={{ fontSize: 12, color: COLORS.inkMute, marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Icons.Clock size={13} /> Updated {fmtDate(issue.updated, { relative: true })}
            </span>
          </div>
        </div>

        {/* Description */}
        <div style={{
          background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12,
          padding: '20px 24px',
        }}>
          <h3 style={sectionTitleSty}>Description</h3>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.65, color: COLORS.ink, whiteSpace: 'pre-wrap' }}>
            {issue.description}
          </p>
        </div>

        {/* Activity timeline */}
        <div style={{
          background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12,
          padding: '20px 24px',
        }}>
          <h3 style={sectionTitleSty}>Activity</h3>
          <ol style={{ margin: '6px 0 0', padding: 0, listStyle: 'none', position: 'relative' }}>
            <span style={{
              position: 'absolute', left: 13, top: 12, bottom: 12, width: 1,
              background: COLORS.border,
            }} />
            {localActivity.map((e, i) => (
              <ActivityItem key={i} entry={e} />
            ))}
          </ol>

          {/* Reply box */}
          <div style={{
            marginTop: 18, padding: 14, border: `1px solid ${focused ? COLORS.primary : COLORS.border}`,
            borderRadius: 10, background: 'oklch(0.985 0.003 230)',
            boxShadow: focused ? `0 0 0 3px color-mix(in oklch, ${COLORS.primary} 12%, transparent)` : 'none',
            transition: 'border-color 0.12s, box-shadow 0.12s',
          }}>
            <div style={{ display: 'flex', gap: 12 }}>
              <Avatar name="You" size={28} />
              <textarea value={comment} onChange={(e) => setComment(e.target.value)}
                onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
                placeholder="Add a comment or reply to the team…"
                style={{
                  flex: 1, border: 0, outline: 'none', resize: 'vertical', minHeight: 64,
                  background: 'transparent', font: 'inherit', fontSize: 13.5, color: COLORS.ink, lineHeight: 1.5,
                }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
              <div style={{ display: 'flex', gap: 4 }}>
                {[Icons.Paperclip, Icons.Bold, Icons.Italic].map((I, i) => (
                  <button key={i} style={{
                    appearance: 'none', border: 0, background: 'transparent', cursor: 'pointer',
                    width: 26, height: 26, borderRadius: 5, color: COLORS.inkMute,
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  }}><I size={13} /></button>
                ))}
              </div>
              <button onClick={post} disabled={!comment.trim()} style={{
                ...btnPrimary(!comment.trim()), height: 32, padding: '0 14px', fontSize: 12.5,
              }}>
                <Icons.Send size={13} /> Post reply
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Side panel */}
      <aside style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{
          background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 18,
        }}>
          <h4 style={sidePanelTitleSty}>Details</h4>
          <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '12px 14px', fontSize: 12.5 }}>
            <DT>Assigned to</DT>
            <DD>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                <Avatar name={issue.agent} size={22} />
                {issue.agent}
              </span>
            </DD>
            <DT>Category</DT>      <DD>{issue.category}</DD>
            <DT>Priority</DT>      <DD><PriorityChip value={issue.priority} /></DD>
            <DT>Status</DT>        <DD><StatusBadge value={issue.status} /></DD>
            <DT>Created</DT>       <DD>{fmtDateTime(issue.created)}</DD>
            <DT>Last update</DT>   <DD>{fmtDate(issue.updated, { relative: true })}</DD>
            <DT>Reporter</DT>      <DD>Jordan Hale</DD>
          </dl>
        </div>

        <div style={{
          background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 18,
        }}>
          <h4 style={sidePanelTitleSty}>Status history</h4>
          <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {statusHistory(localActivity).map((h, i) => (
              <li key={i} style={{ display: 'flex', gap: 10, fontSize: 12 }}>
                <span style={{
                  width: 8, height: 8, borderRadius: '50%', marginTop: 5,
                  background: STATUS_META[h.status].fg, flexShrink: 0,
                }} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                    <span style={{ color: COLORS.ink, fontWeight: 500 }}>{h.status}</span>
                    <span style={{ color: COLORS.inkFaint, fontSize: 11, fontFamily: '"Geist Mono", monospace' }}>{fmtDate(h.ts, { relative: true })}</span>
                  </div>
                  <div style={{ color: COLORS.inkMute, marginTop: 1, lineHeight: 1.4 }}>by {h.actor}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div style={{
          background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 18,
        }}>
          <h4 style={sidePanelTitleSty}>Attachments</h4>
          {issue.id === 'SCP-1042' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {[
                { name: 'wg-output.txt', size: '3.2 KB' },
                { name: 'network-trace.pcap', size: '128 KB' },
              ].map((f) => (
                <div key={f.name} style={{
                  display: 'flex', alignItems: 'center', gap: 8, padding: '7px 10px',
                  border: `1px solid ${COLORS.border}`, borderRadius: 7, fontSize: 12,
                }}>
                  <Icons.Paperclip size={13} stroke={COLORS.inkMute} />
                  <span style={{ flex: 1, color: COLORS.ink, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.name}</span>
                  <span style={{ color: COLORS.inkFaint, fontFamily: '"Geist Mono", monospace' }}>{f.size}</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: 12, color: COLORS.inkFaint, padding: '4px 0' }}>No attachments.</div>
          )}
        </div>
      </aside>
    </div>
  );
}

const sectionTitleSty = {
  margin: '0 0 14px', fontSize: 13, fontWeight: 600, color: COLORS.inkMute,
  letterSpacing: '0.04em', textTransform: 'uppercase',
};
const sidePanelTitleSty = {
  margin: '0 0 14px', fontSize: 11.5, fontWeight: 600, color: COLORS.inkMute,
  letterSpacing: '0.06em', textTransform: 'uppercase',
};
const DT = ({ children }) => <dt style={{ color: COLORS.inkFaint }}>{children}</dt>;
const DD = ({ children }) => <dd style={{ margin: 0, color: COLORS.ink }}>{children}</dd>;

function ActivityItem({ entry }) {
  if (entry.type === 'comment') {
    const isYou = entry.actor === 'You';
    return (
      <li style={{ display: 'flex', gap: 14, padding: '8px 0 16px', position: 'relative' }}>
        <Avatar name={entry.actor} size={28} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 13, fontWeight: 500, color: COLORS.ink }}>{entry.actor}</span>
            {!isYou && <span style={{
              fontSize: 10.5, padding: '1px 6px', borderRadius: 4,
              background: COLORS.primaryFaint, color: COLORS.primary, fontWeight: 500, letterSpacing: '0.03em',
            }}>SCOOPER</span>}
            <span style={{ fontSize: 11.5, color: COLORS.inkFaint, fontFamily: '"Geist Mono", monospace', marginLeft: 'auto' }}>
              {fmtDateTime(entry.ts)}
            </span>
          </div>
          <div style={{
            background: isYou ? 'oklch(0.97 0.018 215)' : 'oklch(0.985 0.003 230)',
            border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: '11px 14px',
            fontSize: 13.5, color: COLORS.ink, lineHeight: 1.55,
          }}>{entry.text}</div>
        </div>
      </li>
    );
  }
  // event row
  return (
    <li style={{ display: 'flex', gap: 14, padding: '6px 0 6px', alignItems: 'center', position: 'relative' }}>
      <span style={{
        width: 28, height: 28, borderRadius: '50%', background: 'oklch(0.96 0.005 230)',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        color: COLORS.inkMute, flexShrink: 0, border: `1px solid ${COLORS.border}`,
      }}>
        {entry.type === 'status' ? <Icons.Tag size={12} />
         : entry.type === 'assigned' ? <Icons.User size={12} />
         : entry.type === 'priority' ? <Icons.Bell size={12} />
         : <Icons.Plus size={12} />}
      </span>
      <div style={{ flex: 1, fontSize: 12.5, color: COLORS.inkMute, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
        <span>
          {entry.type === 'created'  && <><b style={{ color: COLORS.ink, fontWeight: 500 }}>{entry.actor}</b> created the issue.</>}
          {entry.type === 'status'   && <><b style={{ color: COLORS.ink, fontWeight: 500 }}>{entry.actor}</b> changed status to <StatusBadge value={entry.to} /></>}
          {entry.type === 'assigned' && <><b style={{ color: COLORS.ink, fontWeight: 500 }}>{entry.actor}</b> assigned this to <b style={{ color: COLORS.ink, fontWeight: 500 }}>{entry.to}</b>.</>}
          {entry.type === 'priority' && <><b style={{ color: COLORS.ink, fontWeight: 500 }}>{entry.actor}</b> raised priority from {entry.from} to <PriorityChip value={entry.to} /></>}
        </span>
        <span style={{ color: COLORS.inkFaint, fontFamily: '"Geist Mono", monospace', fontSize: 11.5, flexShrink: 0 }}>
          {fmtDateTime(entry.ts)}
        </span>
      </div>
    </li>
  );
}

// Fallback activity for any issue without a hand-written one
function generateActivity(issue) {
  const created = issue.created;
  const out = [
    { type: 'created', ts: created, actor: 'You', text: 'Issue created.' },
  ];
  if (issue.agent !== 'Unassigned') {
    out.push({ type: 'assigned', ts: addH(created, 1), actor: 'Triage Bot', to: issue.agent });
  }
  if (issue.status !== 'Open') {
    out.push({ type: 'status', ts: addH(created, 2), actor: issue.agent, from: 'Open', to: issue.status === 'Resolved' || issue.status === 'Closed' ? 'In Progress' : issue.status });
  }
  if (issue.status === 'Resolved' || issue.status === 'Closed') {
    out.push({ type: 'comment', ts: issue.updated, actor: issue.agent, text: 'Resolved on our side. Please confirm at your convenience and I\'ll close this out.' });
    out.push({ type: 'status', ts: issue.updated, actor: issue.agent, from: 'In Progress', to: issue.status });
  }
  return out;
}
function addH(iso, h) {
  const d = new Date(iso);
  d.setHours(d.getHours() + h);
  return d.toISOString();
}

function statusHistory(activity) {
  const hist = [{ status: 'Open', actor: activity[0]?.actor || 'You', ts: activity[0]?.ts }];
  activity.forEach((e) => {
    if (e.type === 'status') hist.push({ status: e.to, actor: e.actor, ts: e.ts });
  });
  return hist;
}

Object.assign(window, { CreatePage, DetailPage });
