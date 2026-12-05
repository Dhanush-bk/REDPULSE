import { Router } from 'express'
import { CampController } from '../controllers/campController'
import { authenticate, requireAuth } from '../middleware/auth'
import { csrfProtection } from '../middleware/csrf'

const router = Router()

// Public camp listing
router.get('', CampController.list)

// Protected camp routes (admin only)
router.post('', authenticate, requireAuth, csrfProtection, CampController.create)
router.patch('/:id', authenticate, requireAuth, csrfProtection, CampController.update)
router.post('/:id/toggle-status', authenticate, requireAuth, csrfProtection, CampController.toggleStatus)
router.post('/:id/reserve-slot', CampController.reserveSlot)

// Error boundary for Zod validation errors
router.use((err: unknown, _req: any, res: any, next: any) => {
  const handled = CampController.handleZodError(err, res)
  if (handled) return handled
  next(err)
})

export default router
