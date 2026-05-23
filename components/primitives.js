'use client';

import { COLORS } from '../lib/colors';
import { STATUS_META, PRIORITY_META, AGENTS } from '../lib/data';

export function Badge({ children, color, soft }) {
  const sty = soft
    ? {
        background: `color-mix(in oklch, ${color} 14%, var(--scp-mix-base))`,
        color,
        border: `1px solid color-mix(in oklch, ${color} 22%, var(--scp-mix-base))`,
      }
    : { background: color, color: 'white' };
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      padding: '2px 8px',
      borderRadius: 999,
      fontSize: 11.5,
      fontWeight: 500,
      letterSpacing: '0.005em',
      lineHeight: 1.5,
      ...sty,
    }}>
      {children}
    </span>
  );
}

export function PriorityChip({ value }) {
  const m = PRIORITY_META[value];
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
      <span style={{ width: 7, height: 7, borderRadius: '50%', background: m.dot, flexShrink: 0 }} />
      {value}
    </span>
  );
}

export function StatusBadge({ value }) {
  const m = STATUS_META[value];
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      padding: '3px 9px',
      borderRadius: 6,
      fontSize: 11.5,
      fontWeight: 500,
      background: m.bg,
      color: m.fg,
      letterSpacing: '0.005em',
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor' }} />
      {value}
    </span>
  );
}

export function Avatar({ name, size = 26 }) {
  const a = AGENTS.find((x) => x.name === name) || AGENTS[5];
  return (
    <span style={{
      width: size,
      height: size,
      borderRadius: '50%',
      background: a.tone,
      color: 'white',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: size * 0.4,
      fontWeight: 600,
      letterSpacing: '0.02em',
      flexShrink: 0,
    }}>
      {a.initials}
    </span>
  );
}
