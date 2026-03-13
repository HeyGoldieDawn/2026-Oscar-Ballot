import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { computeScores, getMaxPossibleScore } from '../utils/scoring'
import { TOTAL_CATEGORIES } from '../data/nominees'
import OscarIcon from '../components/OscarIcon'
import type { BallotRow, WinnerRow, MemberScore } from '../types'

export default function Scoreboard() {
  const navigate = useNavigate()
  const memberName = localStorage.getItem('currentMember')
  const [scores, setScores] = useState<MemberScore[]>([])
  const [tasteScores, setTasteScores] = useState<MemberScore[]>([])
  const [maxScore, setMaxScore] = useState(0)
  const [winnersCount, setWinnersCount] = useState(0)
  const [confettiItems, setConfettiItems] = useState<number[]>([])

  const load = useCallback(async () => {
    const [ballotsRes, winnersRes] = await Promise.all([
      supabase.from('ballots').select('*').neq('category', '__lock__'),
      supabase.from('winners').select('*'),
    ])

    const ballots: BallotRow[] = ballotsRes.data ?? []
    const winners: WinnerRow[] = winnersRes.data ?? []

    const computed = computeScores(ballots, winners)
    const byTaste = [...computed].sort((a, b) => b.tasteScore - a.tasteScore)

    setScores(computed)
    setTasteScores(byTaste)
    setMaxScore(getMaxPossibleScore(winners))
    setWinnersCount(winners.length)

    // Trigger confetti if user is in top spot
    const myScore = computed.find(s => s.memberName === memberName)
    const topScore = computed[0]?.predictionScore ?? 0
    if (myScore && myScore.predictionScore === topScore && topScore > 0) {
      setConfettiItems(Array.from({ length: 20 }, (_, i) => i))
      setTimeout(() => setConfettiItems([]), 3000)
    }
  }, [memberName])

  useEffect(() => {
    if (!memberName) { navigate('/'); return }
    load()
    const interval = setInterval(load, 10000)
    return () => clearInterval(interval)
  }, [memberName, navigate, load])

  const medals = ['🥇', '🥈', '🥉']

  return (
    <div className="min-h-screen bg-navy pb-24 pt-4">
      {/* Confetti */}
      {confettiItems.length > 0 && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {confettiItems.map(i => (
            <div
              key={i}
              className="absolute animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 60}%`,
                fontSize: '1.5rem',
                animationDelay: `${i * 0.1}s`,
                animationDuration: '0.8s',
              }}
            >
              {[<span key="party">🎉</span>, <span key="star">⭐</span>, <OscarIcon key="oscar" size={24} />, <span key="sparkle">✨</span>, <span key="tada">🎊</span>][i % 5]}
            </div>
          ))}
        </div>
      )}

      {/* Header */}
      <div className="sticky top-0 z-10 bg-navy/95 backdrop-blur-sm border-b border-white/10 px-4 py-3">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <h1 className="text-gold font-bold text-lg">Scoreboard</h1>
          <div className="text-right">
            <div className="text-white text-sm font-medium">{winnersCount}/{TOTAL_CATEGORIES} announced</div>
            <div className="text-white/40 text-xs">updates every 10s</div>
          </div>
        </div>
      </div>

      {scores.length === 0 ? (
        <div className="text-center text-white/40 pt-20 px-4">
          <p className="text-4xl mb-4">⏳</p>
          <p>Scores will appear once winners are entered during the ceremony.</p>
        </div>
      ) : (
        <div className="max-w-lg mx-auto px-4 pt-4 space-y-6">
          {/* Prediction Leaderboard */}
          <div>
            <h2 className="text-white/60 text-xs font-medium uppercase tracking-wider mb-3 flex items-center gap-2">
              <OscarIcon size={16} /> Prediction Score
              <span className="text-white/30">— who predicted the Academy best</span>
            </h2>
            <div className="space-y-2">
              {scores.map((s, i) => (
                <div
                  key={s.memberName}
                  className={`rounded-xl border p-4 flex items-center gap-4 ${
                    s.memberName === memberName
                      ? 'border-gold/40 bg-gold/5'
                      : 'border-white/10 bg-navy-lighter'
                  }`}
                >
                  <span className="text-2xl w-8 text-center">{medals[i] ?? `${i + 1}`}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`font-bold ${s.memberName === memberName ? 'text-gold' : 'text-white'}`}>
                        {s.memberName}
                      </span>
                      {s.memberName === memberName && <span className="text-gold text-xs">(you)</span>}
                    </div>
                    <div className="text-white/40 text-xs mt-0.5">
                      {s.predictionCorrect} correct pick{s.predictionCorrect !== 1 ? 's' : ''}
                    </div>
                    {/* Score bar */}
                    <div className="mt-2 h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gold rounded-full transition-all duration-700"
                        style={{ width: maxScore > 0 ? `${(s.predictionScore / maxScore) * 100}%` : '0%' }}
                      />
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-gold font-bold text-xl">{s.predictionScore}</div>
                    <div className="text-white/30 text-xs">pts</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Taste Leaderboard */}
          <div>
            <h2 className="text-white/60 text-xs font-medium uppercase tracking-wider mb-3 flex items-center gap-2">
              <span>⭐</span> Taste Score
              <span className="text-white/30">— your personal picks vs the winners</span>
            </h2>
            <div className="space-y-2">
              {tasteScores.map((s, i) => (
                <div
                  key={s.memberName}
                  className={`rounded-xl border p-4 flex items-center gap-4 ${
                    s.memberName === memberName
                      ? 'border-crimson/40 bg-crimson/5'
                      : 'border-white/10 bg-navy-lighter'
                  }`}
                >
                  <span className="text-2xl w-8 text-center">{medals[i] ?? `${i + 1}`}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`font-bold ${s.memberName === memberName ? 'text-crimson' : 'text-white'}`}>
                        {s.memberName}
                      </span>
                    </div>
                    <div className="text-white/40 text-xs mt-0.5">
                      {s.tasteCorrect} correct · includes bonus pts
                    </div>
                    <div className="mt-2 h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-crimson rounded-full transition-all duration-700"
                        style={{ width: maxScore > 0 ? `${(s.tasteScore / (maxScore + 23)) * 100}%` : '0%' }}
                      />
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-crimson font-bold text-xl">{s.tasteScore}</div>
                    <div className="text-white/30 text-xs">pts</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
