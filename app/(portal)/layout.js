'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../components/auth-context';
import { Sidebar } from '../../components/sidebar';
import { COLORS } from '../../lib/colors';

export default function PortalLayout({ children }) {
  const { auth, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !auth) {
      router.replace('/auth');
    }
  }, [auth, loading, router]);

  if (loading) return null;
  if (!auth) return null;

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      background: COLORS.bg,
      color: COLORS.ink,
    }}>
      <Sidebar />
      <main style={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'auto',
      }}>
        {children}
      </main>
    </div>
  );
}
