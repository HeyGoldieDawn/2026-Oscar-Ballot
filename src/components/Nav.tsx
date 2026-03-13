import { NavLink, useLocation } from 'react-router-dom'
import OscarIcon from './OscarIcon'

const links: { to: string; label: string; icon: React.ReactNode }[] = [
  { to: '/ballot', label: 'Ballot', icon: '🗳️' },
  { to: '/my-ballot', label: 'My Picks', icon: '⭐' },
  { to: '/household', label: 'Household', icon: '👥' },
  { to: '/scores', label: 'Scores', icon: <OscarIcon size={20} /> },
  { to: '/admin', label: 'Admin', icon: '⚙️' },
]

export default function Nav() {
  const location = useLocation()
  if (location.pathname === '/') return null

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-navy-light border-t border-gold/20 safe-area-inset-bottom">
      <div className="flex justify-around items-center h-16 max-w-lg mx-auto px-2">
        {links.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg transition-colors min-w-0 flex-1 ${
                isActive
                  ? 'text-gold'
                  : 'text-white/50 hover:text-white/80'
              }`
            }
          >
            <span className="text-xl leading-none">{icon}</span>
            <span className="text-[10px] font-medium truncate">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
