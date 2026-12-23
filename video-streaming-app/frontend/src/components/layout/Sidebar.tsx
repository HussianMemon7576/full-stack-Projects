import { NavLink } from 'react-router-dom'
import { Home, History, ListVideo, PlaySquare, MessageSquareText, User, X } from 'lucide-react'
import { cn } from '@/utils/cn'
import { useAuth } from '@/features/auth/hooks/useAuth'

interface Props {
  mobileOpen: boolean
  onClose: () => void
}

const baseItem =
  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors'

function SideLink({ to, icon, label, onClick, end }: { to: string; icon: React.ReactNode; label: string; onClick?: () => void; end?: boolean }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) =>
        cn(baseItem, isActive ? 'bg-[var(--surface-muted)] text-[var(--text)]' : 'text-[#3f3f3f] hover:bg-[#f6f6f6]')
      }
    >
      {icon}
      <span>{label}</span>
    </NavLink>
  )
}

export function Sidebar({ mobileOpen, onClose }: Props) {
  const { isAuthenticated } = useAuth()

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 py-3 lg:hidden border-b border-[var(--border)]">
        <span className="text-sm font-semibold">Menu</span>
        <button type="button" onClick={onClose} className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[var(--surface-muted)]" aria-label="Close menu">
          <X size={18} />
        </button>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        <SideLink to="/" end icon={<Home size={18} />} label="Home" onClick={onClose} />
        {isAuthenticated && (
          <>
            <div className="my-3 border-t border-[var(--border)]" />
            <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">You</p>
            <SideLink to="/history" icon={<History size={18} />} label="History" onClick={onClose} />
            <SideLink to="/playlists" icon={<ListVideo size={18} />} label="Playlists" onClick={onClose} />
            <SideLink to="/my-videos" icon={<PlaySquare size={18} />} label="Your videos" onClick={onClose} />
            <SideLink to="/tweets" icon={<MessageSquareText size={18} />} label="My tweets" onClick={onClose} />
            <SideLink to="/profile" icon={<User size={18} />} label="Profile" onClick={onClose} />
          </>
        )}
      </nav>
      <div className="p-4 border-t border-[var(--border)]">
        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
          Built on the existing backend API. Features without backend support are hidden.
        </p>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop */}
      <aside className="hidden lg:block w-60 flex-shrink-0">
        <div className="sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto border-r border-[var(--border)] bg-[var(--bg)]">
          {content}
        </div>
      </aside>

      {/* Mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={onClose} aria-hidden="true" />
          <aside className="absolute left-0 top-0 h-full w-72 bg-white border-r border-[var(--border)] shadow-xl">
            {content}
          </aside>
        </div>
      )}
    </>
  )
}
