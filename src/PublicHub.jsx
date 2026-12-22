import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { supabase } from './supabase.js'
import { rowToSession } from './sessionsApi.js'
import InviteGate from './components/InviteGate.jsx'
import './publicHub.css'

export default function PublicHub({ Hub, inviteCode = '', unlockedSessionId = '', viewerPasscode = '', onUnlockInvite = () => {}, onClearInvite = () => {} }) {
  const [params] = useSearchParams()
  const { sessionId: routeSessionId } = useParams()
  const navigate = useNavigate()
  const legacySessionId = params.get('s') || ''
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let live = true
    const id = routeSessionId || legacySessionId
    const code = inviteCode.trim()

    if (!id && !code) {
      setSession(null)
      setError('')
      setLoading(false)
      return () => { live = false }
    }

    async function resolveSession() {
      setLoading(true)
      setError('')
      setSession(null)
      try {
        let query = supabase.from('sessions').select('id,name,format,status,legs,ko_size,ko_legs,group_count,group_qualifiers,use_pots,group_count_auto,group_single_table,group_quals_auto,sort_order,created_at,invite_code,is_private')
        query = id ? query.eq('id', id) : query.eq('invite_code', code)
        const { data, error: queryError } = await query.maybeSingle()
        if (queryError) throw queryError
        if (!data) throw new Error('No tournament was found for that link or access code.')
        if (!live) return
        const resolved = rowToSession(data)
        setSession(resolved)
        if (!id) navigate(`/t/${encodeURIComponent(String(resolved.id))}`, { replace: true })
      } catch (e) {
        if (live) setError(e?.message || 'Could not open this tournament.')
      } finally {
        if (live) setLoading(false)
      }
    }

    resolveSession()
    return () => { live = false }
  }, [routeSessionId, legacySessionId, inviteCode, navigate])

  if (session) {
    const isLocked = Boolean(session.is_private) && String(unlockedSessionId) !== String(session.id)
    if (isLocked) {
      return (
        <div className="hub-frame">
          <InviteGate
            key={session.id}
            sessionId={session.id}
            initialInviteCode={session.invite_code || inviteCode}
            onUnlock={(id, code, passcode) => onUnlockInvite(id, code, passcode)}
          />
          <div style={{ textAlign: 'center', marginTop: 12 }}>
            <button type="button" className="link-btn" onClick={onClearInvite}>
              ← Back to eFootball Hub
            </button>
          </div>
        </div>
      )
    }
    return (
      <div className="hub-frame">
        <Hub
          key={session.id}
          session={session}
          sessions={[session]}
          viewerPasscode={viewerPasscode}
          onSelectSession={() => {}}
          onShowAll={onClearInvite}
        />
      </div>
    )
  }

  return (
    <main className="hub-pick">
      <img src="/hero-logo.png" alt="eFootball League Hub" className="hub-pick-logo" />
      <h1>Welcome to eFootball Hub</h1>
      <p>Enter a tournament link or eight-character access code above to open a tournament.</p>
      {loading && <p>Opening tournament...</p>}
      {error && <p role="alert">{error}</p>}
    </main>
  )
}
