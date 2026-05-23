'use client';

import { COLORS } from '../lib/colors';
import { fmtDate } from '../lib/utils';
import { PriorityChip, StatusBadge, Avatar } from './primitives';

const cellSty = () => ({ padding: '12px 16px', verticalAlign: 'middle' });

export function IssueTable({ issues, onOpen, compact = false, showAgent = true, showCategory = false }) {
  const cols = [
    { key: 'id',       label: 'Issue ID', w: 110 },
    { key: 'title',    label: 'Title',    w: 'auto' },
    showCategory && { key: 'category', label: 'Category', w: 150 },
    { key: 'priority', label: 'Priority', w: 110 },
    { key: 'status',   label: 'Status',   w: 130 },
    { key: 'created',  label: 'Created',  w: 110 },
    !compact && { key: 'updated', label: 'Last update', w: 120 },
    showAgent && { key: 'agent', label: 'Assigned', w: 170 },
  ].filter(Boolean);

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ background: COLORS.primaryFaint }}>
            {cols.map((c) => (
              <th key={c.key} style={{
                textAlign: 'left',
                padding: '10px 16px',
                fontSize: 11.5,
                fontWeight: 500,
                color: COLORS.inkMute,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                width: c.w === 'auto' ? undefined : c.w,
                whiteSpace: 'nowrap',
                borderBottom: `1px solid ${COLORS.border}`,
              }}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {issues.map((iss, i) => (
            <tr
              key={iss.id}
              onClick={() => onOpen(iss.id)}
              style={{
                cursor: 'pointer',
                transition: 'background 0.1s',
                borderBottom: i === issues.length - 1 ? 'none' : `1px solid ${COLORS.border}`,
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'var(--scp-surface-hover)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <td style={cellSty()}>
                <span style={{
                  fontFamily: '"Geist Mono", ui-monospace, monospace',
                  fontSize: 12,
                  color: COLORS.inkMute,
                }}>{iss.id}</span>
              </td>
              <td style={{ ...cellSty(), color: COLORS.ink, fontWeight: 450, maxWidth: 480 }}>
                <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {iss.title}
                </div>
              </td>
              {showCategory && (
                <td style={cellSty()}>
                  <span style={{
                    fontSize: 12,
                    color: COLORS.inkMute,
                    padding: '2px 7px',
                    borderRadius: 4,
                    background: COLORS.surfaceCode,
                  }}>{iss.category}</span>
                </td>
              )}
              <td style={cellSty()}><PriorityChip value={iss.priority} /></td>
              <td style={cellSty()}><StatusBadge value={iss.status} /></td>
              <td style={{ ...cellSty(), color: COLORS.inkMute, fontSize: 12.5, whiteSpace: 'nowrap' }}>
                {fmtDate(iss.created)}
              </td>
              {!compact && (
                <td style={{ ...cellSty(), color: COLORS.inkMute, fontSize: 12.5, whiteSpace: 'nowrap' }}>
                  {fmtDate(iss.updated, { relative: true })}
                </td>
              )}
              {showAgent && (
                <td style={cellSty()}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <Avatar name={iss.agent} size={22} />
                    <span style={{
                      color: iss.agent === 'Unassigned' ? COLORS.inkFaint : COLORS.ink,
                      fontSize: 12.5,
                    }}>
                      {iss.agent}
                    </span>
                  </span>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
