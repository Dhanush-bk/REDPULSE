import { Request, Response } from 'express'
import { ZodError } from 'zod'
import {
  sendJson,
  successResponse,
  errorResponse,
} from '../utils/response'
import { DonorService } from '../services/donorService'
import {
  donorRegisterSchema,
  donorProfileUpdateSchema,
  donorAvailabilitySchema,
  donorSearchSchema,
} from '../validators/donorValidators'
import { asyncHandler, HttpError } from '../middleware/error'

export class DonorController {
  static search = asyncHandler(async (req: Request, res: Response) => {
    const input = donorSearchSchema.parse({
      ...req.query,
      currentUserId: (req as any).user?.id,
    })
    const result = await DonorService.search(input)
    return sendJson(res, 200, successResponse(result))
  })

  static register = asyncHandler(async (req: Request, res: Response) => {
    const input = donorRegisterSchema.parse(req.body)
    const userId = (req as any).user?.id

    if (!userId) {
      throw new HttpError('Authentication required to register as a donor.', 401, 'AUTH_REQUIRED')
    }

    // Create or update donor profile
    const existing = await (req as any).prisma?.donorProfile?.findUnique({
      where: { userId },
    })

    let donor
    if (existing) {
      donor = await DonorService.updateProfile(userId, {
        city: input.city,
        pinCode: input.pinCode,
        availabilityPreference: input.availabilityPreference,
      })
    } else {
      // Create via prisma directly since we need the user link
      const { prisma } = require('../config/prisma')
      donor = await prisma.donorProfile.create({
        data: {
          userId,
          publicAlias: input.fullName.split(' ')[0],
          bloodGroup: input.bloodGroup as any,
          phone: input.phone,
          city: input.city,
          pinCodeFull: input.pinCode,
          pinCodePrefix: input.pinCode.slice(0, 3) + '***',
          availabilityPreference: input.availabilityPreference as any,
        },
      })
    }

    return sendJson(res, 201, successResponse(donor))
  })

  static getMe = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user?.id
    if (!userId) {
      throw new HttpError('Authentication required.', 401, 'AUTH_REQUIRED')
    }

    const donor = await DonorService.getMe(userId)
    if (!donor) {
      throw new HttpError('Donor profile not found.', 404, 'DONOR_NOT_FOUND')
    }

    return sendJson(res, 200, successResponse(donor))
  })

  static updateProfile = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user?.id
    if (!userId) {
      throw new HttpError('Authentication required.', 401, 'AUTH_REQUIRED')
    }

    const input = donorProfileUpdateSchema.parse(req.body)
    const updated = await DonorService.updateProfile(userId, input)
    return sendJson(res, 200, successResponse(updated))
  })

  static updateAvailability = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user?.id
    if (!userId) {
      throw new HttpError('Authentication required.', 401, 'AUTH_REQUIRED')
    }

    const input = donorAvailabilitySchema.parse(req.body)
    const updated = await DonorService.updateAvailability(userId, input.availability)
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
