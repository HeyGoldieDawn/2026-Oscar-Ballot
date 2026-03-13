import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { CATEGORIES, TOTAL_CATEGORIES } from '../data/nominees'
import CategoryCard from '../components/CategoryCard'
import type { BallotMap, WinnerRow } from '../types'

export default function Ballot() {
  const navigate = useNavigate()
  const memberName = localStorage.getItem('currentMember')
  const [picks, setPicks] = useState<BallotMap>({})
  const [winners, setWinners] = useState<WinnerRow[]>([])
  const [isLocked, setIsLocked] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const loadData = useCallback(async () => {
    if (!memberName) return

    const [ballotRes, winnersRes] = await Promise.all([
      supabase.from('ballots').select('*').eq('member_name', memberName),
      supabase.from('winners').select('*'),
    ])

    if (ballotRes.data) {
      const map: BallotMap = {}
      let locked = false
      for (const row of ballotRes.data) {
        if (row.category === '__lock__') { locked = true; continue }
        map[row.category] = { myPick: row.my_pick, academyPick: row.academy_pick }
      }
      setPicks(map)
      setIsLocked(locked)
    }

    if (winnersRes.data) setWinners(winnersRes.data)
  }, [memberName])

  useEffect(() => {
    if (!memberName) { navigate('/'); return }
    loadData()
  }, [memberName, navigate, loadData])

  const completedCount = CATEGORIES.filter(c => {
    const p = picks[c.name]
    return p?.myPick && p?.academyPick
  }).length

  async function handleSubmit() {
    if (!memberName || isLocked) return
    setSubmitting(true)

    // Lock all ballot rows for this member by updating a metadata row
    // We use a special category '__lock__' to track lock state
    await supabase.from('ballots').upsert(
      { member_name: memberName, category: '__lock__', my_pick: 'locked', academy_pick: 'locked' },
      { onConflict: 'member_name,category' }
    )
    setIsLocked(true)
    setSubmitting(false)
  }

  const winnerMap: Record<string, string> = {}
  for (const w of winners) winnerMap[w.category] = w.winner

  return (
    <div className="min-h-screen bg-navy pb-24 pt-4">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-navy/95 backdrop-blur-sm border-b border-white/10 px-4 py-3">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <div>
            <h1 className="text-gold font-bold text-lg">My Ballot</h1>
            <p className="text-white/50 text-xs">{memberName}</p>
          </div>
          <div className="text-right">
            <div className="text-white font-bold">{completedCount}/{TOTAL_CATEGORIES}</div>
            <div className="text-white/40 text-xs">categories</div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-2 max-w-lg mx-auto">
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gold rounded-full transition-all duration-500"
              style={{ width: `${(completedCount / TOTAL_CATEGORIES) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 pt-4 space-y-3">
        {isLocked && (
          <div className="bg-crimson/20 border border-crimson/40 rounded-xl px-4 py-3 text-crimson text-sm font-medium">
            🔒 Your ballot is locked. Good luck!
          </div>
        )}

        {CATEGORIES.map(cat => (
          <CategoryCard
            key={cat.id}
            category={cat}
            pick={picks[cat.name]}
            winner={winnerMap[cat.name]}
          />
        ))}

        {/* Submit button */}
        {!isLocked && completedCount === TOTAL_CATEGORIES && (
          <div className="pt-4 pb-2">
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="w-full bg-gold text-navy font-bold py-4 rounded-xl text-base hover:bg-gold-light active:scale-95 transition-all shadow-lg shadow-gold/20 disabled:opacity-50"
            >
              {submitting ? 'Locking…' : '🔒 Submit & Lock Ballot'}
            </button>
            <p className="text-white/30 text-xs text-center mt-2">
              You won't be able to change picks after submitting
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
