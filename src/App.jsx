import React, { useEffect, useState, useCallback } from 'react';
import { supabase } from './supabase';
import { getOwnedSession, extractInviteCode } from './lib/access';
import HostAndJoinBar from './components/HostAndJoinBar';
import PublicHub from './PublicHub';
import Admin from './Admin';

function readInviteFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return extractInviteCode(params.get('invite') || '');
}

export default function App() {
  const [user, setUser] = useState(null);
  const [ownedSession, setOwnedSession] = useState(null);
  const [inviteCode, setInviteCode] = useState(() => readInviteFromUrl());
  const [mode, setMode] = useState('view'); // 'view' | 'studio'
  const [loadingAuth, setLoadingAuth] = useState(true);

  const syncAuthAndOwner = useCallback(async () => {
    setLoadingAuth(true);
    try {
      const { data } = await supabase.auth.getUser();
      const currentUser = data?.user || null;
      setUser(currentUser);

      if (currentUser) {
        const session = await getOwnedSession(currentUser.id);
        setOwnedSession(session);
      } else {
        setOwnedSession(null);
        setMode('view');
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

    return () => {
      listener?.subscription?.unsubscribe();
      window.removeEventListener('popstate', onPopState);
    };
  }, [syncAuthAndOwner]);

  function handleJoinInvite(code) {
    const clean = extractInviteCode(code);
    setInviteCode(clean);
    setMode('view');

    const url = new URL(window.location.href);
    if (clean) {
      url.searchParams.set('invite', clean);
    } else {
      url.searchParams.delete('invite');
    }
    window.history.pushState({}, '', url.toString());
  }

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
        onJoinInvite={handleJoinInvite}
        onAuthChanged={syncAuthAndOwner}
      />

      {loadingAuth ? (
        <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-zinc-400">
          Loading workspace...
        </div>
      ) : mode === 'studio' && user ? (
        <Admin
          user={user}
          ownedSession={ownedSession}
          onSessionUpdated={syncAuthAndOwner}
          onViewTournament={(code) => {
            if (code) handleJoinInvite(code);
            setMode('view');
          }}
        />
      ) : (
        <PublicHub
          inviteCode={inviteCode}
          ownedSession={user ? ownedSession : null}
          onOpenStudio={user ? () => setMode('studio') : null}
        />
      )}
    </div>
  );
}
