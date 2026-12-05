import { motion } from 'framer-motion'
import {
  Activity,
  Droplets,
  HeartHandshake,
  Home,
  Settings,
  Shield,
  Users,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useEffect } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { pageTransitionVariants } from '../animations/variants'
import { RedPulseLogo } from '../assets/RedPulseLogo'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { useAuth } from '../hooks/useAuth'
import { useReducedMotion } from '../hooks/useReducedMotion'
import type { UserRole } from '../types'
import { cn } from '../utils/cn'

interface DashboardLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
}

const PORTAL_LINKS = [
  {
    to: '/dashboard/donor',
    label: 'Donor Dashboard',
    icon: Droplets,
  },
  {
    to: '/dashboard/requester',
    label: 'Requester Dashboard',
    icon: HeartHandshake,
  },
  {
    to: '/dashboard/admin',
    label: 'Admin Dashboard',
    icon: Shield,
  },
]

export function DashboardLayout({
  title,
  subtitle,
  children,
}: DashboardLayoutProps) {
  const { user, switchDemoRole } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const reduced = useReducedMotion()

  const portalRole: UserRole = location.pathname.includes('/admin')
    ? 'admin'
    : location.pathname.includes('/requester')
      ? 'requester'
      : 'donor'

  useEffect(() => {
    if (
      user &&
      user.email.endsWith('@redpulse.demo') &&
      user.role !== portalRole
    ) {
      switchDemoRole(portalRole)
    }
  }, [portalRole, switchDemoRole, user])

  return (
    <div className="min-h-screen bg-[#050507] text-slate-100 bg-grid-pattern flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full min-w-0 lg:w-72 shrink-0 border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-[#07080d]/90 backdrop-blur-xl p-5 flex flex-col justify-between gap-6">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="cursor-pointer text-left"
            >
              <RedPulseLogo size="sm" />
            </button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/')}
              aria-label="Back to Home"
            >
              <Home className="h-4 w-4" />
            </Button>
          </div>

          {user && (
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="min-w-0 flex-1 truncate text-sm font-semibold text-white">
                  {user.name}
                </p>
                <Badge tone="crimson" className="shrink-0">
                  {user.role.toUpperCase()}
                </Badge>
              </div>
              <p className="hidden sm:block text-xs text-slate-400 truncate">
                {user.email}
              </p>
            </div>
          )}

          <nav className="space-y-1.5">
            <p className="hidden lg:block px-2 text-[11px] font-mono uppercase tracking-widest text-slate-500">
              Dashboards
            </p>
            <div className="flex gap-1.5 overflow-x-auto pb-1 lg:block lg:space-y-1.5 lg:overflow-visible lg:pb-0">
              {PORTAL_LINKS.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors lg:gap-3',
                        isActive
                          ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                          : 'text-slate-300 hover:bg-white/[0.05] hover:text-white border border-transparent',
                      )
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label.replace(' Dashboard', '')}</span>
                  </NavLink>
                )
              })}
            </div>
          </nav>

          <div className="hidden lg:block space-y-1.5">
            <p className="px-2 text-[11px] font-mono uppercase tracking-widest text-slate-500">
              Quick Actions
            </p>
            <button
              type="button"
              onClick={() => navigate('/find-blood')}
              className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm text-slate-300 hover:bg-white/[0.05] hover:text-white cursor-pointer"
            >
              <Users className="h-4 w-4 text-rose-400" />
              <span>Find Blood Network</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/request-blood')}
              className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm text-slate-300 hover:bg-white/[0.05] hover:text-white cursor-pointer"
            >
              <Activity className="h-4 w-4 text-rose-400" />
              <span>New Blood Request</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/auth?view=settings')}
              className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm text-slate-300 hover:bg-white/[0.05] hover:text-white cursor-pointer"
            >
              <Settings className="h-4 w-4 text-slate-400" />
              <span>Account Settings</span>
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 space-y-2">
          <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            Demo Role Switcher
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {(['donor', 'requester', 'admin'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  switchDemoRole(r)
                  navigate(`/dashboard/${r}`)
                }}
                className={cn(
                  'rounded-lg py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer',
                  user?.role === r
                    ? 'bg-rose-600 text-white'
                    : 'bg-white/[0.06] text-slate-300 hover:bg-white/[0.12]',
                )}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <motion.main
        variants={reduced ? undefined : pageTransitionVariants}
        initial={reduced ? undefined : 'initial'}
        animate={reduced ? undefined : 'animate'}
        className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8"
      >
        <div className="mx-auto max-w-6xl space-y-6">
          <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-white/[0.07] pb-5">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {title}
              </h1>
              <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
            </div>
            <Badge tone="amber" className="self-start sm:self-auto">
              Fictional Demo Environment
            </Badge>
          </header>
          {children}
        </div>
      </motion.main>
    </div>
  )
}
