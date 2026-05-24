'use client';

import { useState, useEffect, useCallback } from 'react';
import { COLORS } from '../../lib/colors';
import { Logo } from '../../components/logo';

function Row({ children }) {
  return <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>{children}</div>;
}

function Field({ label, type = 'text', value, onChange, placeholder }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 5, flex: 1, minWidth: 180 }}>
      <span style={{ fontSize: 12, fontWeight: 500, color: COLORS.inkMute }}>{label}</span>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        style={{ height: 38, padding: '0 12px', borderRadius: 8, font: 'inherit', fontSize: 13.5, border: `1px solid ${COLORS.border}`, background: COLORS.surface, color: COLORS.ink, outline: 'none' }} />
    </label>
  );
}

function Btn({ children, onClick, variant = 'primary', disabled }) {
  const bg = variant === 'danger' ? '#dc2626' : variant === 'ghost' ? COLORS.surfaceAlt : COLORS.primary;
  return (
    <button onClick={onClick} disabled={disabled}
      style={{ height: 38, padding: '0 16px', border: 0, borderRadius: 8, font: 'inherit', fontSize: 13.5, fontWeight: 500, cursor: disabled ? 'default' : 'pointer', background: disabled ? COLORS.surfaceAlt : bg, color: disabled ? COLORS.inkFaint : 'white', transition: 'opacity 0.1s', whiteSpace: 'nowrap' }}>
      {children}
    </button>
  );
}

