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
  return Boolean(data);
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

export async function signOutHost() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getOwnedSession(userId) {
  if (!userId) return null;
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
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
