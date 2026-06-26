import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMe, useLogout } from '../hooks/useAuth'
import { GlobeIcon, MenuIcon, ProductGlyph } from './icons'

const PRODUCTS = [
  { label: 'Homes', glyph: '\u{1F3E1}', active: true },
  { label: 'Experiences', glyph: '\u{1F388}', isNew: true },
  { label: 'Services', glyph: '\u{1F6CE}', isNew: true },
]

export default function Navbar() {
  const { data: user } = useMe()
  const logout = useLogout()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = async () => {
    await logout.mutateAsync()
    setMenuOpen(false)
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-30 border-b border-hairline bg-canvas">
      <div className="mx-auto flex h-20 max-w-content items-center justify-between px-6">
        {/* Wordmark — the single Rausch brand moment */}
        <Link to="/" className="text-display-md font-bold text-primary">
          airbnb
        </Link>

        {/* Three product tabs, centered (design.md top-nav) */}
        <nav className="hidden items-center gap-8 tablet:flex">
          {PRODUCTS.map((p) => (
            <button
              key={p.label}
              type="button"
              className={`relative flex items-center gap-2 pb-1 text-nav-link ${
                p.active ? 'border-b-2 border-ink text-ink' : 'text-muted'
              }`}
            >
              <ProductGlyph glyph={p.glyph} className="text-xl" />
              {p.label}
              {p.isNew && (
                <span className="rounded-full bg-ink px-1.5 py-0.5 text-uppercase-tag uppercase text-on-primary">
                  New
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Account utilities */}
        <div className="flex items-center gap-2">
          {user && (
            <Link
              to="/host/listings/new"
              className="hidden rounded-full px-4 py-2 text-body-sm font-medium text-ink hover:bg-surface-soft tablet:block"
            >
              Become a host
            </Link>
          )}
          <button className="hidden rounded-full p-3 hover:bg-surface-soft tablet:block" aria-label="Language">
            <GlobeIcon className="h-4 w-4 text-ink" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 rounded-full border border-hairline px-3 py-2 shadow-card"
            >
              <MenuIcon className="h-4 w-4 text-ink" />
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs font-semibold text-on-primary">
                {user ? user.name.charAt(0).toUpperCase() : '\u{1F464}'}
              </span>
            </button>

            {menuOpen && (
              <div
                className="absolute right-0 mt-2 w-56 overflow-hidden rounded-md border border-hairline bg-canvas py-2 shadow-card"
                onMouseLeave={() => setMenuOpen(false)}
              >
                {user ? (
                  <>
                    <div className="px-4 py-2 text-body-sm text-muted">Hi, {user.name}</div>
                    <MenuLink to="/trips" onClick={() => setMenuOpen(false)}>My trips</MenuLink>
                    <MenuLink to="/host/listings" onClick={() => setMenuOpen(false)}>My listings</MenuLink>
                    <MenuLink to="/host/bookings" onClick={() => setMenuOpen(false)}>Reservations</MenuLink>
                    <MenuLink to="/host/listings/new" onClick={() => setMenuOpen(false)}>Add a listing</MenuLink>
                    <div className="my-1 border-t border-hairline" />
                    <button
                      onClick={handleLogout}
                      className="block w-full px-4 py-2 text-left text-body-sm text-ink hover:bg-surface-soft"
                    >
                      Log out
                    </button>
                  </>
                ) : (
                  <>
                    <MenuLink to="/login" onClick={() => setMenuOpen(false)}>Log in</MenuLink>
                    <MenuLink to="/register" onClick={() => setMenuOpen(false)}>Sign up</MenuLink>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

function MenuLink({ to, children, onClick }) {
  return (
    <Link to={to} onClick={onClick} className="block px-4 py-2 text-body-sm text-ink hover:bg-surface-soft">
      {children}
    </Link>
  )
}
