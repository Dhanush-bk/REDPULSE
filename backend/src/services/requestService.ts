import { prisma } from '../config/prisma'
import { AuditService } from './auditService'

export class RequestService {
  static async create(input: {
    requesterId: string
    requesterName: string
    bloodGroup: string
    unitsRequested: number
    hospital: string
    city: string
    pinCode: string
    urgency: string
    requiredDate: string
    notes?: string
  }) {
    const initialStatus =
      input.urgency === 'CRITICAL' ? 'UNDER_REVIEW' : 'PENDING'

    const request = await prisma.bloodRequest.create({
      data: {
        requesterId: input.requesterId,
        bloodGroup: input.bloodGroup as any,
        unitsRequested: input.unitsRequested,
        hospital: input.hospital,
        city: input.city,
        pinCode: input.pinCode,
        urgency: input.urgency as any,
        status: initialStatus as any,
        requiredDate: new Date(input.requiredDate),
        notes: input.notes ?? null,
        matchedDonorsCount: 0,
      },
    })

    await AuditService.log({
      userId: input.requesterId,
      action: 'BLOOD_REQUEST_CREATED',
      entityType: 'BloodRequest',
      entityId: request.id,
      metadata: {
        bloodGroup: input.bloodGroup,
        units: input.unitsRequested,
        hospital: input.hospital,
        urgency: input.urgency,
      },
    })

    return request
  }

  static async list(input: {
    status?: string
    bloodGroup?: string
    city?: string
    limit?: number
    offset?: number
    requesterId?: string
  }) {
    const where: Record<string, unknown> = {}
    if (input.status) where.status = input.status
    if (input.bloodGroup) where.bloodGroup = input.bloodGroup
    if (input.city) where.city = { contains: input.city, mode: 'insensitive' }
    if (input.requesterId) where.requesterId = input.requesterId

    const [requests, total] = await Promise.all([
      prisma.bloodRequest.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: input.limit ?? 50,
        skip: input.offset ?? 0,
        include: { requester: { select: { id: true, name: true, email: true } } },
      }),
      prisma.bloodRequest.count({ where }),
    ])

    return { requests, total }
  }

  static async getById(id: string) {
    return prisma.bloodRequest.findUnique({
      where: { id },
      include: { requester: { select: { id: true, name: true, email: true } } },
    })
  }

  static async update(
    id: string,
    input: { status?: string; notes?: string },
    userId: string,
  ) {
    const existing = await prisma.bloodRequest.findUnique({ where: { id } })
    if (!existing) {
      throw new Error('Blood request not found.')
    }

    const updated = await prisma.bloodRequest.update({
      where: { id },
      data: {
        ...(input.status !== undefined && { status: input.status as any }),
        ...(input.notes !== undefined && { notes: input.notes }),
      },
    })

    await AuditService.log({
      userId,
      action: 'BLOOD_REQUEST_UPDATED',
      entityType: 'BloodRequest',
      entityId: id,
      metadata: input,
    })

    return updated
  }

  static async cancel(id: string, userId: string) {
    const existing = await prisma.bloodRequest.findUnique({ where: { id } })
    if (!existing) {
      throw new Error('Blood request not found.')
    }

    if (existing.requesterId !== userId) {
      throw new Error('You can only cancel your own requests.')
    }

    const updated = await prisma.bloodRequest.update({
      where: { id },
      data: { status: 'CANCELLED' as any },
    })

    await AuditService.log({
      userId,
      action: 'BLOOD_REQUEST_CANCELLED',
      entityType: 'BloodRequest',
      entityId: id,
    })

    return updated
  }

  static async getMyRequests(requesterId: string) {
    return prisma.bloodRequest.findMany({
      where: { requesterId },
      orderBy: { createdAt: 'desc' },
    })
  }
}
