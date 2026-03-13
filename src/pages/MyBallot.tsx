import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { CATEGORIES } from '../data/nominees'
import OscarIcon from '../components/OscarIcon'
import type { BallotMap, WinnerRow } from '../types'

export default function MyBallot() {
  const navigate = useNavigate()
  const memberName = localStorage.getItem('currentMember')
  const [picks, setPicks] = useState<BallotMap>({})
  const [winners, setWinners] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!memberName) { navigate('/'); return }

    async function load() {
      const [ballotRes, winnersRes] = await Promise.all([
        supabase.from('ballots').select('*').eq('member_name', memberName!),
        supabase.from('winners').select('*'),
      ])

      if (ballotRes.data) {
        const map: BallotMap = {}
        for (const row of ballotRes.data) {
          if (row.category !== '__lock__') {
            map[row.category] = { myPick: row.my_pick, academyPick: row.academy_pick }
          }
        }
        setPicks(map)
      }

      if (winnersRes.data) {
        const wMap: Record<string, string> = {}
        for (const w of winnersRes.data as WinnerRow[]) wMap[w.category] = w.winner
        setWinners(wMap)
      }
    }

    load()
  }, [memberName, navigate])

  const completedCount = CATEGORIES.filter(c => {
    const p = picks[c.name]
    return p?.myPick && p?.academyPick
  }).length

  function changeMember() {
    localStorage.removeItem('currentMember')
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-navy pb-24 pt-4">
      <div className="sticky top-0 z-10 bg-navy/95 backdrop-blur-sm border-b border-white/10 px-4 py-3">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <div>
            <h1 className="text-gold font-bold text-lg">My Picks</h1>
            <p className="text-white/50 text-xs">{memberName} · {completedCount}/{CATEGORIES.length} complete</p>
          </div>
          <button
            onClick={changeMember}
            className="text-white/40 hover:text-white/80 text-xs border border-white/20 px-3 py-1.5 rounded-lg transition-colors"
          >
            Switch
          </button>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 pt-4 space-y-3">
        {CATEGORIES.map(cat => {
          const p = picks[cat.name]
          const winner = winners[cat.name]
          const myCorrect = winner && p?.myPick === winner
          const academyCorrect = winner && p?.academyPick === winner

          return (
            <div key={cat.id} className="bg-navy-lighter border border-white/10 rounded-xl p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-semibold text-sm">{cat.name}</h3>

                  {p?.myPick ? (
                    <div className="mt-2 space-y-1.5">
                      <div className={`text-xs flex items-center gap-1.5 ${myCorrect ? 'text-green-400' : winner ? 'text-crimson/80' : 'text-white/60'}`}>
                        <span>⭐</span>
                        <span className="truncate">{p.myPick}</span>
                        {myCorrect && <span className="ml-auto shrink-0">✓ +{cat.points + (p.myPick !== p.academyPick ? 1 : 0)}</span>}
                      </div>
                      <div className={`text-xs flex items-center gap-1.5 ${academyCorrect ? 'text-green-400' : winner ? 'text-crimson/80' : 'text-white/60'}`}>
                        <OscarIcon size={13} />
                        <span className="truncate">{p.academyPick ?? '—'}</span>
                        {academyCorrect && <span className="ml-auto shrink-0">✓ +{cat.points}</span>}
                      </div>
                    </div>
                  ) : (
                    <p className="text-white/30 text-xs mt-1">No picks yet</p>
                  )}

                  {winner && (
                    <p className="text-gold/70 text-xs mt-2">🏅 Winner: {winner}</p>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
