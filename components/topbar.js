'use client';

import { COLORS } from '../lib/colors';
import { Icons } from './icons';
import { useTheme } from './theme-context';

export function Topbar({ title, breadcrumb, action }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '22px 36px 18px',
      borderBottom: `1px solid ${COLORS.border}`,
      background: COLORS.surface,
      flexShrink: 0,
    }}>
      <div>
        {breadcrumb && (
          <div style={{
            fontSize: 12,
            color: COLORS.inkFaint,
            marginBottom: 4,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}>
            {breadcrumb}
          </div>
        )}
        <h1 style={{
          margin: 0,
          fontSize: 22,
          fontWeight: 600,
          letterSpacing: '-0.015em',
          color: COLORS.ink,
        }}>{title}</h1>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          style={{
            appearance: 'none',
            border: `1px solid ${COLORS.border}`,
            background: COLORS.surface,
            width: 36,
            height: 36,
            borderRadius: 8,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: COLORS.inkMute,
            transition: 'background 0.12s, color 0.12s',
          }}
        >
          {theme === 'light' ? <Icons.Moon size={16} /> : <Icons.Sun size={16} />}
        </button>

        {/* Notifications */}
        <button style={{
          appearance: 'none',
          border: `1px solid ${COLORS.border}`,
          background: COLORS.surface,
          width: 36,
          height: 36,
          borderRadius: 8,
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: COLORS.inkMute,
        }}>
          <Icons.Bell size={17} />
        </button>

        {action}
      </div>
    </header>
  );
}
