import { NextFunction, Request, Response } from 'express'
import { prisma } from '../config/prisma'
import { generateCsrfToken } from '../utils/crypto'
import { env } from '../config/env'
import { errorResponse, sendJson } from '../utils/response'
import { logger } from '../utils/logger'

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string
    email: string
    role: string
    name: string
  }
  csrfToken?: string
}

const SESSION_COOKIE_NAME = 'rp_session'

export async function authenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  const token = req.cookies?.[SESSION_COOKIE_NAME]

  if (!token) {
    return next() // No session, continue as unauthenticated
  }

  try {
    const session = await prisma.session.findUnique({
      where: { token },
      include: { user: true },
    })

    if (!session || session.expiresAt < new Date()) {
      // Expired or missing session — clear cookie
      if (session) {
        await prisma.session.delete({ where: { id: session.id } }).catch(() => {})
      }
      res.clearCookie(SESSION_COOKIE_NAME, {
        httpOnly: true,
        secure: env.cookieSecure,
        sameSite: env.cookieSameSite,
        path: '/',
      })
      return next()
    }

    // Rotate session token after login and periodically
    if (Date.now() > session.expiresAt.getTime() - env.sessionMaxAgeMs / 2) {
      const newToken = generateCsrfToken() // reuse as secure random
      await prisma.session.update({
        where: { id: session.id },
        data: { token: newToken },
      })
      res.cookie(SESSION_COOKIE_NAME, newToken, {
        httpOnly: true,
        secure: env.cookieSecure,
        sameSite: env.cookieSameSite,
        path: '/',
        maxAge: env.sessionMaxAgeMs,
      })
      req.csrfToken = newToken
    }

    req.user = {
      id: session.user.id,
      email: session.user.email,
      role: session.user.role,
      name: session.user.name,
    }

    next()
  } catch (error) {
    logger.error('Session authentication error', { error: (error as Error).message })
    next() // Fail open for middleware; routes can require auth explicitly
  }
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  if (!req.user) {
    const response = errorResponse('AUTHENTICATION_REQUIRED', 'You must be signed in to access this resource.')
    return sendJson(res, response.statusCode, response.body)
  }
  next()
}

export function requireRole(...allowedRoles: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      const response = errorResponse('AUTHENTICATION_REQUIRED', 'You must be signed in to access this resource.')
      return sendJson(res, response.statusCode, response.body)
    }
    if (!allowedRoles.includes(req.user.role)) {
      const response = errorResponse('INSUFFICIENT_ROLE', 'You do not have permission to access this resource.')
      return sendJson(res, response.statusCode, response.body)
    }
    next()
  }
}

export function requirePlatformAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  return requireRole('PLATFORM_ADMIN')(req, res, next)
}

export function requireBloodBankAdminOrAbove(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  return requireRole('PLATFORM_ADMIN', 'BLOOD_BANK_ADMIN')(req, res, next)
}
