import { Request, Response } from 'express'
import { ZodError } from 'zod'
import {
  sendJson,
  successResponse,
  errorResponse,
} from '../utils/response'
import { DonorService } from '../services/donorService'
import { CampService } from '../services/campService'
import { RequestService } from '../services/requestService'
import { BloodBankService } from '../services/bloodBankService'
import { asyncHandler, HttpError } from '../middleware/error'

export class AdminController {
  static dashboard = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user
    if (!user) {
      throw new HttpError('Authentication required.', 401, 'AUTH_REQUIRED')
    }

    const isPlatformAdmin = user.role === 'PLATFORM_ADMIN'
    if (!isPlatformAdmin) {
      throw new HttpError('Platform admin access required.', 403, 'FORBIDDEN')
    }

    const [donors, requests, banks, camps] = await Promise.all([
      DonorService.getAllForAdmin(),
      RequestService.list({ limit: 1000 }),
      BloodBankService.list(),
      CampService.list({ limit: 1000 }),
    ])

    const pendingVerifications = donors.filter(
      (d: any) => d.verificationStatus === 'PENDING',
    ).length

    const activeRequests = (requests.requests as any[]).filter(
      (r: any) => ['PENDING', 'UNDER_REVIEW', 'VERIFIED', 'IN_PROGRESS'].includes(r.status),
    ).length

    const bloodGroups = [
      'O_PLUS', 'O_MINUS', 'A_PLUS', 'A_MINUS',
      'B_PLUS', 'B_MINUS', 'AB_PLUS', 'AB_MINUS',
    ] as const

    const groupCounts = bloodGroups.map((g) => ({
      group: g,
      count: (donors as any[]).filter((d: any) => d.bloodGroup === g).length,
    }))

    const dashboard = {
      registeredDonors: donors.length,
      activeRequests,
      pendingVerifications,
      bloodBanks: banks.length,
      availableDonors: (donors as any[]).filter((d: any) => d.availability === 'AVAILABLE').length,
      fulfilledRequests: (requests.requests as any[]).filter((r: any) => r.status === 'FULFILLED').length,
      unitsInRequests: (requests.requests as any[]).reduce((sum: number, r: any) => sum + r.unitsRequested, 0),
      activeCamps: (camps.camps as any[]).filter((c: any) => c.status !== 'COMPLETED').length,
      donorDistribution: groupCounts,
    }

    return sendJson(res, 200, successResponse(dashboard))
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
