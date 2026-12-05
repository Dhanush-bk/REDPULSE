import { Request, Response, NextFunction } from 'express'
import rateLimit from 'express-rate-limit'
import { logger } from '../utils/logger'

// General API rate limiter
export const apiRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: process.env.NODE_ENV === 'production' ? 100 : 1000,
  message: 'Too many requests, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests, please try again later.',
      },
      meta: { timestamp: new Date().toISOString() },
    })
  },
})

// Stricter limiter for auth endpoints
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 20 : 200,
  message: 'Too many authentication attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      error: {
        code: 'AUTH_RATE_LIMIT_EXCEEDED',
        message: 'Too many authentication attempts, please try again later.',
      },
      meta: { timestamp: new Date().toISOString() },
    })
  },
})

// Registration limiter
export const registerRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: process.env.NODE_ENV === 'production' ? 10 : 100,
  message: 'Too many registrations, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
})

export function requestSizeLimit(_req: Request, _res: Response, next: NextFunction) {
  // Express built-in body parser handles size; this is a placeholder for any custom logic
  next()
}

export function logRequest(req: Request, _res: Response, next: NextFunction) {
  const start = Date.now()
  _res.on('finish', () => {
    const duration = Date.now() - start
    logger.debug('Request completed', {
      method: req.method,
      path: req.path,
      status: _res.statusCode,
      durationMs: duration,
      ip: req.ip,
    })
  })
  next()
}
