import { Request, Response } from 'express'
import { ZodError } from 'zod'
import {
  sendJson,
  successResponse,
  errorResponse,
} from '../utils/response'
import { CampService } from '../services/campService'
import {
  donationCampCreateSchema,
  donationCampUpdateSchema,
  campSearchSchema,
} from '../validators/campValidators'
import { asyncHandler, HttpError } from '../middleware/error'

export class CampController {
  static list = asyncHandler(async (req: Request, res: Response) => {
    const input = campSearchSchema.parse(req.query)
    const result = await CampService.list(input)
    return sendJson(res, 200, successResponse(result))
  })

  static create = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user
    if (!user) {
      throw new HttpError('Authentication required.', 401, 'AUTH_REQUIRED')
    }

    const isAdmin = user.role === 'PLATFORM_ADMIN' || user.role === 'BLOOD_BANK_ADMIN'
    if (!isAdmin) {
      throw new HttpError('Only blood bank admins and platform admins can create camps.', 403, 'FORBIDDEN')
    }

    const input = donationCampCreateSchema.parse(req.body)
    const camp = await CampService.create({ ...input, createdBy: user.id })
    return sendJson(res, 201, successResponse(camp))
  })

  static update = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params
    const user = (req as any).user
    if (!user) {
      throw new HttpError('Authentication required.', 401, 'AUTH_REQUIRED')
    }

    const isAdmin = user.role === 'PLATFORM_ADMIN' || user.role === 'BLOOD_BANK_ADMIN'
    if (!isAdmin) {
      throw new HttpError('Insufficient permissions.', 403, 'FORBIDDEN')
    }

    const input = donationCampUpdateSchema.parse(req.body)
    const updated = await CampService.update(id, { ...input, updatedBy: user.id })
    return sendJson(res, 200, successResponse(updated))
  })

  static toggleStatus = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params
    const user = (req as any).user
    if (!user) {
      throw new HttpError('Authentication required.', 401, 'AUTH_REQUIRED')
    }

    const isAdmin = user.role === 'PLATFORM_ADMIN' || user.role === 'BLOOD_BANK_ADMIN'
    if (!isAdmin) {
      throw new HttpError('Insufficient permissions.', 403, 'FORBIDDEN')
    }

    const updated = await CampService.toggleStatus(id, user.id)
    return sendJson(res, 200, successResponse(updated))
  })

  static reserveSlot = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params
    const updated = await CampService.reserveSlot(id)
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
