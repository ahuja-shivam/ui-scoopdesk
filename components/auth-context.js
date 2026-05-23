'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { initSuperTokensClient } from '../lib/supertokens/frontend';
import { signOut as stSignOut } from 'supertokens-web-js/recipe/session';

initSuperTokensClient();

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const router = useRouter();
  const [auth, setAuth]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/me')
      .then((r) => (r.ok ? r.json() : null))
      .then(async (user) => {
        if (!user) {
          // No valid server session — clear any stale ST client session so
          // doesSessionExist() stops returning true and the auth page shows login.
          try { await stSignOut(); } catch {}
        }
        setAuth(user);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const signOut = useCallback(async () => {
    try { await stSignOut(); } catch {}
    setAuth(null);
    router.replace('/auth');
  }, [router]);

  return (
    <AuthContext.Provider value={{ auth, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
