import express from 'express'
import helmet from 'helmet'
import compression from 'compression'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import { env, isProduction, isDevelopment } from './config/env'
import { logger } from './utils/logger'
import { errorHandler, notFoundHandler } from './middleware/error'
import { apiRateLimiter, logRequest } from './middleware/rateLimit'
import { csrfTokenResponse } from './middleware/csrf'
import { prisma } from './config/prisma'

// Routes
import authRoutes from './routes/auth'
import donorRoutes from './routes/donors'
import requestRoutes from './routes/requests'
import contactRequestRoutes from './routes/contact-requests'
import campRoutes from './routes/camps'
import adminRoutes from './routes/admin'

const app = express()

// Trust proxy (for correct IP addresses behind load balancers)
app.set('trust proxy', 1)

// Security headers
app.use(
  helmet({
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: isDevelopment ? false : undefined,
    hsts: isProduction ? { maxAge: 31536000, includeSubDomains: true } : false,
  }),
)

// Compression
app.use(compression())

// Body parsing with size limits
app.use(express.json({ limit: '100kb' }))
app.use(express.urlencoded({ extended: true, limit: '100kb' }))

// Cookie parsing
app.use(cookieParser())

// CORS — allow frontend origin
app.use(
  cors({
    origin: env.frontendUrl,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'x-csrf-token', 'Authorization'],
    exposedHeaders: ['Set-Cookie'],
  }),
)

// Request logging
app.use(logRequest)

// Global rate limiter
app.use(apiRateLimiter)

// Health check
app.get('/health', (_req, res) => {
  res.json({
    success: true,
    service: 'redpulse-backend',
    status: 'healthy',
    timestamp: new Date().toISOString(),
  })
})

// CSRF token endpoint (before auth routes so frontend can fetch token)
app.get('/api/v1/csrf-token', csrfTokenResponse)

// API v1 routes
app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/donors', donorRoutes)
app.use('/api/v1/requests', requestRoutes)
app.use('/api/v1/contact-requests', contactRequestRoutes)
app.use('/api/v1/camps', campRoutes)
app.use('/api/v1/admin', adminRoutes)

// 404 handler
app.use(notFoundHandler)

// Centralized error handler (must be last)
app.use(errorHandler)

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully')
  await prisma.$disconnect()
  process.exit(0)
})

process.on('SIGINT', async () => {
  logger.info('SIGINT received, shutting down gracefully')
  await prisma.$disconnect()
  process.exit(0)
})

// Start server only if not in test mode
if (process.env.NODE_ENV !== 'test') {
  app.listen(env.port, () => {
    logger.info(`REDPULSE backend running on port ${env.port}`, {
      env: env.nodeEnv,
      frontendUrl: env.frontendUrl,
    })
  })
}

export default app
