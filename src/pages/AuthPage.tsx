import {
  ArrowRight,
  CheckCircle2,
  Droplets,
  Eye,
  EyeOff,
  HeartHandshake,
  KeyRound,
  Lock,
  Mail,
  Shield,
  ShieldCheck,
  User,
} from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { GlassCard } from '../components/ui/GlassCard'
import { useToast } from '../components/ui/ToastContext'
import { useAuth } from '../hooks/useAuth'
import type { BloodGroup, PrivacySettings, UserRole } from '../types'
import { BLOOD_GROUPS } from '../utils/bloodCompatibility'
import { cn } from '../utils/cn'

type AuthView = 'login' | 'register' | 'forgot' | 'settings'

export function AuthPage() {
  const [searchParams] = useSearchParams()
  const requestedView = searchParams.get('view')
  const initialView: AuthView =
    requestedView === 'register' ||
    requestedView === 'forgot' ||
    requestedView === 'settings'
      ? requestedView
      : 'login'
  const [view, setView] = useState<AuthView>(initialView)
  const { user, login, registerAccount, logout, updateAccount, updatePrivacy } =
    useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  // Login state
  const [loginEmail, setLoginEmail] = useState('donor@redpulse.demo')
  const [loginPassword, setLoginPassword] = useState('demo1234')
  const [showPassword, setShowPassword] = useState(false)

  // Register state
  const [regName, setRegName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regConfirm, setRegConfirm] = useState('')
  const [showRegPassword, setShowRegPassword] = useState(false)
  const [regRole, setRegRole] = useState<UserRole>('donor')
  const [regGroup, setRegGroup] = useState<BloodGroup>('O+')
  const [regCity, setRegCity] = useState('')
  const [regPin, setRegPin] = useState('')

  // Forgot state
  const [forgotEmail, setForgotEmail] = useState('')
  const [resetSent, setResetSent] = useState(false)

  const handleLogin = (e: FormEvent) => {
    e.preventDefault()
    if (!loginEmail.trim() || loginPassword.length < 6) {
      showToast('Enter a valid email and a password of 6+ characters.', 'error')
      return
    }
    const loggedIn = login(loginEmail)
    showToast(`Signed in as ${loggedIn.name}.`, 'success')
    navigate(`/dashboard/${loggedIn.role}`)
  }

  const handleDemoRole = (role: UserRole) => {
    const matched = login(
      role === 'donor'
        ? 'donor@redpulse.demo'
        : role === 'requester'
          ? 'requester@redpulse.demo'
          : 'admin@redpulse.demo',
      role,
    )
    showToast(`Demo session active: ${matched.role.toUpperCase()}.`, 'info')
    navigate(`/dashboard/${matched.role}`)
  }

  const handleRegister = (e: FormEvent) => {
    e.preventDefault()
    if (regName.trim().length < 3 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regEmail)) {
      showToast('Enter your full name and a valid email address.', 'error')
      return
    }
    if (!regCity.trim() || !/^[0-9]{5,6}$/.test(regPin)) {
      showToast('Enter a valid city and 5–6 digit PIN code.', 'error')
      return
    }
    if (regPassword.length < 8) {
      showToast('Choose a password of at least 8 characters.', 'error')
      return
    }
    if (regPassword !== regConfirm) {
      showToast('Passwords do not match.', 'error')
      return
    }
    const created = registerAccount({
      name: regName,
      email: regEmail,
      role: regRole,
      bloodGroup: regRole === 'donor' ? regGroup : undefined,
      city: regCity,
      pinCode: regPin,
    })
    showToast(`Account created for ${created.name}.`, 'success')
    navigate(`/dashboard/${created.role}`)
  }

  const handleForgot = (e: FormEvent) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotEmail)) {
      showToast('Enter a valid email address.', 'error')
      return
    }
    setResetSent(true)
    showToast('Password reset link simulated (demo mode).', 'info')
  }

  const [privacy, setPrivacy] = useState<PrivacySettings>(
    user?.privacySettings ?? {
      hideFromPublicSearch: false,
      relayOnlyContact: true,
      emergencySmsAlerts: true,
      campNotifications: true,
    },
  )
  const [profileName, setProfileName] = useState(user?.name ?? '')
  const [profileCity, setProfileCity] = useState(user?.city ?? '')

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault()
    updateAccount({ name: profileName, city: profileCity })
    updatePrivacy(privacy)
    showToast('Account and privacy settings saved.', 'success')
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <Badge tone="crimson">
            <ShieldCheck className="h-3.5 w-3.5" />
            Secure Identity Layer
          </Badge>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Access the REDPULSE Network
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            One account, role-aware portals. Donors manage availability and
            privacy; requesters coordinate hospital needs; admins oversee
            verification and camp operations.
          </p>

          <div className="space-y-3">
            {[
              { icon: Droplets, title: 'Donor Portal', desc: 'Availability, history, relay requests' },
              { icon: HeartHandshake, title: 'Requester Portal', desc: 'Create & track clinical requests' },
              { icon: Shield, title: 'Admin Console', desc: 'Verifications, camps, users, analytics' },
            ].map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.title}
                  className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5"
                >
                  <Icon className="h-5 w-5 text-rose-400 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-white">{item.title}</p>
                    <p className="text-xs text-slate-400">{item.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3.5 text-xs text-amber-200">
            Demo mode: no real credentials are validated. Use the quick role
            buttons or any email/password combination.
          </div>
        </div>

        <div className="lg:col-span-7">
          <GlassCard className="p-6 sm:p-8">
            {/* View tabs */}
            <div className="flex flex-wrap gap-2 mb-6">
              {(
                [
                  { id: 'login', label: 'Login' },
                  { id: 'register', label: 'Register' },
                  { id: 'forgot', label: 'Forgot Password' },
                  { id: 'settings', label: 'Account Settings' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setView(tab.id)}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                    view === tab.id
                      ? 'bg-rose-600 text-white'
                      : 'bg-white/[0.05] text-slate-300 hover:bg-white/[0.1]',
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {view === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-black/40 pl-10 pr-4 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-black/40 pl-10 pr-10 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-xs text-slate-400">
                    <input type="checkbox" defaultChecked className="h-4 w-4 accent-rose-600" />
                    Keep me signed in
                  </label>
                  <button
                    type="button"
                    onClick={() => setView('forgot')}
                    className="text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>

                <Button type="submit" variant="primary" className="w-full" size="lg">
                  Sign In
                  <ArrowRight className="h-4 w-4" />
                </Button>

                <div className="relative py-2 text-center">
                  <span className="relative z-10 bg-[#0b0d14] px-3 text-[11px] uppercase tracking-wider text-slate-500">
                    Quick Demo Sessions
                  </span>
                  <div className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {(['donor', 'requester', 'admin'] as const).map((role) => (
                    <Button
                      key={role}
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => handleDemoRole(role)}
                      className="capitalize"
                    >
                      {role}
                    </Button>
                  ))}
                </div>
              </form>
            )}

            {view === 'register' && (
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Aarav Mehta"
                        className="w-full rounded-xl border border-white/15 bg-black/40 pl-10 pr-4 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="email"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-white/15 bg-black/40 pl-10 pr-4 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type={showRegPassword ? 'text' : 'password'}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="8+ characters"
                        autoComplete="new-password"
                        className="w-full rounded-xl border border-white/15 bg-black/40 pl-10 pr-10 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword((p) => !p)}
                        aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-white"
                      >
                        {showRegPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type={showRegPassword ? 'text' : 'password'}
                        value={regConfirm}
                        onChange={(e) => setRegConfirm(e.target.value)}
                        placeholder="Repeat password"
                        autoComplete="new-password"
                        className="w-full rounded-xl border border-white/15 bg-black/40 pl-10 pr-4 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2">
                    Account Type
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(['donor', 'requester'] as const).map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setRegRole(role)}
                        className={cn(
                          'rounded-xl border px-3 py-2.5 text-sm capitalize transition-colors cursor-pointer',
                          regRole === role
                            ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                            : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.06]',
                        )}
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {regRole === 'donor' && (
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Blood Group
                      </label>
                      <select
                        value={regGroup}
                        onChange={(e) => setRegGroup(e.target.value as BloodGroup)}
                        className="w-full rounded-xl border border-white/15 bg-[#0b0d14] px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
                      >
                        {BLOOD_GROUPS.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      City
                    </label>
                    <input
                      type="text"
                      value={regCity}
                      onChange={(e) => setRegCity(e.target.value)}
                      placeholder="Bengaluru"
                      className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      PIN Code
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={regPin}
                      onChange={(e) => setRegPin(e.target.value.replace(/\D/g, ''))}
                      placeholder="560034"
                      className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
                    />
                  </div>
                </div>

                <Button type="submit" variant="primary" size="lg" className="w-full">
                  Create Account
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <p className="text-[11px] text-slate-500 text-center">
                  Demo registration. No real data is transmitted or stored
                  outside your browser.
                </p>
              </form>
            )}

            {view === 'forgot' && (
              <div className="space-y-4">
                {resetSent ? (
                  <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-5 text-center space-y-2">
                    <CheckCircle2 className="h-8 w-8 text-emerald-400 mx-auto" />
                    <p className="font-medium text-white">Reset Link Simulated</p>
                    <p className="text-xs text-slate-300">
                      In production, an expiring reset link would be sent to{' '}
                      <strong>{forgotEmail}</strong>. This frontend demo does
                      not dispatch emails.
                    </p>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setResetSent(false)
                        setView('login')
                      }}
                    >
                      Back to Login
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleForgot} className="space-y-4">
                    <p className="text-sm text-slate-400">
                      Enter your account email and we’ll simulate sending a
                      secure password reset link.
                    </p>
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                          type="email"
                          value={forgotEmail}
                          onChange={(e) => setForgotEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full rounded-xl border border-white/15 bg-black/40 pl-10 pr-4 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
                        />
                      </div>
                    </div>
                    <Button type="submit" variant="primary" className="w-full">
                      <KeyRound className="h-4 w-4" />
                      Send Reset Link (Simulated)
                    </Button>
                  </form>
                )}
              </div>
            )}

            {view === 'settings' && (
              <div className="space-y-5">
                {!user ? (
                  <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-4 text-sm text-rose-200">
                    No active session. Sign in first to manage account settings.
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4">
                      <div>
                        <p className="text-sm font-semibold text-white">{user.name}</p>
                        <p className="text-xs text-slate-400">{user.email}</p>
                      </div>
                      <Badge tone="crimson">{user.role.toUpperCase()}</Badge>
                    </div>

                    <form onSubmit={handleSaveSettings} className="space-y-4">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1.5">
                            Display Name
                          </label>
                          <input
                            type="text"
                            value={profileName}
                            onChange={(e) => setProfileName(e.target.value)}
                            className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1.5">
                            City
                          </label>
                          <input
                            type="text"
                            value={profileCity}
                            onChange={(e) => setProfileCity(e.target.value)}
                            className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        <p className="text-xs font-mono uppercase tracking-wider text-slate-400">
                          Privacy Controls
                        </p>
                        {(
                          [
                            {
                              key: 'hideFromPublicSearch',
                              label: 'Hide me from public donor search',
                              desc: 'Only clinical requesters can reach you via relay.',
                            },
                            {
                              key: 'relayOnlyContact',
                              label: 'Encrypted relay contact only',
                              desc: 'Never reveal phone or address automatically.',
                            },
                            {
                              key: 'emergencySmsAlerts',
                              label: 'Emergency SMS alerts',
                              desc: 'Critical-compatible blood requests nearby.',
                            },
                            {
                              key: 'campNotifications',
                              label: 'Donation camp notifications',
                              desc: 'Upcoming camps in your city.',
                            },
                          ] as const
                        ).map((item) => (
                          <label
                            key={item.key}
                            className="flex items-start justify-between gap-4 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 cursor-pointer"
                          >
                            <div>
                              <p className="text-sm text-white">{item.label}</p>
                              <p className="text-xs text-slate-400">{item.desc}</p>
                            </div>
                            <input
                              type="checkbox"
                              checked={privacy[item.key]}
                              onChange={(e) =>
                                setPrivacy((prev) => ({
                                  ...prev,
                                  [item.key]: e.target.checked,
                                }))
                              }
                              className="mt-1 h-4 w-4 accent-rose-600 shrink-0"
                            />
                          </label>
                        ))}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Button type="submit" variant="primary">
                          Save Settings
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          onClick={() => {
                            logout()
                            showToast('Signed out of demo session.', 'info')
                            setView('login')
                          }}
                        >
                          Sign Out
                        </Button>
                      </div>
                    </form>
                  </>
                )}
              </div>
            )}

            <p className="mt-6 text-center text-[11px] text-slate-500">
              Need a donor account?{' '}
              <Link to="/become-donor" className="text-rose-400 hover:text-rose-300">
                Register as a donor
              </Link>
            </p>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}
