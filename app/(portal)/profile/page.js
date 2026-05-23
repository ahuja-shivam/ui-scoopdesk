'use client';

import { useAuth } from '../../../components/auth-context';
import { Topbar } from '../../../components/topbar';
import { Badge } from '../../../components/primitives';
import { COLORS } from '../../../lib/colors';

export default function ProfilePage() {
  const { auth } = useAuth();
  const user = auth || { name: 'Jordan Hale', email: 'jordan.hale@acmecorp.com', firm: 'Acme Corp' };

  return (
    <>
      <Topbar title="Profile" />
      <div style={{ padding: '32px 36px', maxWidth: 760 }}>
        <div style={{
          background: COLORS.surface,
          border: `1px solid ${COLORS.border}`,
          borderRadius: 12,
          padding: 28,
          display: 'flex',
          alignItems: 'center',
          gap: 20,
        }}>
          <span style={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            background: COLORS.primary,
            color: 'white',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 22,
            fontWeight: 500,
          }}>
            {user.name.split(' ').map((w) => w[0]).join('')}
          </span>
          <div style={{ flex: 1 }}>
            <h2 style={{
              margin: 0,
              fontSize: 20,
              fontWeight: 600,
              letterSpacing: '-0.015em',
              color: COLORS.ink,
            }}>{user.name}</h2>
            <div style={{ fontSize: 13.5, color: COLORS.inkMute, marginTop: 2 }}>{user.email}</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 10, alignItems: 'center' }}>
              <Badge color={COLORS.primary} soft>Client admin</Badge>
              <span style={{ fontSize: 12, color: COLORS.inkFaint }}>{user.firm} · since Aug 2024</span>
            </div>
          </div>
        </div>
        <div style={{
          marginTop: 16,
          padding: 22,
          background: COLORS.surface,
          border: `1px solid ${COLORS.border}`,
          borderRadius: 12,
          color: COLORS.inkMute,
          fontSize: 13.5,
        }}>
          Account settings, notification preferences, and team members would live here.
        </div>
      </div>
    </>
  );
}
