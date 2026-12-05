import dotenv from 'dotenv'

dotenv.config()

function required(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`)
  }
  return value
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: parseInt(process.env.PORT ?? '4000', 10),
  apiBaseUrl: process.env.API_BASE_URL ?? 'http://localhost:4000',
  frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:5173',
  databaseUrl: required('DATABASE_URL'),
  sessionSecret: required('SESSION_SECRET'),
  cookieSameSite: (process.env.COOKIE_SAME_SITE ?? 'lax') as 'lax' | 'strict' | 'none',
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  sessionMaxAgeMs: parseInt(process.env.SESSION_MAX_AGE_MS ?? '86400000', 10),
  csrfSecret: required('CSRF_SECRET'),
  csrfCookieName: process.env.CSRF_COOKIE_NAME ?? 'XSRF-TOKEN',
  logLevel: process.env.LOG_LEVEL ?? 'info',
}

export const isProduction = env.nodeEnv === 'production'
export const isDevelopment = env.nodeEnv === 'development'
