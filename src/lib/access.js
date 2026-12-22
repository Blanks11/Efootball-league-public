import { supabase } from '../supabase';

export function extractInviteCode(input = '') {
  const raw = String(input || '').trim();
  if (!raw) return '';

  try {
    const url = new URL(raw);
    const fromQuery = url.searchParams.get('join') || url.searchParams.get('invite');
    if (fromQuery) return fromQuery.trim();
  } catch {
    // Not a full URL; check query-string-like text or raw code
  }

  const match = raw.match(/[?&](?:join|invite)=([^&#]+)/i);
  if (match && match[1]) {
    return decodeURIComponent(match[1]).trim();
  }

  return raw;
}

export async function verifyViewerAccess(inviteCode, passcode) {
  const code = extractInviteCode(inviteCode);
  const { data, error } = await supabase.rpc('verify_viewer_access', {
    p_invite_code: code,
    p_passcode: passcode,
  });
  if (error) throw error;

  // verify_viewer_access returns a table (an array of rows), not a bare boolean.
  // A non-empty array is truthy even when its row says allowed=false.
  const rows = Array.isArray(data) ? data : (data ? [data] : []);
  return rows.some((row) => row?.allowed === true);
}

// Visitor reads: the database checks the invite code and passcode before returning anything.
export async function fetchTournamentData(inviteCode, passcode) {
  const { data, error } = await supabase.rpc('get_tournament_data', {
    p_invite_code: inviteCode,
    p_passcode: passcode || '',
  });
  if (error) throw error;
  if (!data) throw new Error('Could not open this tournament. Check the passcode.');
  return data;
}

export async function setSessionViewerPasscode(sessionId, passcode) {
  const { error } = await supabase.rpc('set_session_viewer_passcode', {
    p_session_id: sessionId,
    p_passcode: passcode,
  });
  if (error) throw error;
}

export async function signUpHost(email, password) {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
  });
  if (error) throw error;
  return data;
}

export async function signInHost(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw error;
  return data;
}

export async function signInWithGoogle() {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin,
      queryParams: { prompt: 'select_account' },
    },
  });
  if (error) throw error;
}

export async function requestPasswordReset(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  if (error) throw error;
}

export async function signOutHost() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getOwnedSession(userId) {
  if (!userId) return null;
  const { data, error } = await supabase
    .from('sessions')
    .select('id,owner_id,name,invite_code,is_private,format,status,legs,ko_size,ko_legs,group_count,group_qualifiers,use_pots,group_count_auto,group_single_table,group_quals_auto,sort_order,created_at')
    .eq('owner_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function createOwnedSession(userId, payload) {
  const existing = await getOwnedSession(userId);
  if (existing) {
    throw new Error('You already have a tournament section. Only one section is allowed per host.');
  }

  const { data, error } = await supabase
    .from('sessions')
    .insert({
      ...payload,
      owner_id: userId,
    })
    .select('id, invite_code, is_private, owner_id')
    .single();
  if (error) throw error;
  return data;
}
