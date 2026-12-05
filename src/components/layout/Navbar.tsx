import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity,
  LayoutDashboard,
  LogIn,
  Menu,
  Search,
  ShieldAlert,
  UserPlus,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { RedPulseLogo } from '../../assets/RedPulseLogo'
import { useAuth } from '../../hooks/useAuth'
import { cn } from '../../utils/cn'
import { Button } from '../ui/Button'

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/find-blood', label: 'Find Blood', icon: Search },
  { to: '/become-donor', label: 'Become a Donor', icon: UserPlus },
  { to: '/request-blood', label: 'Request Blood', icon: ShieldAlert },
]

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user } = useAuth()
  const navigate = useNavigate()

  const dashboardPath =
    user?.role === 'admin'
      ? '/dashboard/admin'
      : user?.role === 'requester'
        ? '/dashboard/requester'
        : '/dashboard/donor'

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#050507]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="focus:outline-none">
          <RedPulseLogo size="md" />
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'px-3.5 py-2 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-rose-500/15 text-rose-300 border border-rose-500/25'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.05]',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          {user ? (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate(dashboardPath)}
              >
                <LayoutDashboard className="h-4 w-4 text-rose-400" />
                <span>
                  {user.role === 'admin'
                    ? 'Admin'
                    : user.role === 'requester'
                      ? 'Requester'
                      : 'Donor'}{' '}
                  Portal
                </span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/auth?view=settings')}
              >
                <Activity className="h-4 w-4 text-emerald-400" />
                <span>Account</span>
              </Button>
            </>
          ) : (
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/auth')}
            >
              <LogIn className="h-4 w-4" />
              <span>Sign In</span>
            </Button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="md:hidden rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-white/[0.08] bg-[#08090f] overflow-hidden"
          >
            <div className="space-y-1 px-4 py-4">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'block rounded-xl px-3.5 py-2.5 text-sm font-medium',
                      isActive
                        ? 'bg-rose-500/15 text-rose-300 border border-rose-500/25'
                        : 'text-slate-300 hover:bg-white/[0.05] hover:text-white',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="pt-3 flex flex-col gap-2 border-t border-white/[0.08]">
                <Button
                  variant="secondary"
                  size="md"
                  className="w-full"
                  onClick={() => {
                    setMobileOpen(false)
                    navigate(dashboardPath)
                  }}
                >
                  <LayoutDashboard className="h-4 w-4 text-rose-400" />
                  <span>Open Dashboard</span>
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  className="w-full"
                  onClick={() => {
                    setMobileOpen(false)
                    navigate('/auth')
                  }}
                >
                  <LogIn className="h-4 w-4" />
                  <span>{user ? 'Account & Roles' : 'Sign In'}</span>
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
