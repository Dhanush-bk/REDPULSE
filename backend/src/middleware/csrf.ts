import { NextFunction, Request, Response } from 'express'
import { generateCsrfToken } from '../utils/crypto'
import { env } from '../config/env'
import { errorResponse, sendJson } from '../utils/response'
import { logger } from '../utils/logger'

// In-memory CSRF token store (keyed by token, value is expiry timestamp)
// In production, consider Redis for distributed deployments
const csrfStore = new Map<string, number>()

// Cleanup expired entries every 10 minutes
setInterval(() => {
  const now = Date.now()
  for (const [key, expiry] of csrfStore) {
    if (expiry < now) csrfStore.delete(key)
  }
}, 600000)

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])
const CSRF_TOKEN_HEADER = 'x-csrf-token'
const CSRF_COOKIE_NAME = env.csrfCookieName

export function generateCsrfCookie(_req: Request, res: Response, next: NextFunction) {
  if (!res.get(CSRF_COOKIE_NAME)) {
    const token = generateCsrfToken()
    csrfStore.set(token, Date.now() + 24 * 60 * 60 * 1000) // 24h expiry
    res.cookie(CSRF_COOKIE_NAME, token, {
      httpOnly: false, // JS needs to read it for the header
      secure: env.cookieSecure,
      sameSite: env.cookieSameSite,
      path: '/',
      maxAge: 24 * 60 * 60 * 1000,
    })
  }
  next()
}

export function csrfProtection(req: Request, res: Response, next: NextFunction) {
  // Skip CSRF for safe methods and auth login/register (handled by CSRF cookie rotation)
  if (SAFE_METHODS.has(req.method)) {
    return next()
  }

  const tokenFromHeader = req.headers[CSRF_TOKEN_HEADER] as string | undefined
  const tokenFromBody = (req.body as Record<string, unknown>)?._csrf as string | undefined
  const token = tokenFromHeader ?? tokenFromBody

  if (!token) {
    logger.warn('CSRF token missing', { method: req.method, path: req.path })
    const response = errorResponse(
      'CSRF_TOKEN_REQUIRED',
      'CSRF token is required for this request.',
    )
    return sendJson(res, response.statusCode, response.body)
  }

  const expiry = csrfStore.get(token)
  if (!expiry || expiry < Date.now()) {
    logger.warn('CSRF token invalid or expired', { path: req.path })
    const response = errorResponse(
      'CSRF_TOKEN_INVALID',
      'CSRF token is invalid or expired. Please refresh the page.',
    )
    return sendJson(res, response.statusCode, response.body)
  }

  next()
}

export function csrfTokenResponse(_req: Request, res: Response) {
  const token = generateCsrfToken()
  csrfStore.set(token, Date.now() + 24 * 60 * 60 * 1000)
  res.cookie(CSRF_COOKIE_NAME, token, {
    httpOnly: false,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
    maxAge: 24 * 60 * 60 * 1000,
  })
  return res.json({ csrfToken: token })
}
