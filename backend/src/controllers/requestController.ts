import { Request, Response } from 'express'
import { ZodError } from 'zod'
import {
  sendJson,
  successResponse,
  errorResponse,
} from '../utils/response'
import { RequestService } from '../services/requestService'
import {
  bloodRequestCreateSchema,
  bloodRequestUpdateSchema,
  bloodRequestCancelSchema,
  bloodRequestSearchSchema,
} from '../validators/requestValidators'
import { asyncHandler, HttpError } from '../middleware/error'

export class RequestController {
  static create = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user
    if (!user) {
      throw new HttpError('Authentication required.', 401, 'AUTH_REQUIRED')
    }

    const input = bloodRequestCreateSchema.parse(req.body)
    const request = await RequestService.create({
      requesterId: user.id,
      requesterName: user.name,
      bloodGroup: input.bloodGroup,
      unitsRequested: input.unitsRequested,
      hospital: input.hospital,
      city: input.city,
      pinCode: input.pinCode,
      urgency: input.urgency,
      requiredDate: input.requiredDate ?? new Date().toISOString(),
      notes: input.notes,
    })

    return sendJson(res, 201, successResponse(request))
  })

  static list = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user
    const input = bloodRequestSearchSchema.parse(req.query)

    // Non-admin users can only see their own requests unless they pass no requesterId filter
    // Admin can see all
    const isAdmin = user?.role === 'PLATFORM_ADMIN' || user?.role === 'BLOOD_BANK_ADMIN'
    const filterRequesterId = isAdmin ? input.requesterId : user.id

    const result = await RequestService.list({ ...input, requesterId: filterRequesterId })
    return sendJson(res, 200, successResponse(result))
  })

  static getById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params
    const user = (req as any).user

    const request = await RequestService.getById(id)
    if (!request) {
      throw new HttpError('Blood request not found.', 404, 'REQUEST_NOT_FOUND')
    }

    // Authorization: requester, or admin
    const isAdmin = user?.role === 'PLATFORM_ADMIN' || user?.role === 'BLOOD_BANK_ADMIN'
    if (!isAdmin && request.requesterId !== user.id) {
      throw new HttpError('You can only view your own requests.', 403, 'FORBIDDEN')
    }

    return sendJson(res, 200, successResponse(request))
  })

  static update = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params
    const user = (req as any).user
    if (!user) {
      throw new HttpError('Authentication required.', 401, 'AUTH_REQUIRED')
    }

    const input = bloodRequestUpdateSchema.parse(req.body)

    const isAdmin = user.role === 'PLATFORM_ADMIN' || user.role === 'BLOOD_BANK_ADMIN'
    const request = await RequestService.getById(id)
    if (!request) {
      throw new HttpError('Blood request not found.', 404, 'REQUEST_NOT_FOUND')
    }

    if (!isAdmin && request.requesterId !== user.id) {
      throw new HttpError('You can only update your own requests.', 403, 'FORBIDDEN')
    }

    const updated = await RequestService.update(id, input, user.id)
    return sendJson(res, 200, successResponse(updated))
  })

  static cancel = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params
    const user = (req as any).user
    if (!user) {
      throw new HttpError('Authentication required.', 401, 'AUTH_REQUIRED')
    }

    // Validate cancellation confirmation via schema
    bloodRequestCancelSchema.parse(req.body)
    const updated = await RequestService.cancel(id, user.id)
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
