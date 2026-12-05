import { Request, Response } from 'express'
import { ZodError } from 'zod'
import {
  sendJson,
  successResponse,
  errorResponse,
} from '../utils/response'
import { BloodBankService } from '../services/bloodBankService'
import {
  bloodBankCreateSchema,
  bloodBankUpdateSchema,
} from '../validators/bloodBankValidators'
import { asyncHandler, HttpError } from '../middleware/error'

export class BloodBankController {
  static list = asyncHandler(async (_req: Request, res: Response) => {
    const banks = await BloodBankService.list()
    return sendJson(res, 200, successResponse(banks))
  })

  static create = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user
    if (!user) {
      throw new HttpError('Authentication required.', 401, 'AUTH_REQUIRED')
    }

    const isAdmin = user.role === 'PLATFORM_ADMIN' || user.role === 'BLOOD_BANK_ADMIN'
    if (!isAdmin) {
      throw new HttpError('Insufficient permissions to register a blood bank.', 403, 'FORBIDDEN')
    }

    const input = bloodBankCreateSchema.parse(req.body)
    const bank = await BloodBankService.create({ ...input, createdBy: user.id })
    return sendJson(res, 201, successResponse(bank))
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

    const input = bloodBankUpdateSchema.parse(req.body)
    const updated = await BloodBankService.update(id, { ...input, updatedBy: user.id })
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
