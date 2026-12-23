import TkLoader from './components/TkLoader.jsx'
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from './supabase';
import { getOwnedSession, extractInviteCode } from './lib/access';
import HostAndJoinBar from './components/HostAndJoinBar';
import ErrorBoundary from './components/ErrorBoundary';
import PublicHub from './PublicHub';
import Landing from './components/Landing';
import VisitorHome from './VisitorHome';
import Admin from './Admin';
import ResetPassword from './components/ResetPassword';

function readInviteFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return extractInviteCode(params.get('join') || params.get('invite') || '');
}

export default function App() {
  const [user, setUser] = useState(null);
  const [ownedSession, setOwnedSession] = useState(null);
  const [inviteCode, setInviteCode] = useState(() => readInviteFromUrl());
  const [unlockedSessionId, setUnlockedSessionId] = useState('');
  const [viewerPasscode, setViewerPasscode] = useState('');
  const [mode, setMode] = useState('view'); // 'view' | 'studio'
  const [loadingAuth, setLoadingAuth] = useState(true);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const onboarded = useRef(false);

  const syncAuthAndOwner = useCallback(async () => {
    try {
      const { data } = await supabase.auth.getUser();
      const currentUser = data?.user || null;
      setUser(currentUser);

      if (currentUser) {
        const session = await getOwnedSession(currentUser.id);
        setOwnedSession(session);
        // Take a new host straight to setup, unless they came to watch a tournament.
        if (!session && !onboarded.current && window.location.pathname === '/' && !readInviteFromUrl()) {
          setMode('studio');
        }
        onboarded.current = true;
      } else {
        setOwnedSession(null);
        setMode('view');
        onboarded.current = false;
      }
    } catch {
      setOwnedSession(null);
    } finally {
      setLoadingAuth(false);
    }
  }, []);

  useEffect(() => {
    syncAuthAndOwner();

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      syncAuthAndOwner();
    });

    const onPopState = () => {
      setInviteCode(readInviteFromUrl());
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('efh-tournament-changed', syncAuthAndOwner);

    return () => {
      listener?.subscription?.unsubscribe();
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('efh-tournament-changed', syncAuthAndOwner);
    };
  }, [syncAuthAndOwner]);

  function handleJoinInvite(code) {
    const clean = extractInviteCode(code);
    setInviteCode(clean);
    setMode('view');

    if (clean) navigate(`/?join=${encodeURIComponent(clean)}`);
    else navigate('/');
  }

  function handleClearInvite() {
    setInviteCode('');
    setUnlockedSessionId('');
    setViewerPasscode('');
    navigate('/');
  }

  // Kept outside the loading switch below, so sign-in events don't reset the form.
  if (pathname === '/reset-password') return <ResetPassword />;

  const renderHome = (status) => (
    <Landing
      {...status}
      user={user}
      ownedSession={ownedSession}
      onJoinInvite={handleJoinInvite}
      onOpenStudio={() => setMode('studio')}
      onAuthChanged={syncAuthAndOwner}
    />
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <HostAndJoinBar
        user={user}
        ownedSession={ownedSession}
        mode={mode}
        onChangeMode={(nextMode) => {
          if (nextMode === 'studio' && !user) return;
          setMode(nextMode);
        }}
        onHome={() => { setMode('view'); handleClearInvite(); }}
        onAuthChanged={syncAuthAndOwner}
      />

      <ErrorBoundary>
        {loadingAuth ? (
          <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-zinc-400">
            <TkLoader label="Loading workspace…" />
          </div>
        ) : mode === 'studio' && user ? (
          <Admin />
        ) : (
          <Routes>
            <Route path="/t/:sessionId" element={
              <PublicHub
                Hub={VisitorHome}
                renderHome={renderHome}
                inviteCode={inviteCode}
                unlockedSessionId={unlockedSessionId}
                viewerPasscode={viewerPasscode}
                onUnlockInvite={(sessionId, code, passcode) => {
                  setUnlockedSessionId(String(sessionId || ''));
                  setViewerPasscode(String(passcode || ''));
                  if (code) setInviteCode(extractInviteCode(code));
                }}
                onClearInvite={handleClearInvite}
              />
            } />
            <Route path="*" element={
              <PublicHub
                Hub={VisitorHome}
                renderHome={renderHome}
                inviteCode={inviteCode}
                unlockedSessionId={unlockedSessionId}
                viewerPasscode={viewerPasscode}
                onUnlockInvite={(sessionId, code, passcode) => {
                  setUnlockedSessionId(String(sessionId || ''));
                  setViewerPasscode(String(passcode || ''));
                  if (code) setInviteCode(extractInviteCode(code));
                }}
                onClearInvite={handleClearInvite}
              />
            } />
          </Routes>
        )}
      </ErrorBoundary>
    </div>
  );
}
