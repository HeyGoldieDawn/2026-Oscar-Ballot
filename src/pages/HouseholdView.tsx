import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { CATEGORIES } from '../data/nominees'
import OscarIcon from '../components/OscarIcon'
import type { BallotRow, WinnerRow } from '../types'

type ViewMode = 'prediction' | 'taste'

export default function HouseholdView() {
  const navigate = useNavigate()
  const memberName = localStorage.getItem('currentMember')
  const [allBallots, setAllBallots] = useState<BallotRow[]>([])
  const [winners, setWinners] = useState<Record<string, string>>({})
  const [members, setMembers] = useState<string[]>([])
  const [viewMode, setViewMode] = useState<ViewMode>('prediction')

  const load = useCallback(async () => {
    const [ballotsRes, winnersRes] = await Promise.all([
      supabase.from('ballots').select('*').neq('category', '__lock__'),
      supabase.from('winners').select('*'),
    ])

    if (ballotsRes.data) {
      setAllBallots(ballotsRes.data)
      const uniqueMembers = [...new Set(ballotsRes.data.map((b: BallotRow) => b.member_name))]
      setMembers(uniqueMembers)
    }

    if (winnersRes.data) {
      const wMap: Record<string, string> = {}
      for (const w of winnersRes.data as WinnerRow[]) wMap[w.category] = w.winner
      setWinners(wMap)
    }
  }, [])

  useEffect(() => {
    if (!memberName) { navigate('/'); return }
    load()
    const interval = setInterval(load, 10000)
    return () => clearInterval(interval)
  }, [memberName, navigate, load])

  // Build a lookup: member -> category -> pick
  const pickLookup: Record<string, Record<string, BallotRow>> = {}
  for (const ballot of allBallots) {
    if (!pickLookup[ballot.member_name]) pickLookup[ballot.member_name] = {}
    pickLookup[ballot.member_name][ballot.category] = ballot
  }

  function getCellStatus(memberPick: BallotRow | undefined, catName: string): 'correct' | 'wrong' | 'pending' | 'empty' {
    const winner = winners[catName]
    if (!winner) return 'pending'

    const pick = viewMode === 'prediction' ? memberPick?.academy_pick : memberPick?.my_pick
    if (!pick) return 'empty'
    return pick === winner ? 'correct' : 'wrong'
  }

  const cellClasses: Record<string, string> = {
    correct: 'bg-green-500/20 text-green-400 border-green-500/30',
    wrong: 'bg-crimson/20 text-crimson border-crimson/30',
    pending: 'bg-white/5 text-white/50 border-white/10',
    empty: 'bg-white/5 text-white/20 border-white/10',
  }

  return (
    <div className="min-h-screen bg-navy pb-24 pt-4">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-navy/95 backdrop-blur-sm border-b border-white/10 px-4 py-3">
        <div className="flex items-center justify-between max-w-full">
          <h1 className="text-gold font-bold text-lg">Household</h1>
          <div className="flex bg-navy-lighter rounded-lg p-0.5 border border-white/10">
            <button
              onClick={() => setViewMode('prediction')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${viewMode === 'prediction' ? 'bg-gold text-navy' : 'text-white/60'}`}
            >
              <><OscarIcon size={13} className="mr-1" />Prediction</>
            </button>
            <button
              onClick={() => setViewMode('taste')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${viewMode === 'taste' ? 'bg-gold text-navy' : 'text-white/60'}`}
            >
              ⭐ My Pick
            </button>
          </div>
        </div>
      </div>

      {members.length === 0 ? (
        <div className="text-center text-white/40 pt-20 px-4">
          <p className="text-4xl mb-4">👥</p>
          <p>No household members have started voting yet.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-max w-full border-collapse">
            <thead>
              <tr className="bg-navy-light border-b border-white/10">
                <th className="sticky left-0 bg-navy-light z-10 text-left px-4 py-3 text-white/50 text-xs font-medium w-40 min-w-[160px]">
                  Category
                </th>
                {members.map(m => (
                  <th
                    key={m}
                    className={`px-3 py-3 text-xs font-medium text-center w-28 min-w-[112px] ${
                      m === memberName ? 'text-gold' : 'text-white/70'
                    }`}
                  >
                    {m}
                    {m === memberName && <span className="ml-1 text-gold">•</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CATEGORIES.map((cat, i) => (
                <tr key={cat.id} className={i % 2 === 0 ? 'bg-navy' : 'bg-navy-light/30'}>
                  <td className="sticky left-0 bg-inherit z-10 px-4 py-2 text-white/70 text-xs border-r border-white/5 w-40 min-w-[160px]">
                    {cat.name}
                  </td>
                  {members.map(m => {
                    const memberPick = pickLookup[m]?.[cat.name]
                    const status = getCellStatus(memberPick, cat.name)
                    const displayPick = viewMode === 'prediction' ? memberPick?.academy_pick : memberPick?.my_pick

                    return (
                      <td key={m} className="px-2 py-1.5 text-center w-28 min-w-[112px]">
                        <div className={`rounded-lg border px-2 py-1 text-xs leading-tight ${cellClasses[status]}`}>
                          {displayPick ? (
                            <span className="block truncate max-w-[90px]" title={displayPick}>
                              {displayPick.length > 15 ? displayPick.slice(0, 14) + '…' : displayPick}
                            </span>
                          ) : (
                            <span>—</span>
                          )}
                        </div>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Legend */}
      <div className="fixed bottom-20 left-0 right-0 pointer-events-none">
        <div className="max-w-sm mx-auto px-4">
          <div className="bg-navy-light/90 backdrop-blur-sm border border-white/10 rounded-xl px-4 py-2 flex gap-4 text-xs justify-center pointer-events-auto">
            <span className="text-green-400">■ Correct</span>
            <span className="text-crimson">■ Wrong</span>
            <span className="text-white/40">■ Pending</span>
          </div>
        </div>
      </div>
    </div>
  )
}
