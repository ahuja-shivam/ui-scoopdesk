'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn, sendPasswordResetEmail, submitNewPassword, getResetPasswordTokenFromURL } from 'supertokens-web-js/recipe/emailpassword';
import { doesSessionExist } from 'supertokens-web-js/recipe/session';
import { initSuperTokensClient } from '../../../lib/supertokens/frontend';
import { Logo } from '../../../components/logo';
import { Icons } from '../../../components/icons';
import { COLORS } from '../../../lib/colors';
import { useTheme } from '../../../components/theme-context';

initSuperTokensClient();

function inputStyle(focused) {
  return {
    height: 42, padding: '0 14px', borderRadius: 8, font: 'inherit', fontSize: 14,
    border: `1px solid ${focused ? COLORS.primary : COLORS.border}`,
    background: COLORS.surface, color: COLORS.ink, outline: 'none',
    transition: 'border-color 0.12s, box-shadow 0.12s',
    boxShadow: focused ? `0 0 0 3px color-mix(in oklch, ${COLORS.primary} 12%, transparent)` : 'none',
  };
}

// ─── Reset Password form ──────────────────────────────────────────────────────

function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword]       = useState('');
  const [confirm, setConfirm]         = useState('');
  const [focused, setFocused]         = useState(null);
  const [submitting, setSubmitting]   = useState(false);
  const [error, setError]             = useState('');
  const [done, setDone]               = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) { setError("Passwords don't match."); return; }
    if (password.length < 8)  { setError('Password must be at least 8 characters.'); return; }
    setSubmitting(true);
    try {
      const res = await submitNewPassword({ formFields: [{ id: 'password', value: password }] });
      if (res.status === 'OK') { setDone(true); setTimeout(() => router.replace('/auth'), 2000); }
      else setError('This reset link is invalid or has expired. Please request a new one.');
    } catch { setError('Something went wrong. Please try again.'); }
    finally { setSubmitting(false); }
  };

  if (done) return (
    <div style={{ textAlign: 'center', color: COLORS.ink }}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>✓</div>
      <div style={{ fontWeight: 600, fontSize: 18 }}>Password updated</div>
      <div style={{ color: COLORS.inkMute, fontSize: 14, marginTop: 6 }}>Redirecting to sign in…</div>
    </div>
  );

  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <h1 style={{ margin: '0 0 20px', fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em', color: COLORS.ink }}>
        Choose a new password
      </h1>
      {error && <div style={{ padding: '10px 14px', background: '#fff0f0', border: '1px solid #ffa0a0', borderRadius: 8, fontSize: 13, color: '#c00' }}>{error}</div>}
      <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span style={{ fontSize: 12.5, fontWeight: 500, color: COLORS.inkMute }}>New password</span>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          onFocus={() => setFocused('pw')} onBlur={() => setFocused(null)} style={inputStyle(focused === 'pw')} />
      </label>
      <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span style={{ fontSize: 12.5, fontWeight: 500, color: COLORS.inkMute }}>Confirm password</span>
        <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)}
          onFocus={() => setFocused('c')} onBlur={() => setFocused(null)} style={inputStyle(focused === 'c')} />
      </label>
      <button type="submit" disabled={submitting} style={{ marginTop: 8, height: 44, border: 0, borderRadius: 8, cursor: 'pointer', background: COLORS.primary, color: 'white', fontSize: 14, fontWeight: 500, font: 'inherit' }}>
        {submitting ? 'Updating…' : 'Update password'}
      </button>
    </form>
  );
}

// ─── Forgot Password form ─────────────────────────────────────────────────────

