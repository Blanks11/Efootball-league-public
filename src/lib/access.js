import { supabase } from '../supabase';

export async function verifyViewerAccess(inviteCode, passcode) {
  const { data, error } = await supabase.rpc('verify_viewer_access', {
    p_invite_code: inviteCode.trim(),
    p_passcode: passcode,
  });
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  return {
    sessionId: row?.session_id ?? null,
    allowed: Boolean(row?.allowed),
  };
}

export async function setSessionViewerPasscode(sessionId, passcode) {
  const { error } = await supabase.rpc('set_session_viewer_passcode', {
    p_session_id: sessionId,
    p_passcode: passcode,
  });
  if (error) throw error;
}

export async function createHostedSession({ name, format = 'league', legs = 1, isPrivate = true }) {
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) {
    throw new Error('Sign in as a host first.');
  }

  const { data, error } = await supabase
    .from('sessions')
    .insert({
      owner_id: authData.user.id,
      name: name.trim(),
      format,
      legs,
      is_private: isPrivate,
    })
    .select('id, invite_code, is_private')
    .single();

  if (error) throw error;
  return data;
}
