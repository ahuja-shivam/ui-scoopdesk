'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { signIn } from 'supertokens-web-js/recipe/emailpassword';
import { initSuperTokensClient } from '../../../lib/supertokens/frontend';
import { Logo } from '../../../components/logo';
import { COLORS } from '../../../lib/colors';

initSuperTokensClient();

function Field({ label, type = 'text', value, onChange, focused, onFocus, onBlur }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span style={{ fontSize: 12.5, fontWeight: 500, color: COLORS.inkMute }}>{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        onBlur={onBlur}
        style={{
          height: 42, padding: '0 14px', borderRadius: 8, font: 'inherit', fontSize: 14,
          border: `1px solid ${focused ? COLORS.primary : COLORS.border}`,
          background: COLORS.surface, color: COLORS.ink, outline: 'none',
          boxShadow: focused ? `0 0 0 3px color-mix(in oklch, ${COLORS.primary} 12%, transparent)` : 'none',
        }}
      />
    </label>
  );
}

export default function InvitePage() {
  const router  = useRouter();
  const { token } = useParams();

  const [status, setStatus]         = useState('loading'); // loading | valid | invalid | done
  const [invite, setInvite]         = useState(null);
  const [name, setName]             = useState('');
  const [firm, setFirm]             = useState('');
  const [password, setPassword]     = useState('');
  const [confirm, setConfirm]       = useState('');
  const [focused, setFocused]       = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState('');

  useEffect(() => {
    fetch(`/api/invite/verify?token=${token}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.valid) {
          setInvite(data);
          setName(data.nameHint || '');
          setFirm(data.firm || '');
          setStatus('valid');
        } else {
          setStatus('invalid');
        }
      })
      .catch(() => setStatus('invalid'));
  }, [token]);

  // fiberyClient comes from the invite record — no UI needed, passed through transparently

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) { setError("Passwords don't match."); return; }
    if (password.length < 8)  { setError('Password must be at least 8 characters.'); return; }

    setSubmitting(true);
    try {
      const res = await fetch('/api/invite/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, name, firm, fiberyClient: invite?.fiberyClient, superuser: invite?.superuser, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Something went wrong.'); return; }

      // Account created — sign in immediately
      const loginRes = await signIn({
        formFields: [{ id: 'email', value: invite.email }, { id: 'password', value: password }],
      });
      if (loginRes.status === 'OK') {
        router.replace('/dashboard');
      } else {
        // Account exists but sign-in failed unexpectedly
        router.replace('/auth');
      }
    } catch { setError('Something went wrong. Please try again.'); }
    finally { setSubmitting(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: COLORS.bg, padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 440, background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 16, padding: '40px 40px 36px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)' }}>
        <div style={{ marginBottom: 28 }}>
          <Logo color={COLORS.primary} size={28} />
        </div>

        {status === 'loading' && (
          <div style={{ color: COLORS.inkMute, fontSize: 14 }}>Verifying invite…</div>
        )}

        {status === 'invalid' && (
          <div>
            <h1 style={{ margin: '0 0 10px', fontSize: 22, fontWeight: 600, color: COLORS.ink }}>Invalid invite</h1>
            <p style={{ margin: '0 0 24px', color: COLORS.inkMute, fontSize: 14, lineHeight: 1.6 }}>
              This invite link is expired, invalid, or has already been used.
            </p>
            <a href="/auth" style={{ color: COLORS.primary, fontWeight: 500, fontSize: 14 }}>Go to sign in →</a>
          </div>
        )}

        {status === 'valid' && (
          <div>
            <h1 style={{ margin: '0 0 6px', fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em', color: COLORS.ink }}>
              Set up your account
            </h1>
            <p style={{ margin: '0 0 28px', fontSize: 14, color: COLORS.inkMute, lineHeight: 1.6 }}>
              You've been invited to ScoopDesk{invite?.firm ? ` for ${invite.firm}` : ''}. Choose a password to get started.
            </p>

            {error && (
              <div style={{ marginBottom: 16, padding: '10px 14px', background: '#fff0f0', border: '1px solid #ffa0a0', borderRadius: 8, fontSize: 13, color: '#c00' }}>
                {error}
              </div>
            )}

            <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ padding: '10px 14px', background: COLORS.surfaceAlt, borderRadius: 8, fontSize: 13, color: COLORS.inkMute }}>
                Signing up as <strong style={{ color: COLORS.ink }}>{invite?.email}</strong>
              </div>

              <Field label="Your name" value={name} onChange={setName}
                focused={focused === 'name'} onFocus={() => setFocused('name')} onBlur={() => setFocused(null)} />
              <Field label="Company" value={firm} onChange={setFirm}
                focused={focused === 'firm'} onFocus={() => setFocused('firm')} onBlur={() => setFocused(null)} />
              <Field label="Password" type="password" value={password} onChange={setPassword}
                focused={focused === 'pw'} onFocus={() => setFocused('pw')} onBlur={() => setFocused(null)} />
              <Field label="Confirm password" type="password" value={confirm} onChange={setConfirm}
                focused={focused === 'c'} onFocus={() => setFocused('c')} onBlur={() => setFocused(null)} />

              <button type="submit" disabled={submitting}
                style={{ marginTop: 8, height: 44, border: 0, borderRadius: 8, cursor: submitting ? 'default' : 'pointer', background: COLORS.primary, color: 'white', fontSize: 14, fontWeight: 500, font: 'inherit' }}>
                {submitting ? 'Setting up…' : 'Create account & sign in'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
