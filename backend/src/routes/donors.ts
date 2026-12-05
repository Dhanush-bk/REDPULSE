import { Router } from 'express'
import { DonorController } from '../controllers/donorController'
import { authenticate, requireAuth } from '../middleware/auth'
import { csrfProtection } from '../middleware/csrf'

const router = Router()

// Public donor search (no auth required)
router.get('/search', DonorController.search)

// Protected donor routes
router.get('/me', authenticate, requireAuth, DonorController.getMe)
router.patch('/me', authenticate, requireAuth, csrfProtection, DonorController.updateProfile)
router.patch('/me/availability', authenticate, requireAuth, csrfProtection, DonorController.updateAvailability)

// Donor registration (creates donor profile for authenticated user)
router.post('', authenticate, requireAuth, csrfProtection, DonorController.register)

// Error boundary for Zod validation errors
router.use((err: unknown, _req: any, res: any, next: any) => {
  const handled = DonorController.handleZodError(err, res)
  if (handled) return handled
  next(err)
})

export default router
