// shared.jsx — design tokens, icons, mock data, shared primitives

// ── Design tokens (CSS custom properties live in the HTML <style>) ─────────
const COLORS = {
  primary: 'oklch(0.32 0.05 215)',      // deep teal
  primaryHover: 'oklch(0.28 0.06 215)',
  primaryFaint: 'oklch(0.96 0.012 215)',
  accent: 'oklch(0.72 0.15 70)',        // warm amber
  bg: '#FAFAF7',
  surface: '#FFFFFF',
  border: 'oklch(0.92 0.005 220)',
  borderStrong: 'oklch(0.86 0.006 220)',
  ink: 'oklch(0.22 0.02 230)',
  inkMute: 'oklch(0.48 0.015 230)',
  inkFaint: 'oklch(0.62 0.012 230)',

  // muted status colors — no candy
  critical: 'oklch(0.58 0.16 25)',
  high: 'oklch(0.66 0.14 50)',
  medium: 'oklch(0.72 0.12 85)',
  low: 'oklch(0.62 0.07 200)',

  open: 'oklch(0.58 0.13 250)',
  progress: 'oklch(0.66 0.14 70)',
  hold: 'oklch(0.58 0.04 260)',
  resolved: 'oklch(0.58 0.11 155)',
  closed: 'oklch(0.55 0.01 230)',
};

// ── Icons (1px stroke, 18px viewBox) ─────────────────────────────────────
const Icon = ({ d, size = 18, stroke = 'currentColor', fill = 'none', strokeWidth = 1.5, children }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={stroke}
       strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"
       style={{ flexShrink: 0 }}>
    {d ? <path d={d} /> : children}
  </svg>
);

