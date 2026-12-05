import { Router } from 'express'
import { AdminController } from '../controllers/adminController'
import { BloodBankController } from '../controllers/bloodBankController'
import { authenticate, requireAuth, requirePlatformAdmin, requireBloodBankAdminOrAbove } from '../middleware/auth'
import { csrfProtection } from '../middleware/csrf'

const router = Router()

// Admin dashboard (platform admin only)
router.get('/dashboard', authenticate, requireAuth, requirePlatformAdmin, AdminController.dashboard)

// Blood bank routes
router.get('/blood-banks', authenticate, requireAuth, BloodBankController.list)
router.post('/blood-banks', authenticate, requireAuth, requireBloodBankAdminOrAbove, csrfProtection, BloodBankController.create)
router.patch('/blood-banks/:id', authenticate, requireAuth, requireBloodBankAdminOrAbove, csrfProtection, BloodBankController.update)

// Error boundary for Zod validation errors
router.use((err: unknown, _req: any, res: any, next: any) => {
  const handled = AdminController.handleZodError(err, res)
  if (handled) return handled
  next(err)
})

export default router
