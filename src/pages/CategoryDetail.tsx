import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { CATEGORY_MAP } from '../data/nominees'
import NomineeSelector from '../components/NomineeSelector'
import OscarIcon from '../components/OscarIcon'
import type { Pick } from '../types'

export default function CategoryDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const memberName = localStorage.getItem('currentMember')
  const category = id ? CATEGORY_MAP[id] : null

  const [pick, setPick] = useState<Pick>({ myPick: null, academyPick: null })
  const [winner, setWinner] = useState<string | undefined>()
  const [isLocked, setIsLocked] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!memberName) { navigate('/'); return }
    if (!category) { navigate('/ballot'); return }

    async function load() {
      const [ballotRes, lockRes, winnerRes] = await Promise.all([
        supabase
          .from('ballots')
          .select('my_pick,academy_pick')
          .eq('member_name', memberName!)
          .eq('category', category!.name)
          .maybeSingle(),
        supabase
          .from('ballots')
          .select('category')
          .eq('member_name', memberName!)
          .eq('category', '__lock__')
          .maybeSingle(),
        supabase
          .from('winners')
          .select('winner')
          .eq('category', category!.name)
          .maybeSingle(),
      ])

      if (ballotRes.data) {
        setPick({ myPick: ballotRes.data.my_pick, academyPick: ballotRes.data.academy_pick })
      }
      if (lockRes.data) setIsLocked(true)
      if (winnerRes.data) setWinner(winnerRes.data.winner)
    }

    load()
  }, [memberName, category, navigate])

  async function savePick(newPick: Pick) {
    if (!memberName || !category || isLocked) return
    setSaving(true)
    setPick(newPick)

    await supabase.from('ballots').upsert(
      {
        member_name: memberName,
        category: category.name,
        my_pick: newPick.myPick,
        academy_pick: newPick.academyPick,
      },
      { onConflict: 'member_name,category' }
    )
    setSaving(false)
  }

  if (!category) return null

  const complete = pick.myPick && pick.academyPick

  return (
    <div className="min-h-screen bg-navy pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-navy/95 backdrop-blur-sm border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-3 max-w-lg mx-auto">
          <button
            onClick={() => navigate('/ballot')}
            className="text-white/60 hover:text-white text-2xl leading-none"
          >
            ‹
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-white font-bold text-base leading-tight truncate">{category.name}</h1>
            <p className="text-white/40 text-xs">{category.points} pt{category.points !== 1 ? 's' : ''}</p>
          </div>
          <div className="flex items-center gap-1 text-sm">
            {pick.myPick && <span title="My Pick">⭐</span>}
            {pick.academyPick && <OscarIcon size={16} className="align-middle" />}
            {saving && <span className="text-white/30 text-xs">saving…</span>}
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 pt-4">
        {isLocked && (
          <div className="bg-crimson/20 border border-crimson/40 rounded-xl px-4 py-3 text-crimson text-sm mb-4">
            🔒 Ballot is locked
          </div>
        )}

        {winner && (
          <div className="bg-gold/10 border border-gold/40 rounded-xl px-4 py-3 text-gold text-sm mb-4">
            🏅 Winner: <strong>{winner}</strong>
          </div>
        )}

        <NomineeSelector
          nominees={category.nominees}
          myPick={pick.myPick}
          academyPick={pick.academyPick}
          winner={winner}
          locked={isLocked}
          onMyPick={(nominee) => savePick({ ...pick, myPick: nominee })}
          onAcademyPick={(nominee) => savePick({ ...pick, academyPick: nominee })}
        />

        {complete && !isLocked && (
          <div className="mt-6">
            <button
              onClick={() => navigate('/ballot')}
              className="w-full bg-gold text-navy font-bold py-3.5 rounded-xl text-base hover:bg-gold-light active:scale-95 transition-all"
            >
              ← Back to Ballot
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
