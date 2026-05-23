'use client';

import { COLORS } from '../lib/colors';

export function ActivityChart() {
  const opened   = [3, 1, 2, 4, 2, 1, 0, 2, 3, 4, 2, 5, 3, 2];
  const resolved = [2, 2, 1, 3, 3, 1, 0, 1, 4, 3, 3, 4, 4, 3];
  const max = Math.max(...opened, ...resolved);
  const W = 560, H = 160, P = 24;
  const xStep = (W - P * 2) / (opened.length - 1);
  const yFor = (v) => H - P - (v / max) * (H - P * 2);
  const path = (arr) => arr.map((v, i) => `${i ? 'L' : 'M'} ${P + i * xStep} ${yFor(v)}`).join(' ');

  return (
    <div style={{
      background: COLORS.surface,
      border: `1px solid ${COLORS.border}`,
      borderRadius: 12,
      padding: '18px 20px 14px',
      display: 'flex',
      flexDirection: 'column',
      gap: 14,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 600, color: COLORS.ink }}>Activity</h3>
          <div style={{ fontSize: 12, color: COLORS.inkFaint, marginTop: 2 }}>Last 14 days</div>
        </div>
        <div style={{ display: 'flex', gap: 14, fontSize: 12, color: COLORS.inkMute }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: COLORS.primary }} /> Opened
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: COLORS.accent }} /> Resolved
          </span>
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" preserveAspectRatio="none" style={{ height: 160 }}>
        {[0.25, 0.5, 0.75, 1].map((g) => (
          <line
            key={g}
            x1={P} x2={W - P}
            y1={P + g * (H - P * 2)} y2={P + g * (H - P * 2)}
            stroke={COLORS.border}
            strokeDasharray="2 4"
          />
        ))}
        <path
          d={`${path(opened)} L ${W - P} ${H - P} L ${P} ${H - P} Z`}
          fill={COLORS.primary}
          opacity="0.08"
        />
        <path d={path(opened)}   fill="none" stroke={COLORS.primary} strokeWidth="1.75" />
        <path d={path(resolved)} fill="none" stroke={COLORS.accent}  strokeWidth="1.75" strokeDasharray="0" />
        {opened.map((v, i) => (
          <circle key={'o' + i} cx={P + i * xStep} cy={yFor(v)} r="2.4" fill={COLORS.primary} />
        ))}
        {resolved.map((v, i) => (
          <circle key={'r' + i} cx={P + i * xStep} cy={yFor(v)} r="2.4" fill={COLORS.accent} />
        ))}
      </svg>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: 10.5,
        color: COLORS.inkFaint,
        fontFamily: '"Geist Mono", monospace',
        padding: '0 18px',
      }}>
        <span>May 7</span><span>May 11</span><span>May 14</span><span>May 17</span><span>May 20</span>
      </div>
    </div>
  );
}
