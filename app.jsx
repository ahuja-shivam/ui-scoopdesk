// app.jsx — main App + routing

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "primary": "#1F4E5F",
  "accent": "#D89B3F",
  "density": "regular",
  "showActivity": true,
  "sidebarTone": "deep"
}/*EDITMODE-END*/;

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  // Apply tweak colors via CSS vars on :root so every component picks them up
  React.useEffect(() => {
    const r = document.documentElement;
    r.style.setProperty('--scp-primary', t.primary);
    r.style.setProperty('--scp-accent',  t.accent);
  }, [t.primary, t.accent]);

  const [auth, setAuth] = React.useState(null); // null = logged out
  const [route, setRoute] = React.useState({ page: 'dashboard' });

  if (!auth) return (
    <>
      <Login onSignIn={(u) => { setAuth(u); setRoute({ page: 'dashboard' }); }} />
      <TweaksPanel>
        <TweakSection label="Brand">
          <TweakColor label="Primary" value={t.primary}
            options={['#1F4E5F', '#0E2E47', '#1F3F2E', '#2F1F47', '#181B25']}
            onChange={(v) => setTweak('primary', v)} />
          <TweakColor label="Accent" value={t.accent}
            options={['#D89B3F', '#C45A3A', '#6BAF92', '#5E83C9', '#A87BC7']}
            onChange={(v) => setTweak('accent', v)} />
        </TweakSection>
      </TweaksPanel>
    </>
  );

  // Page chrome
  const pageTitle = ({
    dashboard: 'Dashboard',
    issues:    'My Issues',
    create:    'Create Issue',
    profile:   'Profile',
    detail:    route.id || 'Issue',
  })[route.page];

  const breadcrumb = route.page === 'detail' ? (
    <>
      <a href="#" onClick={(e) => { e.preventDefault(); setRoute({ page: 'issues' }); }} style={{ color: COLORS.inkMute, textDecoration: 'none' }}>My Issues</a>
      <Icons.ChevronRight size={12} stroke={COLORS.inkFaint} />
      <span>{route.id}</span>
    </>
  ) : null;

  const action = (route.page === 'dashboard' || route.page === 'issues') && (
    <button onClick={() => setRoute({ page: 'create' })} style={{
      appearance: 'none', cursor: 'pointer', border: 0, borderRadius: 8,
      background: COLORS.primary, color: 'white', height: 36, padding: '0 14px',
      fontSize: 13, fontWeight: 500, font: 'inherit',
      display: 'inline-flex', alignItems: 'center', gap: 7,
    }}>
      <Icons.Plus size={15} /> Create issue
    </button>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: COLORS.bg, color: COLORS.ink }}>
      <Sidebar route={route} setRoute={setRoute} firmName={auth.firm} onLogout={() => setAuth(null)} />
      <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Topbar title={pageTitle} breadcrumb={breadcrumb} action={action} />
        <div style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
          {route.page === 'dashboard' && <Dashboard firmName={auth.firm} name={auth.name} setRoute={setRoute} />}
          {route.page === 'issues'    && <IssuesPage setRoute={setRoute} />}
          {route.page === 'create'    && <CreatePage setRoute={setRoute} />}
          {route.page === 'detail'    && <DetailPage id={route.id} setRoute={setRoute} />}
          {route.page === 'profile'   && <ProfilePage user={auth} />}
        </div>
      </main>

      <TweaksPanel>
        <TweakSection label="Brand">
          <TweakColor label="Primary" value={t.primary}
            options={['#1F4E5F', '#0E2E47', '#1F3F2E', '#2F1F47', '#181B25']}
            onChange={(v) => setTweak('primary', v)} />
          <TweakColor label="Accent" value={t.accent}
            options={['#D89B3F', '#C45A3A', '#6BAF92', '#5E83C9', '#A87BC7']}
            onChange={(v) => setTweak('accent', v)} />
        </TweakSection>
        <TweakSection label="Jump to">
          <TweakButton label="Dashboard"    onClick={() => setRoute({ page: 'dashboard' })} />
          <TweakButton label="Issues list"  onClick={() => setRoute({ page: 'issues' })} secondary />
          <TweakButton label="Create issue" onClick={() => setRoute({ page: 'create' })} secondary />
          <TweakButton label="Detail (SCP-1042)" onClick={() => setRoute({ page: 'detail', id: 'SCP-1042' })} secondary />
          <TweakButton label="Sign out"     onClick={() => setAuth(null)} secondary />
        </TweakSection>
      </TweaksPanel>
    </div>
  );
}

function ProfilePage({ user }) {
  return (
    <div style={{ padding: '32px 36px', maxWidth: 760 }}>
      <div style={{
        background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12,
        padding: 28, display: 'flex', alignItems: 'center', gap: 20,
      }}>
        <span style={{
          width: 64, height: 64, borderRadius: '50%',
          background: COLORS.primary, color: 'white',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 22, fontWeight: 500,
        }}>{user.name.split(' ').map(w => w[0]).join('')}</span>
        <div style={{ flex: 1 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600, letterSpacing: '-0.015em', color: COLORS.ink }}>{user.name}</h2>
          <div style={{ fontSize: 13.5, color: COLORS.inkMute, marginTop: 2 }}>{user.email}</div>
          <div style={{ display: 'flex', gap: 8, marginTop: 10, alignItems: 'center' }}>
            <Badge color={COLORS.primary} soft>Client admin</Badge>
            <span style={{ fontSize: 12, color: COLORS.inkFaint }}>{user.firm} · since Aug 2024</span>
          </div>
        </div>
      </div>
      <div style={{ marginTop: 16, padding: 22, background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, color: COLORS.inkMute, fontSize: 13.5 }}>
        Account settings, notification preferences, and team members would live here.
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
