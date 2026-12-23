import { Link, useNavigate } from "react-router-dom"
import { Menu, PlaySquare, Upload, LogOut, User, LogIn, Search } from "lucide-react"
import { useAuth } from "@/features/auth/hooks/useAuth"
import { Avatar } from "@/components/ui/Avatar"
import { Button } from "@/components/ui/Button"
import { useState, useRef, useEffect } from "react"

export function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [q, setQ] = useState("")
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener("mousedown", onDoc)
    return () => document.removeEventListener("mousedown", onDoc)
  }, [])

  const handleLogout = async () => {
    setMenuOpen(false)
    await logout()
    navigate("/")
  }

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = q.trim()
    if (!trimmed) return
    navigate(`/search?q=${encodeURIComponent(trimmed)}`)
  }

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[var(--border)] bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="container-page flex h-14 items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onMenuClick} className="inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-[var(--surface-muted)] lg:hidden" aria-label="Open menu">
            <Menu size={20} />
          </button>
          <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight text-[var(--text)]">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary)] text-white">
              <PlaySquare size={18} />
            </span>
            <span className="text-[15px]">Stream</span>
          </Link>
        </div>

        <form onSubmit={onSearch} className="hidden sm:flex flex-1 max-w-xl px-4">
          <div className="flex w-full items-center rounded-full border border-[var(--border)] bg-[var(--surface-muted)] overflow-hidden focus-within:ring-2 focus-within:ring-[#d6d6d6]">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search videos and channels"
              className="h-10 w-full bg-transparent px-4 text-sm outline-none placeholder:text-[#8a8a8a]"
              aria-label="Search"
            />
            <button type="submit" className="inline-flex h-10 w-12 items-center justify-center border-l border-[var(--border)] hover:bg-[#eaeaea]" aria-label="Search">
              <Search size={18} />
            </button>
          </div>
        </form>

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <div className="relative" ref={menuRef}>
              <button type="button" onClick={() => setMenuOpen((v) => !v)} className="rounded-full ring-offset-2 focus:outline-none focus:ring-2 focus:ring-black/10" aria-label="User menu">
                <Avatar src={user?.avatar?.url} name={user?.fullName} size={34} />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl border border-[var(--border)] bg-white p-1.5 shadow-lg">
                  <div className="px-3 py-2 border-b border-[var(--border)] mb-1">
                    <p className="text-sm font-medium text-[var(--text)] truncate">{user?.fullName}</p>
                    <p className="text-xs text-[var(--text-muted)] truncate">{user?.username}</p>
                  </div>
                  <Link to="/upload" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-[var(--surface-muted)]">
                    <Upload size={16} /> Upload video
                  </Link>
                  <Link to="/my-videos" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-[var(--surface-muted)]">
                    <PlaySquare size={16} /> Your videos
                  </Link>
                  <Link to="/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-[var(--surface-muted)]">
                    <User size={16} /> Profile
                  </Link>
                  <button type="button" onClick={handleLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-[var(--surface-muted)] text-left">
                    <LogOut size={16} /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login">
                <Button variant="secondary" size="sm" className="gap-2">
                  <LogIn size={16} />
                  <span>Sign in</span>
                </Button>
              </Link>
              <Link to="/register" className="hidden sm:inline-block">
                <Button size="sm">Sign up</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
      {/* mobile search */}
      <form onSubmit={onSearch} className="sm:hidden border-t border-[var(--border)] px-4 py-2">
        <div className="flex w-full items-center rounded-full border border-[var(--border)] bg-[var(--surface-muted)] overflow-hidden">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="h-9 w-full bg-transparent px-4 text-sm outline-none" aria-label="Search" />
          <button type="submit" className="inline-flex h-9 w-11 items-center justify-center border-l border-[var(--border)]" aria-label="Search"><Search size={16} /></button>
        </div>
      </form>
    </header>
  )
}
