"use client";

// "Login as Merchant" landing page. The backend's merchant list opens
// /auth/impersonate?code=<one-time code>; the code is swapped here for a
// short-lived merchant key (the merchant's own sessions are not touched).
import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import axios from 'axios';
import { removeAuthToken, setAuthToken } from '@/lib/auth';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001';

function Impersonate() {
  const params = useSearchParams();
  const [error, setError] = useState('');
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const code = params.get('code') || '';
    // Drop the code from the address bar / history right away.
    window.history.replaceState(null, '', '/auth/impersonate');
    (async () => {
      try {
        const { data } = await axios.post(`${API_BASE_URL}/impersonate`, { code });
        if (!data?.success || !data.api_key) {
          setError(data?.message || 'This login link is invalid or has expired.');
          return;
        }
        const { api_key, expires_in, ...rest } = data;
        try { localStorage.removeItem('user'); } catch { /* ignore */ }
        removeAuthToken();
        setAuthToken(api_key, typeof expires_in === 'number' ? expires_in : undefined);
        localStorage.setItem('user', JSON.stringify({ ...rest, groups: rest.groups || [] }));
        // Full reload so AuthProvider picks up the new user.
        window.location.href = '/';
      } catch (e: any) {
        setError(e?.response?.data?.message || e?.message || 'Could not log in as this merchant.');
      }
    })();
  }, [params]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      {error ? (
        <div className="max-w-md text-center">
          <p className="text-red-600 font-semibold mb-2">Login as Merchant failed</p>
          <p className="text-gray-600">{error}</p>
        </div>
      ) : (
        <p className="text-gray-600">Signing in as merchant…</p>
      )}
    </div>
  );
}

export default function ImpersonatePage() {
  return (
    <Suspense fallback={null}>
      <Impersonate />
    </Suspense>
  );
}