function ForgotPasswordForm({ onBack }) {
  const [email, setEmail]           = useState('');
  const [focused, setFocused]       = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent]             = useState(false);
  const [error, setError]           = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await sendPasswordResetEmail({ formFields: [{ id: 'email', value: email }] });
      setSent(true);
    } catch { setError('Something went wrong. Please try again.'); }
    finally { setSubmitting(false); }
  };

  if (sent) return (
    <div>
      <h1 style={{ margin: '0 0 12px', fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em', color: COLORS.ink }}>Check your email</h1>
      <p style={{ margin: '0 0 24px', fontSize: 14, color: COLORS.inkMute, lineHeight: 1.6 }}>
        If <strong>{email}</strong> has an account, we've sent a password reset link. Check your inbox.
      </p>
      <button onClick={onBack} style={{ appearance: 'none', border: 0, background: 'transparent', color: COLORS.primary, font: 'inherit', fontSize: 13, fontWeight: 500, cursor: 'pointer', padding: 0 }}>
        ← Back to sign in
      </button>
    </div>
  );

  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <h1 style={{ margin: '0 0 8px', fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em', color: COLORS.ink }}>Reset password</h1>
        <p style={{ margin: 0, fontSize: 14, color: COLORS.inkMute }}>We'll send a reset link to your email.</p>
      </div>
      {error && <div style={{ padding: '10px 14px', background: '#fff0f0', border: '1px solid #ffa0a0', borderRadius: 8, fontSize: 13, color: '#c00' }}>{error}</div>}
      <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span style={{ fontSize: 12.5, fontWeight: 500, color: COLORS.inkMute }}>Work email</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} style={inputStyle(focused)} />
      </label>
      <button type="submit" disabled={submitting} style={{ height: 44, border: 0, borderRadius: 8, cursor: 'pointer', background: COLORS.primary, color: 'white', fontSize: 14, fontWeight: 500, font: 'inherit' }}>
        {submitting ? 'Sending…' : 'Send reset link'}
      </button>
      <button type="button" onClick={onBack} style={{ appearance: 'none', border: 0, background: 'transparent', color: COLORS.inkMute, font: 'inherit', fontSize: 13, cursor: 'pointer' }}>
        ← Back to sign in
      </button>
    </form>
  );
}

// ─── Main Login page ──────────────────────────────────────────────────────────

export default function AuthPage({ params }) {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const { theme, toggleTheme } = useTheme();

  const [email, setEmail]           = useState('');
  const [password, setPassword]     = useState('');
  const [focused, setFocused]       = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState('');
  const [view, setView]             = useState('login'); // 'login' | 'forgot'
  const [ready, setReady]           = useState(false);

  // Determine if we're on the reset-password sub-path
  const pathArr = params?.path ?? [];
  const isResetPassword = pathArr[0] === 'reset-password';

  useEffect(() => {
    doesSessionExist().then((exists) => {
      if (exists) window.location.href = '/dashboard';
      else setReady(true);
    });
  }, []);

  if (!ready) return null;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await signIn({ formFields: [{ id: 'email', value: email }, { id: 'password', value: password }] });
      if (res.status === 'OK') {
        // Hard navigation so AuthProvider reinitialises with the new session cookie.
        // A soft router.replace() reuses the already-mounted provider which has auth=null.
        window.location.href = '/dashboard';
      } else if (res.status === 'WRONG_CREDENTIALS_ERROR') {
        setError('Incorrect email or password.');
      } else {
        setError('Sign in failed. Please try again.');
      }
    } catch { setError('Something went wrong. Please try again.'); }
    finally { setSubmitting(false); }
  };

  const formContent = isResetPassword ? (
    <ResetPasswordForm />
  ) : view === 'forgot' ? (
    <ForgotPasswordForm onBack={() => setView('login')} />
  ) : (
    <>
      <h1 style={{ margin: '0 0 8px', fontSize: 28, fontWeight: 600, letterSpacing: '-0.02em', color: COLORS.ink }}>
        Sign in to ScoopDesk
      </h1>
      <p style={{ margin: '0 0 32px', fontSize: 14, color: COLORS.inkMute, lineHeight: 1.55 }}>
        Welcome back. Sign in with your work email to open and track issues with the Scooper service team.
      </p>

      {error && (
        <div style={{ marginBottom: 14, padding: '10px 14px', background: '#fff0f0', border: '1px solid #ffa0a0', borderRadius: 8, fontSize: 13, color: '#c00' }}>
          {error}
        </div>
      )}

      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontSize: 12.5, fontWeight: 500, color: COLORS.inkMute }}>Work email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
            onFocus={() => setFocused('email')} onBlur={() => setFocused(null)} style={inputStyle(focused === 'email')} />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ fontSize: 12.5, fontWeight: 500, color: COLORS.inkMute }}>Password</span>
            <button type="button" onClick={() => setView('forgot')}
              style={{ appearance: 'none', border: 0, background: 'transparent', fontSize: 12, color: COLORS.primary, fontWeight: 500, cursor: 'pointer', font: 'inherit', padding: 0 }}>
              Forgot password?
            </button>
          </div>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
            onFocus={() => setFocused('pw')} onBlur={() => setFocused(null)} style={inputStyle(focused === 'pw')} />
        </label>

        <button type="submit" disabled={submitting}
          style={{ marginTop: 10, height: 44, border: 0, borderRadius: 8, cursor: submitting ? 'default' : 'pointer', background: COLORS.primary, color: 'white', fontSize: 14, fontWeight: 500, font: 'inherit', transition: 'background 0.15s' }}
          onMouseEnter={(e) => !submitting && (e.currentTarget.style.background = COLORS.primaryHover)}
          onMouseLeave={(e) => !submitting && (e.currentTarget.style.background = COLORS.primary)}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </>
  );

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1.05fr', background: COLORS.bg }}>
      {/* Left: form */}
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '36px 56px', background: COLORS.surface }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Logo color={COLORS.primary} size={32} />
          <button onClick={toggleTheme} title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            style={{ appearance: 'none', border: `1px solid ${COLORS.border}`, background: 'transparent', width: 34, height: 34, borderRadius: 8, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: COLORS.inkMute }}>
            {theme === 'light' ? <Icons.Moon size={15} /> : <Icons.Sun size={15} />}
          </button>
        </div>

        <div style={{ maxWidth: 360, width: '100%', margin: '0 auto', alignSelf: 'center' }}>
          {formContent}
        </div>

        <div style={{ fontSize: 11.5, color: COLORS.inkFaint, display: 'flex', justifyContent: 'space-between' }}>
          <span>© 2026 Scooper Ltd.</span>
          <span style={{ display: 'flex', gap: 16 }}>
            <a href="#" onClick={(e) => e.preventDefault()} style={{ color: 'inherit', textDecoration: 'none' }}>Privacy</a>
            <a href="#" onClick={(e) => e.preventDefault()} style={{ color: 'inherit', textDecoration: 'none' }}>Terms</a>
            <a href="#" onClick={(e) => e.preventDefault()} style={{ color: 'inherit', textDecoration: 'none' }}>Status</a>
          </span>
        </div>
      </div>

      {/* Right: visual */}
      <div style={{ background: COLORS.primary, color: 'white', position: 'relative', overflow: 'hidden', padding: 56, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <svg width="100%" height="100%" viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice"
          style={{ position: 'absolute', inset: 0, opacity: 0.13 }}>
          <defs>
            <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M48 0H0V48" fill="none" stroke="white" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="600" height="800" fill="url(#grid)" />
          <circle cx="120" cy="680" r="280" fill="none" stroke="white" strokeWidth="1.2" />
          <circle cx="540" cy="180" r="160" fill="none" stroke="white" strokeWidth="1.2" />
          <path d="M0 460 Q 300 320 600 460" fill="none" stroke={COLORS.accent} strokeWidth="2" opacity="0.85" />
        </svg>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: 'rgba(255,255,255,0.7)' }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'oklch(0.78 0.16 150)' }} />
          All systems operational
        </div>
        <div style={{ position: 'relative', maxWidth: 440 }}>
          <div style={{ fontFamily: '"Geist Mono", ui-monospace, monospace', fontSize: 11, letterSpacing: '0.12em', color: 'rgba(255,255,255,0.55)', marginBottom: 14 }}>SCP — CLIENT PORTAL</div>
          <h2 style={{ margin: 0, fontSize: 38, fontWeight: 500, letterSpacing: '-0.025em', lineHeight: 1.1, color: 'white' }}>A direct line to the<br />people fixing things.</h2>
          <p style={{ margin: '18px 0 0', fontSize: 14.5, color: 'rgba(255,255,255,0.7)', lineHeight: 1.55, maxWidth: 380 }}>
            Open, track, and resolve issues with Scooper's service team. Real engineers, real updates, every step on the record.
          </p>
        </div>
        <div style={{ position: 'relative', display: 'flex', gap: 28, fontSize: 12, color: 'rgba(255,255,255,0.65)' }}>
          <div><div style={{ fontFamily: '"Geist Mono", monospace', fontSize: 22, color: 'white', fontWeight: 500 }}>14m</div>median response</div>
          <div><div style={{ fontFamily: '"Geist Mono", monospace', fontSize: 22, color: 'white', fontWeight: 500 }}>4.1h</div>median resolve</div>
          <div><div style={{ fontFamily: '"Geist Mono", monospace', fontSize: 22, color: 'white', fontWeight: 500 }}>99.4%</div>SLA — Q1 2026</div>
        </div>
      </div>
    </div>
  );
}
