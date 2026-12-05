import { Router } from 'express'
import { ContactRequestController } from '../controllers/contactRequestController'
import { authenticate, requireAuth } from '../middleware/auth'
import { csrfProtection } from '../middleware/csrf'

const router = Router()

// Create contact request (authenticated requester contacting a donor)
router.post('', authenticate, requireAuth, csrfProtection, ContactRequestController.create)

// List contact requests for the current user (as requester)
router.get('', authenticate, requireAuth, ContactRequestController.list)

// List contact requests for the current user's donor profile (as donor)
router.get('/donor', authenticate, requireAuth, ContactRequestController.listForDonor)

// Respond to a contact request (donor accepts/declines)
router.patch('/:id/respond', authenticate, requireAuth, csrfProtection, ContactRequestController.respond)

// Error boundary for Zod validation errors
router.use((err: unknown, _req: any, res: any, next: any) => {
  const handled = ContactRequestController.handleZodError(err, res)
  if (handled) return handled
  next(err)
})

export default router
