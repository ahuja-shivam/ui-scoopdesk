// chrome.jsx — sidebar, topbar, login

function Sidebar({ route, setRoute, firmName, onLogout }) {
  const [hover, setHover] = React.useState(null);
  const [logoutHover, setLogoutHover] = React.useState(false);
  const items = [
    { id: 'dashboard', label: 'Dashboard',    icon: Icons.Dashboard },
    { id: 'issues',    label: 'My Issues',    icon: Icons.Inbox,    badge: ISSUES.filter(i => i.status !== 'Closed' && i.status !== 'Resolved').length },
    { id: 'create',    label: 'Create Issue', icon: Icons.Plus },
    { id: 'profile',   label: 'Profile',      icon: Icons.User },
  ];
  return (
    <aside style={{
      width: 232, flexShrink: 0, background: COLORS.primary, color: 'white',
      display: 'flex', flexDirection: 'column', padding: '20px 14px 16px',
      borderRight: '1px solid rgba(255,255,255,0.05)',
    }}>
      <div style={{ padding: '4px 8px 22px' }}>
        <Logo color="white" />
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
        {items.map((it) => {
          const active = route.page === it.id || (it.id === 'issues' && route.page === 'detail');
          const isHover = hover === it.id && !active;
          const bg = active ? 'rgba(255,255,255,0.10)' : (isHover ? 'rgba(255,255,255,0.05)' : 'transparent');
          return (
            <button key={it.id} onClick={() => setRoute({ page: it.id })}
              onMouseEnter={() => setHover(it.id)}
              onMouseLeave={() => setHover((h) => (h === it.id ? null : h))}
              style={{
                appearance: 'none', border: 0, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 11,
                padding: '9px 10px', borderRadius: 8,
                backgroundColor: bg,
                color: active ? 'white' : 'rgba(255,255,255,0.7)',
                font: 'inherit', fontSize: 13.5, fontWeight: active ? 500 : 400,
                textAlign: 'left', transition: 'background-color 0.12s, color 0.12s',
                letterSpacing: '0.005em',
              }}
            >
              <it.icon size={17} />
              <span style={{ flex: 1 }}>{it.label}</span>
              {it.badge != null && (
                <span style={{
                  fontSize: 10.5, fontWeight: 500, padding: '1px 6px', borderRadius: 999,
                  background: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.9)',
                  fontVariantNumeric: 'tabular-nums',
                }}>{it.badge}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div style={{
        marginTop: 12, padding: '12px 10px', borderTop: '1px solid rgba(255,255,255,0.08)',
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <span style={{
          width: 30, height: 30, borderRadius: '50%', background: COLORS.accent,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 600, fontSize: 11, color: 'oklch(0.25 0.04 70)',
        }}>{firmName.split(' ').map(w => w[0]).join('').slice(0,2)}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12.5, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{firmName}</div>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)' }}>Client</div>
        </div>
        <button onClick={onLogout} title="Sign out"
          onMouseEnter={() => setLogoutHover(true)}
          onMouseLeave={() => setLogoutHover(false)}
          style={{
            appearance: 'none', border: 0, cursor: 'pointer', padding: 6, borderRadius: 6,
            backgroundColor: logoutHover ? 'rgba(255,255,255,0.08)' : 'transparent',
            color: logoutHover ? 'white' : 'rgba(255,255,255,0.55)',
            display: 'inline-flex', transition: 'background-color 0.12s, color 0.12s',
          }}>
          <Icons.Logout size={16} />
        </button>
      </div>
    </aside>
  );
}

function Topbar({ title, breadcrumb, action }) {
  return (
    <header style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '22px 36px 18px', borderBottom: `1px solid ${COLORS.border}`,
      background: COLORS.surface,
    }}>
      <div>
        {breadcrumb && (
          <div style={{ fontSize: 12, color: COLORS.inkFaint, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
            {breadcrumb}
          </div>
        )}
        <h1 style={{
          margin: 0, fontSize: 22, fontWeight: 600, letterSpacing: '-0.015em',
          color: COLORS.ink,
        }}>{title}</h1>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button style={{
          appearance: 'none', border: `1px solid ${COLORS.border}`, background: COLORS.surface,
          width: 36, height: 36, borderRadius: 8, cursor: 'pointer',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          color: COLORS.inkMute,
        }}><Icons.Bell size={17} /></button>
        {action}
      </div>
    </header>
  );
}

// ── Login screen ────────────────────────────────────────────────────────
function Login({ onSignIn }) {
  const [email, setEmail] = React.useState('jordan.hale@acmecorp.com');
  const [password, setPassword] = React.useState('••••••••••');
  const [focused, setFocused] = React.useState(null);
  const [submitting, setSubmitting] = React.useState(false);

  const submit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => onSignIn({ firm: 'Acme Corp', name: 'Jordan Hale', email }), 650);
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1.05fr',
      background: COLORS.bg,
    }}>
      {/* Left: form */}
      <div style={{
        display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        padding: '36px 56px', background: COLORS.surface,
      }}>
        <Logo color={COLORS.primary} size={32} />

        <div style={{ maxWidth: 360, width: '100%', margin: '0 auto', alignSelf: 'center' }}>
          <h1 style={{
            margin: '0 0 8px', fontSize: 28, fontWeight: 600, letterSpacing: '-0.02em',
            color: COLORS.ink,
          }}>Sign in to ScoopDesk</h1>
          <p style={{ margin: '0 0 32px', fontSize: 14, color: COLORS.inkMute, lineHeight: 1.55 }}>
            Welcome back. Sign in with your work email to open and track issues with the Scooper service team.
          </p>

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 12.5, fontWeight: 500, color: COLORS.inkMute }}>Work email</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setFocused('email')} onBlur={() => setFocused(null)}
                style={inputStyle(focused === 'email')} />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontSize: 12.5, fontWeight: 500, color: COLORS.inkMute }}>Password</span>
                <a href="#" onClick={(e) => e.preventDefault()} style={{
                  fontSize: 12, color: COLORS.primary, textDecoration: 'none', fontWeight: 500,
                }}>Forgot password?</a>
              </div>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setFocused('pw')} onBlur={() => setFocused(null)}
                style={inputStyle(focused === 'pw')} />
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, fontSize: 13, color: COLORS.inkMute, cursor: 'pointer' }}>
              <input type="checkbox" defaultChecked style={{ accentColor: COLORS.primary }} />
              Keep me signed in on this device
            </label>

            <button type="submit" disabled={submitting} style={{
              marginTop: 10, height: 44, border: 0, borderRadius: 8, cursor: 'pointer',
              background: submitting ? COLORS.primaryHover : COLORS.primary, color: 'white',
              fontSize: 14, fontWeight: 500, font: 'inherit', letterSpacing: '0.005em',
              transition: 'background 0.15s',
            }}
              onMouseEnter={(e) => !submitting && (e.currentTarget.style.background = COLORS.primaryHover)}
              onMouseLeave={(e) => !submitting && (e.currentTarget.style.background = COLORS.primary)}
            >
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '8px 0' }}>
              <div style={{ flex: 1, height: 1, background: COLORS.border }} />
              <span style={{ fontSize: 11.5, color: COLORS.inkFaint, letterSpacing: '0.04em' }}>OR</span>
              <div style={{ flex: 1, height: 1, background: COLORS.border }} />
            </div>

            <button type="button" style={{
              height: 42, border: `1px solid ${COLORS.border}`, borderRadius: 8, cursor: 'pointer',
              background: COLORS.surface, color: COLORS.ink, fontSize: 13.5, fontWeight: 500,
              font: 'inherit', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10,
            }}>
              <span style={{
                width: 18, height: 18, borderRadius: 4, background: 'oklch(0.55 0.18 260)',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontWeight: 700, fontSize: 11,
              }}>SSO</span>
              Continue with Single Sign-On
            </button>
          </form>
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
      <div style={{
        background: COLORS.primary, color: 'white', position: 'relative', overflow: 'hidden',
        padding: 56, display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      }}>
        {/* abstract scoops */}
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
          <path d="M0 460 Q 300 320 600 460" fill="none" stroke={COLORS.accent} strokeWidth="2" opacity="0.85"/>
        </svg>

        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: 'rgba(255,255,255,0.7)' }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'oklch(0.78 0.16 150)' }} />
          All systems operational
        </div>

        <div style={{ position: 'relative', maxWidth: 440 }}>
          <div style={{
            fontFamily: '"Geist Mono", ui-monospace, monospace', fontSize: 11,
            letterSpacing: '0.12em', color: 'rgba(255,255,255,0.55)', marginBottom: 14,
          }}>SCP — CLIENT PORTAL</div>
          <h2 style={{
            margin: 0, fontSize: 38, fontWeight: 500, letterSpacing: '-0.025em', lineHeight: 1.1,
            color: 'white',
          }}>A direct line to the<br/>people fixing things.</h2>
          <p style={{
            margin: '18px 0 0', fontSize: 14.5, color: 'rgba(255,255,255,0.7)', lineHeight: 1.55,
            maxWidth: 380,
          }}>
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

function inputStyle(focused) {
  return {
    height: 42, padding: '0 14px', borderRadius: 8, font: 'inherit', fontSize: 14,
    border: `1px solid ${focused ? COLORS.primary : COLORS.border}`,
    background: COLORS.surface, color: COLORS.ink, outline: 'none',
    transition: 'border-color 0.12s, box-shadow 0.12s',
    boxShadow: focused ? `0 0 0 3px color-mix(in oklch, ${COLORS.primary} 12%, transparent)` : 'none',
  };
}

Object.assign(window, { Sidebar, Topbar, Login, inputStyle });
