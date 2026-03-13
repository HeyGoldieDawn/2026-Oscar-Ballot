import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { CATEGORIES, TOTAL_CATEGORIES } from '../data/nominees'

export default function Admin() {
  const navigate = useNavigate()
  const memberName = localStorage.getItem('currentMember')
  const [winners, setWinners] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState<string | null>(null)
  const [saved, setSaved] = useState<string | null>(null)

  useEffect(() => {
    if (!memberName) { navigate('/'); return }
    supabase.from('winners').select('*').then(({ data }) => {
      if (data) {
        const wMap: Record<string, string> = {}
        for (const w of data) wMap[w.category] = w.winner
        setWinners(wMap)
      }
    })
  }, [memberName, navigate])

  async function setWinner(categoryName: string, winner: string) {
    setSaving(categoryName)
    await supabase.from('winners').upsert(
      { category: categoryName, winner },
      { onConflict: 'category' }
    )
    setWinners(prev => ({ ...prev, [categoryName]: winner }))
    setSaving(null)
    setSaved(categoryName)
    setTimeout(() => setSaved(prev => prev === categoryName ? null : prev), 2000)
  }

  async function clearWinner(categoryName: string) {
    setSaving(categoryName)
    await supabase.from('winners').delete().eq('category', categoryName)
    setWinners(prev => {
      const next = { ...prev }
      delete next[categoryName]
      return next
    })
    setSaving(null)
  }

  const announced = Object.keys(winners).length

  return (
    <div className="min-h-screen bg-navy pb-24 pt-4">
      <div className="sticky top-0 z-10 bg-navy/95 backdrop-blur-sm border-b border-white/10 px-4 py-3">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <div>
            <h1 className="text-gold font-bold text-lg">⚙️ Admin</h1>
            <p className="text-white/50 text-xs">Enter winners during the ceremony</p>
          </div>
          <div className="text-right">
            <div className="text-white font-bold">{announced}/{TOTAL_CATEGORIES}</div>
            <div className="text-white/40 text-xs">announced</div>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 pt-4 space-y-4">
        <div className="bg-crimson/10 border border-crimson/30 rounded-xl px-4 py-3 text-xs text-crimson/80">
          ⚠️ Entering a winner is immediate and visible to all household members.
        </div>

        {CATEGORIES.map(cat => {
          const currentWinner = winners[cat.name]
          const isSaving = saving === cat.name
          const wasSaved = saved === cat.name

          return (
            <div key={cat.id} className="bg-navy-lighter border border-white/10 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-white font-semibold text-sm">{cat.name}</h3>
                  <span className="text-white/30 text-xs">{cat.points} pt{cat.points !== 1 ? 's' : ''}</span>
                </div>
                <div className="flex items-center gap-2">
                  {isSaving && <span className="text-white/30 text-xs">saving…</span>}
                  {wasSaved && !isSaving && <span className="text-green-400 text-xs">✓ saved</span>}
                  {currentWinner && (
                    <button
                      onClick={() => clearWinner(cat.name)}
                      className="text-white/30 hover:text-crimson text-xs border border-white/10 px-2 py-1 rounded-lg transition-colors"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {currentWinner && (
                <div className="bg-gold/10 border border-gold/30 rounded-lg px-3 py-2 mb-3 text-gold text-sm font-medium">
                  🏅 {currentWinner}
                </div>
              )}

              <div className="space-y-1.5">
                {cat.nominees.map(nominee => (
                  <button
                    key={nominee}
                    onClick={() => setWinner(cat.name, nominee)}
                    disabled={isSaving}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all ${
                      currentWinner === nominee
                        ? 'bg-gold text-navy font-bold'
                        : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white border border-white/5'
                    }`}
                  >
                    {nominee}
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
