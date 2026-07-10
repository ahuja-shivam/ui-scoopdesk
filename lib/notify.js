/**
 * Outbound alerts to n8n (which fans out to Slack).
 * Server-only. Fire-and-forget — never throws into the caller.
 */

/**
 * Notify of a newly logged Critical (highest-severity) ticket.
 * No-ops silently if N8N_WEBHOOK_URL is unset, and swallows any
 * transport error so ticket creation can never fail because of it.
 */
export async function notifyCriticalTicket({ id, title, priority, project, url }) {
  const hook = process.env.N8N_WEBHOOK_URL;
  if (!hook) return;

  try {
    const res = await fetch(hook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, title, priority, project, url }),
    });
    if (!res.ok) {
      console.error('[notifyCriticalTicket]', `n8n responded ${res.status}`);
    }
  } catch (e) {
    console.error('[notifyCriticalTicket]', e.message);
  }
}
