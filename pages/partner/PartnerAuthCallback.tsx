import React, { useEffect, useRef, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

export default function PartnerAuthCallback() {
  const { user, loading, refreshUser, signOut } = useAuth();
  const { pathname } = useLocation();
  const [intent] = useState(() => sessionStorage.getItem('twilight-partner-oauth'));
  const age = Date.now() - Number(intent);
  const signup = pathname === '/partner/auth-callback' && age >= 0 && age < 600_000;
  const [choosing, setChoosing] = useState(signup);
  const [error, setError] = useState('');
  const started = useRef(false);

  useEffect(() => {
    if (loading || !user || started.current) return;
    started.current = true;
    sessionStorage.removeItem('twilight-partner-oauth');
    if (!signup || user.role !== 'user') return;
    // The database only permits this choice for a new, empty account.
    void (async () => {
      try {
        const result = await supabase.rpc('choose_initial_account_role', { p_role: 'partner' });
        if (result.error) throw result.error;
        await refreshUser();
      } catch {
        setError('Partner setup could not be completed. Sign in with a partner account or retry signup.');
      } finally {
        setChoosing(false);
      }
    })();
  }, [loading, user, signup, refreshUser]);

  if (loading) return <p role="status" className="privacy-center">Checking your account…</p>;
  if (!user) return <Navigate replace to="/partner/login" />;
  if (user.role === 'admin') return <Navigate replace to="/admin/users" />;
  if (user.role === 'partner') return <Navigate replace to="/partner/dashboard" />;
  if (choosing) return <p role="status" className="privacy-center">Preparing your partner account…</p>;
  return <main className="privacy-center">
    <h1>This account tracks a cycle</h1>
    <p>Sign in with a partner account to open the partner dashboard.</p>
    {error && <p role="alert">{error}</p>}
    <button className="reference-button" onClick={() => void signOut().catch(() => setError('Sign out failed. Please retry.'))}>Switch account</button>
    <a className="reference-button secondary" href="#/dashboard">Continue to my cycle</a>
  </main>;
}
