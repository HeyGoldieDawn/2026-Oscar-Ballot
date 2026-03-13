import { useNavigate } from 'react-router-dom'
import type { Category } from '../types'
import type { Pick } from '../types'
import OscarIcon from './OscarIcon'

interface Props {
  category: Category
  pick: Pick | undefined
  winner?: string
}

export default function CategoryCard({ category, pick, winner }: Props) {
  const navigate = useNavigate()
  const hasMyPick = !!pick?.myPick
  const hasAcademyPick = !!pick?.academyPick
  const complete = hasMyPick && hasAcademyPick

  const myPickCorrect = winner && pick?.myPick === winner
  const academyPickCorrect = winner && pick?.academyPick === winner

  return (
    <button
      onClick={() => navigate(`/ballot/${category.id}`)}
      className="w-full text-left bg-navy-lighter border border-white/10 rounded-xl p-4 transition-all hover:border-gold/40 active:scale-[0.98]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-white/50 text-xs font-medium uppercase tracking-wider">
              {category.points === 3 ? '★ ' : category.points === 2 ? '◆ ' : ''}
              {category.points} pt{category.points !== 1 ? 's' : ''}
            </span>
          </div>
          <h3 className="text-white font-semibold text-sm leading-tight">{category.name}</h3>

          {pick?.myPick && (
            <div className="mt-2 space-y-1">
              <div className={`text-xs flex items-center gap-1 ${myPickCorrect ? 'text-green-400' : 'text-white/60'}`}>
                <span>⭐</span>
                <span className="truncate">{pick.myPick}</span>
                {myPickCorrect && <span className="text-green-400 ml-auto shrink-0">✓</span>}
              </div>
              {pick.academyPick && (
                <div className={`text-xs flex items-center gap-1 ${academyPickCorrect ? 'text-green-400' : 'text-white/60'}`}>
                  <OscarIcon size={13} />
                  <span className="truncate">{pick.academyPick}</span>
                  {academyPickCorrect && <span className="text-green-400 ml-auto shrink-0">✓</span>}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="shrink-0 flex flex-col items-center gap-1">
          {complete ? (
            <span className="text-2xl">✅</span>
          ) : (
            <div className="w-8 h-8 rounded-full border-2 border-white/20 flex items-center justify-center">
              <span className="text-white/40 text-xs">
                {(hasMyPick ? 1 : 0) + (hasAcademyPick ? 1 : 0)}/2
              </span>
            </div>
          )}
          {winner && (
            <span className="text-gold text-xs font-bold">🏅</span>
          )}
        </div>
      </div>
    </button>
  )
}
