import OscarIcon from './OscarIcon'

interface Props {
  nominees: string[]
  myPick: string | null
  academyPick: string | null
  onMyPick: (nominee: string) => void
  onAcademyPick: (nominee: string) => void
  winner?: string
  locked?: boolean
}

export default function NomineeSelector({
  nominees,
  myPick,
  academyPick,
  onMyPick,
  onAcademyPick,
  winner,
  locked,
}: Props) {
  return (
    <div className="space-y-3">
      {/* Legend */}
      <div className="flex gap-4 text-xs text-white/50 mb-1">
        <span className="flex items-center gap-1"><span>⭐</span> My Pick</span>
        <span className="flex items-center gap-1"><OscarIcon size={14} /> Academy Prediction</span>
      </div>

      {nominees.map((nominee) => {
        const isMyPick = myPick === nominee
        const isAcademyPick = academyPick === nominee
        const isWinner = winner === nominee

        return (
          <div
            key={nominee}
            className={`rounded-xl border transition-all ${
              isWinner
                ? 'border-gold bg-gold/10'
                : isMyPick || isAcademyPick
                ? 'border-gold/40 bg-navy-lighter'
                : 'border-white/10 bg-navy-lighter'
            }`}
          >
            <div className="px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <span className={`text-sm font-medium flex-1 min-w-0 ${isWinner ? 'text-gold' : 'text-white'}`}>
                  {isWinner && <span className="mr-1">🏅</span>}
                  {nominee}
                </span>

                <div className="flex gap-2 shrink-0">
                  {/* My Pick button */}
                  <button
                    disabled={locked}
                    onClick={() => onMyPick(nominee)}
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-base transition-all ${
                      isMyPick
                        ? 'bg-gold text-navy shadow-lg shadow-gold/30 scale-110'
                        : locked
                        ? 'bg-white/5 text-white/20 cursor-not-allowed'
                        : 'bg-white/10 text-white/40 hover:bg-white/20 hover:text-white/80'
                    }`}
                    title="My Pick"
                  >
                    ⭐
                  </button>

                  {/* Academy Prediction button */}
                  <button
                    disabled={locked}
                    onClick={() => onAcademyPick(nominee)}
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-base transition-all ${
                      isAcademyPick
                        ? 'bg-crimson text-white shadow-lg shadow-crimson/30 scale-110'
                        : locked
                        ? 'bg-white/5 text-white/20 cursor-not-allowed'
                        : 'bg-white/10 text-white/40 hover:bg-white/20 hover:text-white/80'
                    }`}
                    title="Academy Prediction"
                  >
                    <OscarIcon size={22} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
