import { prisma } from '../config/prisma'
import { AuditService } from './auditService'

export class ContactRequestService {
  static async create(input: {
    donorId: string
    donorAlias?: string
    requesterId?: string
    requesterName: string
    hospitalName: string
    bloodGroup: string
    urgency: string
    message: string
  }) {
    // Verify donor exists
    const donor = await prisma.donorProfile.findUnique({
      where: { id: input.donorId },
      include: { user: true },
    })
    if (!donor) {
      throw new Error('Donor not found.')
    }

    if (donor.hideFromPublicSearch) {
      throw new Error('This donor is not available for public contact.')
    }

    const contact = await prisma.contactRequest.create({
      data: {
        donorId: input.donorId,
        donorAlias: input.donorAlias ?? donor.publicAlias,
        requesterId: input.requesterId ?? null,
        requesterName: input.requesterName,
        hospitalName: input.hospitalName,
        bloodGroup: input.bloodGroup as any,
        urgency: input.urgency as any,
        message: input.message,
        status: 'PENDING' as any,
      },
      include: { donor: true, requester: true },
    })

    await AuditService.log({
      userId: input.requesterId,
      action: 'CONTACT_REQUEST_CREATED',
      entityType: 'ContactRequest',
      entityId: contact.id,
      metadata: {
        donorId: input.donorId,
        requesterName: input.requesterName,
        hospitalName: input.hospitalName,
        urgency: input.urgency,
      },
    })

    return contact
  }

  static async list(input: {
    status?: string
    donorId?: string
    requesterId?: string
    limit?: number
    offset?: number
  }) {
    const where: Record<string, unknown> = {}
    if (input.status) where.status = input.status
    if (input.donorId) where.donorId = input.donorId
    if (input.requesterId) where.requesterId = input.requesterId

    const [contacts, total] = await Promise.all([
      prisma.contactRequest.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: input.limit ?? 50,
        skip: input.offset ?? 0,
        include: { donor: true, requester: true },
      }),
      prisma.contactRequest.count({ where }),
    ])

    return { contacts, total }
  }

  static async getById(id: string) {
    return prisma.contactRequest.findUnique({
      where: { id },
      include: { donor: true, requester: true },
    })
  }

  static async respond(
    id: string,
    input: { status: string },
    donorUserId: string,
  ) {
    const contact = await prisma.contactRequest.findUnique({
      where: { id },
      include: { donor: { include: { user: true } } },
    })
    if (!contact) {
      throw new Error('Contact request not found.')
    }

    // Only the donor can respond
    if (contact.donor.userId !== donorUserId) {
      throw new Error('You can only respond to contact requests sent to you.')
    }

    const updated = await prisma.contactRequest.update({
      where: { id },
      data: { status: input.status as any },
    })

    await AuditService.log({
      userId: donorUserId,
      action: 'CONTACT_REQUEST_RESPONDED',
      entityType: 'ContactRequest',
      entityId: id,
      metadata: { status: input.status },
    })

    return updated
  }

  static async getPendingForDonor(donorId: string) {
    return prisma.contactRequest.findMany({
      where: { donorId, status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
      include: { requester: true },
    })
  }
}
