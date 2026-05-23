'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from './auth-context';
import { Logo } from './logo';
import { Icons } from './icons';
import { COLORS } from '../lib/colors';

const COLLAPSED_W = 64;
const EXPANDED_W  = 232;

export function Sidebar() {
  const pathname = usePathname();
  const { auth, signOut } = useAuth();
  const [hover, setHover]           = useState(null);
  const [logoutHover, setLogoutHover] = useState(false);
  const [collapsed, setCollapsed]   = useState(false);

  // Persist collapse state
  useEffect(() => {
    try {
      const stored = localStorage.getItem('scoopdesk_sidebar');
      if (stored === 'collapsed') setCollapsed(true);
    } catch {}
  }, []);

  const toggle = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try { localStorage.setItem('scoopdesk_sidebar', next ? 'collapsed' : 'expanded'); } catch {}
      return next;
    });
  };

  const items = [
    { id: 'dashboard', label: 'Dashboard',    icon: Icons.Dashboard, href: '/dashboard' },
    { id: 'issues',    label: 'My Issues',    icon: Icons.Inbox,    href: '/issues' },
    { id: 'create',    label: 'Create Issue', icon: Icons.Plus,     href: '/create' },
    { id: 'profile',   label: 'Profile',      icon: Icons.User,     href: '/profile' },
  ];

  const firmName  = auth?.firm  || 'Acme Corp';
  const initials  = firmName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

  return (
    <aside style={{
      width: collapsed ? COLLAPSED_W : EXPANDED_W,
      flexShrink: 0,
      background: COLORS.sidebarBg,
      color: 'white',
      display: 'flex',
      flexDirection: 'column',
      padding: collapsed ? '20px 10px 16px' : '20px 14px 16px',
      borderRight: '1px solid rgba(255,255,255,0.05)',
      transition: 'width 0.22s ease, padding 0.22s ease',
      overflow: 'hidden',
    }}>

      {/* Header: logo + collapse toggle */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'space-between',
        padding: collapsed ? '4px 0 22px' : '4px 8px 22px',
        minWidth: 0,
      }}>
        {!collapsed && (
          <div style={{ overflow: 'hidden' }}>
            <Logo color="white" />
          </div>
        )}
        <button
          onClick={toggle}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          style={{
            appearance: 'none',
            border: 0,
            cursor: 'pointer',
            width: 28,
            height: 28,
            borderRadius: 7,
            background: 'rgba(255,255,255,0.08)',
            color: 'rgba(255,255,255,0.7)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            transition: 'background 0.12s, color 0.12s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.15)';
            e.currentTarget.style.color = 'white';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
            e.currentTarget.style.color = 'rgba(255,255,255,0.7)';
          }}
        >
          {collapsed
            ? <Icons.ChevronRight size={15} />
            : <Icons.ChevronLeft size={15} />}
        </button>
      </div>

      {/* Nav items */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
        {items.map((it) => {
          const active   = pathname === it.href || (it.href === '/issues' && pathname.startsWith('/issues'));
          const isHover  = hover === it.id && !active;
          const bg       = active ? 'rgba(255,255,255,0.10)' : isHover ? 'rgba(255,255,255,0.05)' : 'transparent';

          return (
            <Link
              key={it.id}
              href={it.href}
              title={collapsed ? it.label : undefined}
              onMouseEnter={() => setHover(it.id)}
              onMouseLeave={() => setHover((h) => (h === it.id ? null : h))}
              style={{
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: collapsed ? 'center' : 'flex-start',
                gap: 11,
                padding: collapsed ? '9px 0' : '9px 10px',
                borderRadius: 8,
                backgroundColor: bg,
                color: active ? 'white' : 'rgba(255,255,255,0.7)',
                fontSize: 13.5,
                fontWeight: active ? 500 : 400,
                letterSpacing: '0.005em',
                transition: 'background-color 0.12s, color 0.12s',
                overflow: 'hidden',
                whiteSpace: 'nowrap',
              }}
            >
              <it.icon size={17} style={{ flexShrink: 0 }} />
              {!collapsed && <span style={{ flex: 1 }}>{it.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer: user info */}
      <div style={{
        marginTop: 12,
        padding: collapsed ? '12px 0' : '12px 10px',
        borderTop: '1px solid rgba(255,255,255,0.08)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'flex-start',
        gap: 10,
        overflow: 'hidden',
      }}>
        <span
          title={collapsed ? firmName : undefined}
          style={{
            width: 30,
            height: 30,
            borderRadius: '50%',
            background: COLORS.accent,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 600,
            fontSize: 11,
            color: 'oklch(0.25 0.04 70)',
            flexShrink: 0,
          }}
        >
          {initials}
        </span>

        {!collapsed && (
          <>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: 12.5,
                fontWeight: 500,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}>{firmName}</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)' }}>Client</div>
            </div>
            <button
              onClick={signOut}
              title="Sign out"
              onMouseEnter={() => setLogoutHover(true)}
              onMouseLeave={() => setLogoutHover(false)}
              style={{
                appearance: 'none',
                border: 0,
                cursor: 'pointer',
                padding: 6,
                borderRadius: 6,
                backgroundColor: logoutHover ? 'rgba(255,255,255,0.08)' : 'transparent',
                color: logoutHover ? 'white' : 'rgba(255,255,255,0.55)',
                display: 'inline-flex',
                transition: 'background-color 0.12s, color 0.12s',
              }}
            >
              <Icons.Logout size={16} />
            </button>
          </>
        )}

        {collapsed && (
          <button
            onClick={signOut}
            title="Sign out"
            style={{
              display: 'none', // hidden when collapsed — avatar tooltip is enough
            }}
          />
        )}
      </div>
    </aside>
  );
}
