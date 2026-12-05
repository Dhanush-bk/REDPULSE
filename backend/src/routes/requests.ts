import { Router } from 'express'
import { RequestController } from '../controllers/requestController'
import { authenticate, requireAuth } from '../middleware/auth'
import { csrfProtection } from '../middleware/csrf'

const router = Router()

// Protected request routes
router.post('', authenticate, requireAuth, csrfProtection, RequestController.create)
router.get('', authenticate, requireAuth, RequestController.list)
router.get('/:id', authenticate, requireAuth, RequestController.getById)
router.patch('/:id', authenticate, requireAuth, csrfProtection, RequestController.update)
router.post('/:id/cancel', authenticate, requireAuth, csrfProtection, RequestController.cancel)

// Error boundary for Zod validation errors
router.use((err: unknown, _req: any, res: any, next: any) => {
  const handled = RequestController.handleZodError(err, res)
  if (handled) return handled
  next(err)
})

export default router
