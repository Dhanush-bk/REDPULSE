import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react'
import { INITIAL_USERS } from '../services/mockData'
import type { BloodGroup, PrivacySettings, UserAccount, UserRole } from '../types'

interface AuthContextValue {
  user: UserAccount | null
  login: (email: string, roleHint?: UserRole) => UserAccount
  registerAccount: (input: {
    name: string
    email: string
    role: UserRole
    bloodGroup?: BloodGroup
    city: string
    pinCode: string
  }) => UserAccount
  logout: () => void
  switchDemoRole: (role: UserRole) => void
  updateAccount: (updates: Partial<UserAccount>) => void
  updatePrivacy: (privacy: PrivacySettings) => void
}

const AUTH_STORAGE_KEY = 'rp_active_user_v1'

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserAccount | null>(() => {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY)
      return raw ? (JSON.parse(raw) as UserAccount) : INITIAL_USERS[0]
    } catch {
      return INITIAL_USERS[0]
    }
  })

  const persistUser = useCallback((next: UserAccount | null) => {
    setUser(next)
    try {
      if (next) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next))
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY)
      }
    } catch {
      // Ignore storage errors
    }
  }, [])

  const login = useCallback(
    (email: string, roleHint?: UserRole): UserAccount => {
      const matched =
        INITIAL_USERS.find(
          (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
        ) ??
        (roleHint
          ? INITIAL_USERS.find((u) => u.role === roleHint)
          : undefined) ?? {
          ...INITIAL_USERS[0],
          email: email.trim(),
          name: email.split('@')[0] || 'REDPULSE Member',
        }
      persistUser(matched)
      return matched
    },
    [persistUser],
  )

  const registerAccount = useCallback(
    (input: {
      name: string
      email: string
      role: UserRole
      bloodGroup?: BloodGroup
      city: string
      pinCode: string
    }): UserAccount => {
      const created: UserAccount = {
        id: `usr-${Date.now().toString().slice(-4)}`,
        name: input.name.trim(),
        email: input.email.trim(),
        role: input.role,
        bloodGroup: input.bloodGroup,
        city: input.city.trim(),
        pinCode: input.pinCode.trim(),
        verified: false,
        status: 'active',
        joinedAt: new Date().toISOString().slice(0, 10),
        availability: input.role === 'donor' ? 'available' : undefined,
        privacySettings: {
          hideFromPublicSearch: false,
          relayOnlyContact: true,
          emergencySmsAlerts: true,
          campNotifications: true,
        },
      }
      persistUser(created)
      return created
    },
    [persistUser],
  )

  const logout = useCallback(() => {
    persistUser(null)
  }, [persistUser])

  const switchDemoRole = useCallback(
    (role: UserRole) => {
      const found = INITIAL_USERS.find((u) => u.role === role) ?? INITIAL_USERS[0]
      persistUser(found)
    },
    [persistUser],
  )

  const updateAccount = useCallback(
    (updates: Partial<UserAccount>) => {
      if (!user) return
      persistUser({ ...user, ...updates })
    },
    [persistUser, user],
  )

  const updatePrivacy = useCallback(
    (privacySettings: PrivacySettings) => {
      if (!user) return
      persistUser({ ...user, privacySettings })
    },
    [persistUser, user],
  )

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        registerAccount,
        logout,
        switchDemoRole,
        updateAccount,
        updatePrivacy,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return ctx
}
