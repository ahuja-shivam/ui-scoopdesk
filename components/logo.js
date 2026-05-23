'use client';

export function Logo({ size = 28, color = 'currentColor', collapsed = false }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
      <span style={{
        width: size,
        height: size,
        borderRadius: 8,
        background: 'white',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        overflow: 'hidden',
      }}>
        <img
          src="/scoop-logo.png"
          alt="ScoopDesk"
          width={size * 0.78}
          height={size * 0.78}
          style={{ objectFit: 'contain' }}
        />
      </span>
      {!collapsed && (
        <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 2 }}>
          <span style={{ fontWeight: 600, fontSize: 16, letterSpacing: '-0.01em', color }}>Scoop</span>
          <span style={{ fontWeight: 400, fontSize: 16, letterSpacing: '-0.01em', color, opacity: 0.62 }}>Desk</span>
        </span>
      )}
    </span>
  );
}