export default function AdminPage() {
  const [secret, setSecret]       = useState('');
  const [authed, setAuthed]       = useState(false);
  const [secretInput, setSecretInput] = useState('');

  const [data, setData]             = useState({ invites: [], users: [] });
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');
  const [success, setSuccess]       = useState('');
  const [inviteUrl, setInviteUrl]   = useState('');

  const [clients, setClients]       = useState([]);
  const [clientsLoading, setClientsLoading] = useState(false);

  const [email, setEmail]           = useState('');
  const [name, setName]             = useState('');
  const [selectedClient, setSelectedClient] = useState('');
  const [sending, setSending]       = useState(false);

  const [editingUser, setEditingUser]   = useState(null); // { id, email, fiberyClient, superuser }
  const [editClient, setEditClient]     = useState('');
  const [editSuperuser, setEditSuperuser] = useState(false);
  const [editSaving, setEditSaving]     = useState(false);

  const headers = useCallback(() => ({
    'Content-Type': 'application/json',
    'x-admin-secret': secret,
  }), [secret]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/invite', { headers: headers() });
      if (res.status === 403) { setAuthed(false); setError('Wrong admin secret.'); return; }
      setData(await res.json());
    } catch { setError('Failed to load data.'); }
    finally { setLoading(false); }
  }, [headers]);

  const loadClients = useCallback(async () => {
    setClientsLoading(true);
    try {
      const res = await fetch('/api/admin/projects', { headers: headers() });
      const body = await res.json();
      if (res.ok) {
        setClients(body);
      } else {
        setError(`Could not load projects: ${body.error ?? res.status}`);
      }
    } catch (e) {
      setError(`Could not load projects: ${e.message}`);
    } finally {
      setClientsLoading(false);
    }
  }, [headers]);

  useEffect(() => {
    if (authed) { load(); loadClients(); }
  }, [authed, load, loadClients]);

  const login = (e) => {
    e.preventDefault();
    setSecret(secretInput);
    setAuthed(true);
  };

  const SUPERUSER_VALUE = '__superuser__';
  const isSuperuser = selectedClient === SUPERUSER_VALUE;

  const sendInvite = async (e) => {
    e.preventDefault();
    if (!selectedClient) { setError('Please select a client.'); return; }
    setSending(true);
    setError('');
    setSuccess('');
    setInviteUrl('');
    try {
      const res = await fetch('/api/admin/invite', {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({
          email,
          name,
          firm:         isSuperuser ? 'Scooper' : selectedClient,
          fiberyClient: isSuperuser ? null : selectedClient,
          superuser:    isSuperuser,
        }),
      });
      const d = await res.json();
      if (!res.ok) { setError(d.error || 'Failed to send invite'); return; }
      setSuccess(`Invite created for ${email}${isSuperuser ? ' as superuser (all projects)' : ` for project "${selectedClient}"`}`);
      setInviteUrl(d.inviteUrl || '');
      setEmail(''); setName(''); setSelectedClient('');
      load();
    } catch { setError('Something went wrong.'); }
    finally { setSending(false); }
  };

  const revoke = async (userId, userEmail) => {
    if (!confirm(`Revoke access for ${userEmail}? This cannot be undone.`)) return;
    try {
      await fetch('/api/admin/revoke', { method: 'POST', headers: headers(), body: JSON.stringify({ userId, email: userEmail }) });
      load();
    } catch { setError('Failed to revoke.'); }
  };

  const openEditUser = (u) => {
    setEditingUser(u);
    setEditClient(u.fiberyClient || '');
    setEditSuperuser(u.superuser || false);
  };

  const saveUserEdit = async () => {
    if (!editingUser) return;
    setEditSaving(true);
    setError('');
    try {
      const res = await fetch('/api/admin/update-user', {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({
          userId: editingUser.id,
          fiberyClient: editSuperuser ? null : editClient,
          superuser: editSuperuser,
        }),
      });
      const d = await res.json();
      if (!res.ok) { setError(d.error || 'Failed to update user'); return; }
      setEditingUser(null);
      load();
    } catch { setError('Failed to update user.'); }
    finally { setEditSaving(false); }
  };

  const card = { background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: '24px 24px 20px' };
  const th = { textAlign: 'left', padding: '10px 14px', fontSize: 11.5, fontWeight: 500, color: COLORS.inkMute, letterSpacing: '0.04em', textTransform: 'uppercase', borderBottom: `1px solid ${COLORS.border}` };
  const td = { padding: '11px 14px', fontSize: 13, borderBottom: `1px solid ${COLORS.border}`, color: COLORS.ink };

  if (!authed) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: COLORS.bg }}>
      <div style={{ ...card, width: '100%', maxWidth: 360 }}>
        <div style={{ marginBottom: 24 }}><Logo color={COLORS.primary} size={26} /></div>
        <h1 style={{ margin: '0 0 6px', fontSize: 20, fontWeight: 600, color: COLORS.ink }}>Admin access</h1>
        <p style={{ margin: '0 0 24px', fontSize: 13.5, color: COLORS.inkMute }}>Enter the admin secret to continue.</p>
        <form onSubmit={login} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input type="password" value={secretInput} onChange={(e) => setSecretInput(e.target.value)} placeholder="Admin secret"
            style={{ height: 42, padding: '0 14px', borderRadius: 8, font: 'inherit', fontSize: 14, border: `1px solid ${COLORS.border}`, background: COLORS.surface, color: COLORS.ink, outline: 'none' }} />
          <button type="submit" style={{ height: 42, border: 0, borderRadius: 8, background: COLORS.primary, color: 'white', fontSize: 14, fontWeight: 500, font: 'inherit', cursor: 'pointer' }}>
            Continue
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: COLORS.bg, padding: '32px 40px', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Logo color={COLORS.primary} size={26} />
          <span style={{ fontSize: 18, fontWeight: 600, color: COLORS.ink }}>Admin</span>
        </div>
        <button onClick={load} style={{ appearance: 'none', border: `1px solid ${COLORS.border}`, background: COLORS.surface, color: COLORS.ink, padding: '6px 14px', borderRadius: 7, font: 'inherit', fontSize: 12.5, cursor: 'pointer' }}>
          Refresh
        </button>
      </div>

      {error   && <div style={{ padding: '12px 16px', background: '#fff0f0', border: '1px solid #ffa0a0', borderRadius: 8, color: '#c00', fontSize: 13.5 }}>{error}</div>}
      {success && (
        <div style={{ padding: '14px 16px', background: '#f0fff4', border: '1px solid #86efac', borderRadius: 8, color: '#15803d', fontSize: 13.5, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div>{success}</div>
          {inviteUrl && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, fontWeight: 500 }}>Invite link:</span>
              <code style={{ flex: 1, fontSize: 12, background: '#dcfce7', padding: '4px 10px', borderRadius: 6, wordBreak: 'break-all', color: '#166534' }}>
                {inviteUrl}
              </code>
              <button
                onClick={() => { navigator.clipboard.writeText(inviteUrl); }}
                style={{ appearance: 'none', border: '1px solid #86efac', background: 'white', color: '#15803d', padding: '4px 12px', borderRadius: 6, fontSize: 12, fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap' }}
              >
                Copy link
              </button>
            </div>
          )}
        </div>
      )}

      {/* Send invite */}
      <div style={card}>
        <h2 style={{ margin: '0 0 20px', fontSize: 16, fontWeight: 600, color: COLORS.ink }}>Send invite</h2>
        <form onSubmit={sendInvite} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Row>
            <Field label="Email *" type="email" value={email} onChange={setEmail} placeholder="client@company.com" />
            <Field label="Name (optional)" value={name} onChange={setName} placeholder="Jordan Hale" />
            <label style={{ display: 'flex', flexDirection: 'column', gap: 5, flex: 1, minWidth: 200 }}>
              <span style={{ fontSize: 12, fontWeight: 500, color: COLORS.inkMute }}>Project * (from Fibery)</span>
              <select
                value={selectedClient}
                onChange={(e) => setSelectedClient(e.target.value)}
                required
                style={{
                  height: 38, padding: '0 10px', borderRadius: 8, font: 'inherit', fontSize: 13.5,
                  border: `1px solid ${COLORS.border}`, background: COLORS.surface, color: selectedClient ? COLORS.ink : COLORS.inkFaint,
                  outline: 'none', cursor: 'pointer',
                }}
              >
                <option value="">{clientsLoading ? 'Loading projects…' : '— Select access level —'}</option>
                <option value="__superuser__">⭐ Superuser — all projects</option>
                <optgroup label="Single project">
                  {clients.map((c) => (
                    <option key={c.id ?? c.name} value={c.name}>{c.name}</option>
                  ))}
                </optgroup>
              </select>
            </label>
          </Row>
          <div>
            <Btn disabled={sending || !selectedClient}>{sending ? 'Sending…' : 'Send invite email'}</Btn>
          </div>
        </form>
      </div>

      {/* Active users */}
      <div style={card}>
        <h2 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 600, color: COLORS.ink }}>
          Active users ({data.users.length})
        </h2>
        {loading ? (
          <div style={{ color: COLORS.inkMute, fontSize: 13.5 }}>Loading…</div>
        ) : data.users.length === 0 ? (
          <div style={{ color: COLORS.inkFaint, fontSize: 13.5 }}>No active users yet.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead><tr style={{ background: COLORS.surfaceAlt }}>
                <th style={th}>Name</th><th style={th}>Email</th><th style={th}>Client</th><th style={th}>Joined</th><th style={{ ...th, textAlign: 'right' }}>Actions</th>
              </tr></thead>
              <tbody>
                {data.users.map((u) => (
                  <tr key={u.id}>
                    <td style={td}>{u.name || '—'}</td>
                    <td style={td}>{u.email}</td>
                    <td style={td}>
                      {u.superuser
                        ? <span style={{ fontSize: 11.5, fontWeight: 600, padding: '2px 7px', borderRadius: 4, background: '#fef9c3', color: '#854d0e' }}>⭐ Superuser</span>
                        : (u.fiberyClient || u.firm || '—')}
                    </td>
                    <td style={{ ...td, color: COLORS.inkMute }}>{new Date(u.joinedAt).toLocaleDateString()}</td>
                    <td style={{ ...td, textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                        <button onClick={() => openEditUser(u)}
                          style={{ appearance: 'none', border: `1px solid ${COLORS.border}`, background: 'transparent', color: COLORS.ink, padding: '4px 10px', borderRadius: 6, font: 'inherit', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>
                          Edit
                        </button>
                        <button onClick={() => revoke(u.id, u.email)}
                          style={{ appearance: 'none', border: `1px solid #fca5a5`, background: 'transparent', color: '#dc2626', padding: '4px 10px', borderRadius: 6, font: 'inherit', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>
                          Revoke
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pending invites */}
      <div style={card}>
        <h2 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 600, color: COLORS.ink }}>
          Pending invites ({data.invites.filter((i) => !i.accepted).length})
        </h2>
        {data.invites.filter((i) => !i.accepted).length === 0 ? (
          <div style={{ color: COLORS.inkFaint, fontSize: 13.5 }}>No pending invites.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead><tr style={{ background: COLORS.surfaceAlt }}>
                <th style={th}>Email</th><th style={th}>Company</th><th style={th}>Invited</th>
              </tr></thead>
              <tbody>
                {data.invites.filter((i) => !i.accepted).map((i) => (
                  <tr key={i.id}>
                    <td style={td}>{i.email}</td>
                    <td style={td}>{i.fibery_client || i.firm || '—'}</td>
                    <td style={{ ...td, color: COLORS.inkMute }}>{new Date(i.invited_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit user modal */}
      {editingUser && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}
          onClick={(e) => { if (e.target === e.currentTarget) setEditingUser(null); }}>
          <div style={{ ...card, width: '100%', maxWidth: 440, margin: 24 }}>
            <h3 style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 600, color: COLORS.ink }}>Edit user access</h3>
            <p style={{ margin: '0 0 20px', fontSize: 13, color: COLORS.inkMute }}>{editingUser.email}</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <label style={{ display: 'flex', align: 'center', gap: 10, cursor: 'pointer' }}>
                <input type="checkbox" checked={editSuperuser} onChange={(e) => setEditSuperuser(e.target.checked)} />
                <span style={{ fontSize: 13.5 }}>⭐ Superuser — access to all clients</span>
              </label>

              {!editSuperuser && (
                <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <span style={{ fontSize: 12, fontWeight: 500, color: COLORS.inkMute }}>Project (from Fibery)</span>
                  <select
                    value={editClient}
                    onChange={(e) => setEditClient(e.target.value)}
                    style={{ height: 38, padding: '0 10px', borderRadius: 8, font: 'inherit', fontSize: 13.5, border: `1px solid ${COLORS.border}`, background: COLORS.surface, color: COLORS.ink, outline: 'none' }}
                  >
                    <option value="">— None —</option>
                    {clients.map((c) => (
                      <option key={c.id ?? c.name} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </label>
              )}

              <div style={{ display: 'flex', gap: 10, paddingTop: 6 }}>
                <button onClick={saveUserEdit} disabled={editSaving}
                  style={{ height: 38, padding: '0 18px', border: 0, borderRadius: 8, background: COLORS.primary, color: 'white', font: 'inherit', fontSize: 13.5, fontWeight: 500, cursor: editSaving ? 'default' : 'pointer', opacity: editSaving ? 0.6 : 1 }}>
                  {editSaving ? 'Saving…' : 'Save'}
                </button>
                <button onClick={() => setEditingUser(null)}
                  style={{ height: 38, padding: '0 16px', border: `1px solid ${COLORS.border}`, borderRadius: 8, background: COLORS.surface, color: COLORS.ink, font: 'inherit', fontSize: 13.5, cursor: 'pointer' }}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
