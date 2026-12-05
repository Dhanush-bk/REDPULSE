import { Request, Response } from 'express'
import { ZodError } from 'zod'
import {
  sendJson,
  successResponse,
  errorResponse,
} from '../utils/response'
import { ContactRequestService } from '../services/contactRequestService'
import {
  contactRequestCreateSchema,
  contactRequestRespondSchema,
  contactRequestSearchSchema,
} from '../validators/contactRequestValidators'
import { asyncHandler, HttpError } from '../middleware/error'

export class ContactRequestController {
  static create = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user
    if (!user) {
      throw new HttpError('Authentication required.', 401, 'AUTH_REQUIRED')
    }

    const input = contactRequestCreateSchema.parse(req.body)
    const contact = await ContactRequestService.create({
      ...input,
      requesterId: user.id,
    })

    return sendJson(res, 201, successResponse(contact))
  })

  static list = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user
    if (!user) {
      throw new HttpError('Authentication required.', 401, 'AUTH_REQUIRED')
    }

    const input = contactRequestSearchSchema.parse({
      ...req.query,
      donorId: undefined, // donor filter only for donor's own requests
      requesterId: user.id,
    })

    const result = await ContactRequestService.list({
      ...input,
      requesterId: user.id,
    })
    return sendJson(res, 200, successResponse(result))
  })

  static listForDonor = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user
    if (!user) {
      throw new HttpError('Authentication required.', 401, 'AUTH_REQUIRED')
    }

    // Get donor profile for this user
    const { prisma } = require('../config/prisma')
    const profile = await prisma.donorProfile.findUnique({ where: { userId: user.id } })
    if (!profile) {
      throw new HttpError('Donor profile not found.', 404, 'DONOR_NOT_FOUND')
    }

    const input = contactRequestSearchSchema.parse({
      ...req.query,
      donorId: profile.id,
    })

    const result = await ContactRequestService.list({
      ...input,
      donorId: profile.id,
    })
    return sendJson(res, 200, successResponse(result))
  })

  static respond = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params
    const user = (req as any).user
    if (!user) {
      throw new HttpError('Authentication required.', 401, 'AUTH_REQUIRED')
    }

    const input = contactRequestRespondSchema.parse(req.body)
    const updated = await ContactRequestService.respond(id, input, user.id)
    return sendJson(res, 200, successResponse(updated))
  })

  static handleZodError(err: unknown, res: Response): Response | undefined {
    if (err instanceof ZodError) {
      const details: Record<string, string[]> = {}
      for (const issue of err.issues) {
        const path = issue.path.join('.') || 'body'
        if (!details[path]) details[path] = []
        details[path].push(issue.message)
      }
      const response = errorResponse('VALIDATION_ERROR', 'Invalid request data.', details)
      return sendJson(res, response.statusCode, response.body)
    }
    return undefined
  }
}
