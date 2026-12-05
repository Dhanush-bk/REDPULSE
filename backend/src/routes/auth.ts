import { Router } from 'express'
import { AuthController } from '../controllers/authController'
import {
  authRateLimiter,
  registerRateLimiter,
} from '../middleware/rateLimit'
import { generateCsrfCookie, csrfProtection } from '../middleware/csrf'

const router = Router()

// CSRF token endpoint (public)
router.get('/csrf-token', generateCsrfCookie)

// Public auth routes
router.post('/register', registerRateLimiter, csrfProtection, AuthController.register)
router.post('/login', authRateLimiter, csrfProtection, AuthController.login)
router.post('/logout', AuthController.logout)
router.get('/me', AuthController.me)

// Password reset
router.post('/forgot-password', authRateLimiter, csrfProtection, AuthController.forgotPassword)
router.post('/reset-password', authRateLimiter, csrfProtection, AuthController.resetPassword)

// Error boundary for Zod validation errors in auth routes
router.use((err: unknown, _req: any, res: any, next: any) => {
  const handled = AuthController.handleZodError(err, res)
  if (handled) return handled
  next(err)
})

export default router
