import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import OscarIcon from '../components/OscarIcon'

export default function Home() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [existingMembers, setExistingMembers] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    // Check if already signed in
    const saved = localStorage.getItem('currentMember')
    if (saved) navigate('/ballot')

    // Load existing household members
    supabase
      .from('ballots')
      .select('member_name')
      .then(({ data }) => {
        if (data) {
          const unique = [...new Set(data.map((r: { member_name: string }) => r.member_name))]
          setExistingMembers(unique)
        }
        setLoading(false)
      })
  }, [navigate])

  function enter(memberName: string) {
    const trimmed = memberName.trim()
    if (!trimmed) {
      setError('Please enter a name')
      return
    }
    localStorage.setItem('currentMember', trimmed)
    navigate('/ballot')
  }

  return (
    <div className="min-h-screen bg-navy flex flex-col items-center justify-center px-4 py-12">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="mb-4 flex justify-center"><OscarIcon size={80} /></div>
        <h1 className="text-3xl font-bold text-gold leading-tight">98th Academy Awards</h1>
        <p className="text-white/60 mt-2 text-sm">Household Ballot — March 15, 2026</p>
      </div>

      {/* Name entry */}
      <div className="w-full max-w-sm space-y-4">
        <div>
          <label className="block text-white/70 text-sm font-medium mb-2">Enter your name</label>
          <input
            type="text"
            value={name}
            onChange={e => { setName(e.target.value); setError('') }}
            onKeyDown={e => e.key === 'Enter' && enter(name)}
            placeholder="e.g. Julie"
            className="w-full bg-navy-lighter border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-gold transition-colors text-base"
            autoFocus
          />
          {error && <p className="text-crimson text-xs mt-1">{error}</p>}
        </div>

        <button
          onClick={() => enter(name)}
          className="w-full bg-gold text-navy font-bold py-3.5 rounded-xl text-base transition-all hover:bg-gold-light active:scale-95 shadow-lg shadow-gold/20"
        >
          Start Voting →
        </button>

        {/* Existing members */}
        {!loading && existingMembers.length > 0 && (
          <div className="mt-6">
            <p className="text-white/40 text-xs text-center mb-3 uppercase tracking-wider">
              Or continue as
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              {existingMembers.map(member => (
                <button
                  key={member}
                  onClick={() => enter(member)}
                  className="bg-navy-lighter border border-white/20 text-white px-4 py-2 rounded-full text-sm hover:border-gold/50 hover:text-gold transition-colors"
                >
                  {member}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <p className="text-white/20 text-xs mt-12 text-center">
        Dolby Theatre, Hollywood
      </p>
    </div>
  )
}
