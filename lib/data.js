export const CATEGORIES = [
  'Network',
  'Hardware',
  'Software',
  'Access & Permissions',
  'Email',
  'VPN',
  'Billing',
  'General Inquiry',
];

export const PRIORITY_META = {
  Low:      { color: 'low',      dot: 'oklch(0.62 0.07 200)' },
  Medium:   { color: 'medium',   dot: 'oklch(0.72 0.12 85)' },
  High:     { color: 'high',     dot: 'oklch(0.66 0.14 50)' },
  Critical: { color: 'critical', dot: 'oklch(0.58 0.16 25)' },
};

export const STATUS_META = {
  'Open':        { bg: 'var(--scp-status-open-bg)',     fg: 'var(--scp-status-open-fg)' },
  'In Progress': { bg: 'var(--scp-status-progress-bg)', fg: 'var(--scp-status-progress-fg)' },
  'On Hold':     { bg: 'var(--scp-status-hold-bg)',     fg: 'var(--scp-status-hold-fg)' },
  'Resolved':    { bg: 'var(--scp-status-resolved-bg)', fg: 'var(--scp-status-resolved-fg)' },
  'Closed':      { bg: 'var(--scp-status-closed-bg)',   fg: 'var(--scp-status-closed-fg)' },
};

export const AGENTS = [
  { name: 'Maya Okafor',    initials: 'MO', tone: 'oklch(0.72 0.12 30)'  },
  { name: 'Daniel Reyes',   initials: 'DR', tone: 'oklch(0.66 0.11 200)' },
  { name: 'Priya Shankar',  initials: 'PS', tone: 'oklch(0.7 0.13 320)'  },
  { name: 'Tomás Albright', initials: 'TA', tone: 'oklch(0.68 0.12 140)' },
  { name: 'Iris Volkov',    initials: 'IV', tone: 'oklch(0.7 0.13 60)'   },
  { name: 'Unassigned',     initials: '—',  tone: 'oklch(0.85 0.005 230)' },
];
