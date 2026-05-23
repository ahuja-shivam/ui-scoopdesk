/**
 * Resend transport for transactional emails.
 * Server-only.
 */

import { Resend } from 'resend';

function client() {
  if (!process.env.RESEND_API_KEY) throw new Error('RESEND_API_KEY is not set');
  return new Resend(process.env.RESEND_API_KEY);
}

const FROM = process.env.RESEND_FROM || 'ScoopDesk <noreply@scooper.io>';

export async function sendInviteEmail({ to, inviteUrl, firm }) {
  await client().emails.send({
    from:    FROM,
    to,
    subject: `You've been invited to ScoopDesk${firm ? ` for ${firm}` : ''}`,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;color:#1a1a1a">
        <h2 style="margin:0 0 16px;font-size:22px;font-weight:600">You're invited to ScoopDesk</h2>
        <p style="margin:0 0 12px;color:#555;line-height:1.6">
          The Scooper team has given you access to the client portal${firm ? ` for <strong>${firm}</strong>` : ''}.
          Click below to set up your account — the link expires in 7 days and can only be used once.
        </p>
        <a href="${inviteUrl}"
          style="display:inline-block;margin:20px 0;padding:12px 24px;background:#6c5ce7;color:white;
                 border-radius:8px;text-decoration:none;font-weight:500;font-size:15px">
          Accept invite &amp; set password
        </a>
        <p style="margin:24px 0 0;font-size:12px;color:#999">
          If you weren't expecting this, you can ignore this email.
        </p>
      </div>
    `,
  });
}

export async function sendPasswordResetEmail({ to, resetUrl }) {
  await client().emails.send({
    from:    FROM,
    to,
    subject: 'Reset your ScoopDesk password',
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;color:#1a1a1a">
        <h2 style="margin:0 0 16px;font-size:22px;font-weight:600">Reset your password</h2>
        <p style="margin:0 0 12px;color:#555;line-height:1.6">
          Click the button below to choose a new password for your ScoopDesk account.
          This link expires in 1 hour.
        </p>
        <a href="${resetUrl}"
          style="display:inline-block;margin:20px 0;padding:12px 24px;background:#6c5ce7;color:white;
                 border-radius:8px;text-decoration:none;font-weight:500;font-size:15px">
          Reset password
        </a>
        <p style="margin:24px 0 0;font-size:12px;color:#999">
          If you didn't request this, you can ignore this email.
        </p>
      </div>
    `,
  });
}