const Icons = {
  Dashboard: (p) => <Icon {...p}><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></Icon>,
  Inbox: (p) => <Icon {...p}><path d="M3 7l3-3h12l3 3v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 13h5l1 2h6l1-2h5"/></Icon>,
  Plus: (p) => <Icon {...p} d="M12 5v14M5 12h14" />,
  User: (p) => <Icon {...p}><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/></Icon>,
  Search: (p) => <Icon {...p}><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></Icon>,
  Bell: (p) => <Icon {...p}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9z"/><path d="M10 21a2 2 0 0 0 4 0"/></Icon>,
  Filter: (p) => <Icon {...p} d="M4 5h16l-6 8v6l-4 2v-8z"/>,
  Calendar: (p) => <Icon {...p}><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></Icon>,
  ChevronDown: (p) => <Icon {...p} d="M6 9l6 6 6-6" />,
  ChevronLeft: (p) => <Icon {...p} d="M15 6l-6 6 6 6" />,
  ChevronRight: (p) => <Icon {...p} d="M9 6l6 6-6 6" />,
  Paperclip: (p) => <Icon {...p} d="M21 12.5L13 20.5a5 5 0 0 1-7-7l8.5-8.5a3.5 3.5 0 0 1 5 5L11.5 18a2 2 0 0 1-3-3l7-7" />,
  Send: (p) => <Icon {...p} d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>,
  X: (p) => <Icon {...p} d="M6 6l12 12M6 18L18 6"/>,
  Check: (p) => <Icon {...p} d="M5 12l5 5L20 7"/>,
  Logout: (p) => <Icon {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></Icon>,
  More: (p) => <Icon {...p}><circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="19" cy="12" r="1.3" fill="currentColor"/></Icon>,
  Arrow: (p) => <Icon {...p} d="M5 12h14M13 6l6 6-6 6"/>,
  Settings: (p) => <Icon {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></Icon>,
  Upload: (p) => <Icon {...p}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/></Icon>,
  Clock: (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></Icon>,
  Tag: (p) => <Icon {...p}><path d="M20 12l-8 8a2 2 0 0 1-2.8 0L3 13.8a2 2 0 0 1-.6-1.4V4a2 2 0 0 1 2-2h8.4a2 2 0 0 1 1.4.6L20 8.8a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/></Icon>,
  Bold: (p) => <Icon {...p}><path d="M6 4h8a3.5 3.5 0 0 1 0 7H6zM6 11h9a3.5 3.5 0 0 1 0 7H6z"/></Icon>,
  Italic: (p) => <Icon {...p} d="M19 4h-9M14 20H5M15 4l-6 16"/>,
  List: (p) => <Icon {...p} d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>,
  Link: (p) => <Icon {...p}><path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.5-1.5"/></Icon>,
};

// ── Mock data ─────────────────────────────────────────────────────────────
const CATEGORIES = [
  'Network',
  'Hardware',
  'Software',
  'Access & Permissions',
  'Email',
  'VPN',
  'Billing',
  'General Inquiry',
];

const PRIORITY_META = {
  Low:      { color: 'low',      dot: 'oklch(0.62 0.07 200)' },
  Medium:   { color: 'medium',   dot: 'oklch(0.72 0.12 85)' },
  High:     { color: 'high',     dot: 'oklch(0.66 0.14 50)' },
  Critical: { color: 'critical', dot: 'oklch(0.58 0.16 25)' },
};

const STATUS_META = {
  'Open':         { color: 'open',     bg: 'oklch(0.96 0.025 250)', fg: 'oklch(0.42 0.13 250)' },
  'In Progress':  { color: 'progress', bg: 'oklch(0.96 0.04 70)',   fg: 'oklch(0.46 0.14 70)' },
  'On Hold':      { color: 'hold',     bg: 'oklch(0.95 0.008 260)', fg: 'oklch(0.42 0.03 260)' },
  'Resolved':     { color: 'resolved', bg: 'oklch(0.96 0.03 155)',  fg: 'oklch(0.42 0.12 155)' },
  'Closed':       { color: 'closed',   bg: 'oklch(0.95 0.004 230)', fg: 'oklch(0.42 0.01 230)' },
};

const AGENTS = [
  { name: 'Maya Okafor',   initials: 'MO', tone: 'oklch(0.72 0.12 30)'  },
  { name: 'Daniel Reyes',  initials: 'DR', tone: 'oklch(0.66 0.11 200)' },
  { name: 'Priya Shankar', initials: 'PS', tone: 'oklch(0.7 0.13 320)'  },
  { name: 'Tomás Albright', initials: 'TA', tone: 'oklch(0.68 0.12 140)' },
  { name: 'Iris Volkov',   initials: 'IV', tone: 'oklch(0.7 0.13 60)'   },
  { name: 'Unassigned',    initials: '—',  tone: 'oklch(0.85 0.005 230)' },
];

const ISSUES = [
  { id: 'SCP-1042', title: 'VPN keeps disconnecting every 20 minutes on macOS Sequoia', category: 'VPN',                 priority: 'High',     status: 'In Progress', created: '2026-05-18T09:14:00', updated: '2026-05-20T08:02:00', agent: 'Maya Okafor',   description: 'Since the Sequoia update, the WireGuard client drops the tunnel roughly every 20 minutes. Reconnection works but is interrupting client calls and Bloomberg sessions on the trading floor. Affects approximately 14 users in the New York office; reproducible on both M2 and M3 hardware.' },
  { id: 'SCP-1041', title: 'New hire — Sarah Liang — needs access to Salesforce & Tableau', category: 'Access & Permissions', priority: 'Medium', status: 'Open',        created: '2026-05-19T16:40:00', updated: '2026-05-20T07:30:00', agent: 'Unassigned',    description: 'Sarah Liang joins the Revenue Operations team on Monday 26 May. She needs standard RevOps access: Salesforce (sales-rep profile), Tableau (Revenue workspace, viewer role), and the shared "RevOps — Pipeline" Slack channel.' },
  { id: 'SCP-1040', title: 'Outlook won\'t open large attachments from external senders',  category: 'Email',              priority: 'Medium',   status: 'In Progress', created: '2026-05-19T11:05:00', updated: '2026-05-19T15:22:00', agent: 'Daniel Reyes',  description: 'Three partners report that attachments over ~12MB from external senders sit at "Downloading…" indefinitely. Internal attachments of any size work fine. We suspect the new attachment-scanning policy rolled out last week.' },
  { id: 'SCP-1039', title: 'Conference room A/V — HDMI passthrough flickers on Webex',     category: 'Hardware',           priority: 'Low',      status: 'On Hold',     created: '2026-05-17T14:00:00', updated: '2026-05-19T10:14:00', agent: 'Tomás Albright',description: 'Boardroom 12 — HDMI handshake flickers every few minutes during Webex calls. Workaround: switch input source and back. Vendor (Crestron) opened RMA; awaiting replacement scaler unit.' },
  { id: 'SCP-1038', title: 'Quarterly invoice reconciliation — line items missing',         category: 'Billing',            priority: 'High',     status: 'Open',        created: '2026-05-19T08:55:00', updated: '2026-05-19T09:10:00', agent: 'Unassigned',    description: 'Q1 invoice (INV-2026-Q1-0042) is missing line items for the four endpoint protection seats added in March. Need a revised invoice before our end-of-month AP cutoff (24 May).' },
  { id: 'SCP-1037', title: 'Shared drive permissions reset overnight on /Legal/M&A',        category: 'Access & Permissions', priority: 'Critical', status: 'Resolved',  created: '2026-05-17T22:11:00', updated: '2026-05-18T11:30:00', agent: 'Priya Shankar', description: 'Group ACL on /Legal/M&A was wiped overnight; restored from the 22:00 snapshot. Root cause: a policy rule misfired during a nightly sync. Mitigation deployed; monitoring for 7 days.' },
  { id: 'SCP-1036', title: 'Slack desktop app crashes when joining huddles',                category: 'Software',           priority: 'Medium',   status: 'In Progress', created: '2026-05-18T13:45:00', updated: '2026-05-19T17:00:00', agent: 'Iris Volkov',   description: 'Slack 4.39.0 crashes on huddle join for ~6 users running Windows 11 23H2 with the November security rollup. Slack engineering acknowledged; targeted hotfix expected this week.' },
  { id: 'SCP-1035', title: 'Two-factor reset for offshore contractor (UK)',                 category: 'Access & Permissions', priority: 'High',   status: 'Resolved',    created: '2026-05-17T07:20:00', updated: '2026-05-17T09:05:00', agent: 'Maya Okafor',   description: 'Contractor lost their phone during travel. Verified identity via line manager + passport scan; reset Okta MFA and re-enrolled with hardware key.' },
  { id: 'SCP-1034', title: 'Printer on 4th floor stuck in offline state',                   category: 'Hardware',           priority: 'Low',      status: 'Closed',      created: '2026-05-15T10:00:00', updated: '2026-05-16T12:00:00', agent: 'Tomás Albright',description: 'HP LaserJet on the 4th floor reported offline. Power-cycled, firmware reflash, queue purge. Back online.' },
  { id: 'SCP-1033', title: 'AWS console — MFA loop for finance team',                       category: 'Access & Permissions', priority: 'Critical', status: 'Resolved',  created: '2026-05-14T19:30:00', updated: '2026-05-15T07:45:00', agent: 'Priya Shankar', description: 'Finance team locked out of AWS console due to MFA enforcement misconfiguration after IAM Identity Center migration. Bypass policy applied and re-enrollment completed.' },
  { id: 'SCP-1032', title: 'Request: bulk export of last 90 days of audit logs',            category: 'General Inquiry',    priority: 'Low',      status: 'Open',        created: '2026-05-16T11:20:00', updated: '2026-05-18T14:00:00', agent: 'Daniel Reyes',  description: 'Internal audit needs a CSV export of access events for the last 90 days, scoped to the Finance OU. Format follows the template attached.' },
  { id: 'SCP-1031', title: 'Laptop replacement — battery swelling on MacBook Pro',          category: 'Hardware',           priority: 'High',     status: 'In Progress', created: '2026-05-15T08:00:00', updated: '2026-05-19T10:00:00', agent: 'Tomás Albright',description: 'MacBook Pro M1 (serial C02XY…3K7) battery has begun to swell. Device removed from use; AppleCare ticket open; replacement loaner deployed.' },
  { id: 'SCP-1030', title: 'Email distribution list partners@ missing 3 members',           category: 'Email',              priority: 'Medium',   status: 'Closed',      created: '2026-05-13T15:00:00', updated: '2026-05-14T09:30:00', agent: 'Daniel Reyes',  description: 'Three partners were not receiving emails on partners@. Members had been moved to an archived OU during the reorg sync; restored.' },
  { id: 'SCP-1029', title: 'Single sign-on for new BI tool (ThoughtSpot)',                  category: 'Software',           priority: 'Medium',   status: 'On Hold',     created: '2026-05-12T13:00:00', updated: '2026-05-17T11:00:00', agent: 'Iris Volkov',   description: 'SAML integration for ThoughtSpot. Blocked on vendor approving our metadata XML; ticket open with their TAM since 14 May.' },
  { id: 'SCP-1028', title: 'Wifi: guest network captive portal not loading on iOS',         category: 'Network',            priority: 'Low',      status: 'Resolved',    created: '2026-05-11T09:30:00', updated: '2026-05-12T15:00:00', agent: 'Maya Okafor',   description: 'Captive portal failing on iOS 18.4. DNS hairpin rule updated on the edge firewall. Verified with three test devices.' },
];

// ── Activity timeline for one issue ─────────────────────────────────────
const ACTIVITY = {
  'SCP-1042': [
    { type: 'created',  ts: '2026-05-18T09:14:00', actor: 'You', text: 'Issue created.' },
    { type: 'status',   ts: '2026-05-18T09:32:00', actor: 'Maya Okafor', from: 'Open', to: 'In Progress' },
    { type: 'assigned', ts: '2026-05-18T09:32:00', actor: 'Triage Bot', to: 'Maya Okafor' },
    { type: 'comment',  ts: '2026-05-18T10:45:00', actor: 'Maya Okafor',
      text: 'Thanks for the detailed report. Could you confirm whether this is happening on both office and home networks? Also, please run `wg show` in Terminal and paste the latest handshake timestamp for an affected user — that\'ll narrow down whether it\'s a keepalive issue or upstream.' },
    { type: 'comment',  ts: '2026-05-19T14:20:00', actor: 'You',
      text: 'Both networks. Three users confirmed. Latest handshake timestamps attached as wg-output.txt — they all show roughly 19–21 minute intervals before reset. Happy to jump on a call.' },
    { type: 'priority', ts: '2026-05-19T14:35:00', actor: 'Maya Okafor', from: 'Medium', to: 'High' },
    { type: 'comment',  ts: '2026-05-20T08:02:00', actor: 'Maya Okafor',
      text: 'Confirmed — this is the documented Sequoia keepalive bug. Rolling out a config push to all affected users today (PersistentKeepalive=25). Should be transparent. Will keep this open until you confirm 24h of stable connections.' },
  ],
};

// ── Tiny primitives ─────────────────────────────────────────────────────
function Badge({ children, color, soft }) {
  const sty = soft
    ? { background: `color-mix(in oklch, ${color} 14%, white)`,
        color, border: `1px solid color-mix(in oklch, ${color} 22%, white)` }
    : { background: color, color: 'white' };
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '2px 8px', borderRadius: 999, fontSize: 11.5,
      fontWeight: 500, letterSpacing: '0.005em', lineHeight: 1.5, ...sty,
    }}>
      {children}
    </span>
  );
}

