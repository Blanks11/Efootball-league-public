import { useEffect } from 'react'
import { supabase } from './supabase.js'
import { fetchTournamentData } from './lib/access.js'

// Keeps results current: realtime when enabled, plus a check every 20 seconds.
export default function useLiveResults(sessionId, inviteCode, passcode, setPlayers, setMatches, setRatings, setGroups) {
  useEffect(() => {
    let live = true
    const same = data => prev => (JSON.stringify(prev) === JSON.stringify(data) ? prev : data)

    async function refresh() {
      if (document.hidden) return
      try {
        const data = await fetchTournamentData(inviteCode, passcode)
        if (!live) return
        setPlayers(same(data.players))
        setMatches(same(data.matches))
        setRatings(same(data.ratings))
        setGroups(same(data.groups))
      } catch {
        // Keep the last known results if a refresh fails.
      }
    }

    const channel = supabase
      .channel('results-' + sessionId)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'matches', filter: 'session_id=eq.' + sessionId }, refresh)
      .subscribe()
    const timer = setInterval(refresh, 20000)
    document.addEventListener('visibilitychange', refresh)

    return () => {
      live = false
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
      supabase.removeChannel(channel)
    }
  }, [sessionId, inviteCode, passcode, setPlayers, setMatches, setRatings, setGroups])
}