function PriorityChip({ value }) {
  const m = PRIORITY_META[value];
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
      <span style={{ width: 7, height: 7, borderRadius: '50%', background: m.dot, flexShrink: 0 }} />
      {value}
    </span>
  );
}

function StatusBadge({ value }) {
  const m = STATUS_META[value];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '3px 9px', borderRadius: 6, fontSize: 11.5, fontWeight: 500,
      background: m.bg, color: m.fg, letterSpacing: '0.005em',
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor' }} />
      {value}
    </span>
  );
}

function Avatar({ name, size = 26 }) {
  const a = AGENTS.find((x) => x.name === name) || AGENTS[5];
  return (
    <span style={{
      width: size, height: size, borderRadius: '50%',
      background: a.tone, color: 'white', display: 'inline-flex',
      alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.4, fontWeight: 600, letterSpacing: '0.02em',
      flexShrink: 0,
    }}>
      {a.initials}
    </span>
  );
}

// Date formatting
function fmtDate(iso, opts = {}) {
  const d = new Date(iso);
  const now = new Date('2026-05-20T10:00:00');
  const diffMs = now - d;
  const diffMin = Math.round(diffMs / 60000);
  const diffH = Math.round(diffMin / 60);
  const diffD = Math.round(diffH / 24);
  if (opts.relative) {
    if (diffMin < 1)  return 'just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffH < 24)   return `${diffH}h ago`;
    if (diffD < 7)    return `${diffD}d ago`;
  }
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function fmtDateTime(iso) {
  const d = new Date(iso);
  return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

// ── ScoopDesk wordmark ───────────────────────────────────────────────────
function Logo({ size = 28, color = 'currentColor', collapsed = false }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
      <span style={{
        width: size, height: size, borderRadius: 8, background: color,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative', flexShrink: 0,
      }}>
        <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="none">
          {/* stylized scoop: a half-circle with a handle, original mark */}
          <path d="M5 12a7 7 0 1 1 14 0" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
          <path d="M12 12v8" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
        </svg>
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

Object.assign(window, {
  COLORS, Icons, Icon,
  CATEGORIES, PRIORITY_META, STATUS_META, AGENTS, ISSUES, ACTIVITY,
  Badge, PriorityChip, StatusBadge, Avatar, Logo,
  fmtDate, fmtDateTime,
});
