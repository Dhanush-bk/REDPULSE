import { prisma } from '../config/prisma'
import { AuditService } from './auditService'

export class CampService {
  static async list(input: {
    city?: string
    status?: string
    limit?: number
    offset?: number
  }) {
    const where: Record<string, unknown> = {}
    if (input.city) where.city = { contains: input.city, mode: 'insensitive' }
    if (input.status) where.status = input.status

    const [camps, total] = await Promise.all([
      prisma.donationCamp.findMany({
        where,
        orderBy: { date: 'asc' },
        take: input.limit ?? 50,
        skip: input.offset ?? 0,
      }),
      prisma.donationCamp.count({ where }),
    ])

    return { camps, total }
  }

  static async create(input: {
    title: string
    organizer: string
    city: string
    venue: string
    date: string
    timeWindow: string
    slotsTotal: number
    createdBy?: string
  }) {
    const camp = await prisma.donationCamp.create({
      data: {
        title: input.title,
        organizer: input.organizer,
        city: input.city,
        venue: input.venue,
        date: new Date(input.date),
        timeWindow: input.timeWindow,
        slotsTotal: input.slotsTotal,
        slotsBooked: 0,
        status: 'UPCOMING' as any,
      },
    })

    if (input.createdBy) {
      await AuditService.log({
        userId: input.createdBy,
        action: 'DONATION_CAMP_CREATED',
        entityType: 'DonationCamp',
        entityId: camp.id,
        metadata: { title: input.title, city: input.city },
      })
    }

    return camp
  }

  static async update(id: string, input: {
    title?: string
    organizer?: string
    city?: string
    venue?: string
    date?: string
    timeWindow?: string
    slotsTotal?: number
    slotsBooked?: number
    status?: string
    updatedBy?: string
  }) {
    const camp = await prisma.donationCamp.findUnique({ where: { id } })
    if (!camp) {
      throw new Error('Donation camp not found.')
    }

    const updated = await prisma.donationCamp.update({
      where: { id },
      data: {
        ...(input.title !== undefined && { title: input.title }),
        ...(input.organizer !== undefined && { organizer: input.organizer }),
        ...(input.city !== undefined && { city: input.city }),
        ...(input.venue !== undefined && { venue: input.venue }),
        ...(input.date !== undefined && { date: new Date(input.date) }),
        ...(input.timeWindow !== undefined && { timeWindow: input.timeWindow }),
        ...(input.slotsTotal !== undefined && { slotsTotal: input.slotsTotal }),
        ...(input.slotsBooked !== undefined && { slotsBooked: input.slotsBooked }),
        ...(input.status !== undefined && { status: input.status as any }),
      },
    })

    if (input.updatedBy) {
      await AuditService.log({
        userId: input.updatedBy,
        action: 'DONATION_CAMP_UPDATED',
        entityType: 'DonationCamp',
        entityId: id,
        metadata: input,
      })
    }

    return updated
  }

  static async toggleStatus(id: string, userId?: string) {
    const camp = await prisma.donationCamp.findUnique({ where: { id } })
    if (!camp) {
      throw new Error('Donation camp not found.')
    }

    const nextStatus: 'UPCOMING' | 'ACTIVE' | 'COMPLETED' =
      camp.status === 'UPCOMING'
        ? 'ACTIVE'
        : camp.status === 'ACTIVE'
          ? 'COMPLETED'
          : 'UPCOMING'

    const updated = await prisma.donationCamp.update({
      where: { id },
      data: { status: nextStatus },
    })

    if (userId) {
      await AuditService.log({
        userId,
        action: 'DONATION_CAMP_STATUS_TOGGLED',
        entityType: 'DonationCamp',
        entityId: id,
        metadata: { previousStatus: camp.status, newStatus: nextStatus },
      })
    }

    return updated
  }

  static async reserveSlot(id: string) {
    const camp = await prisma.donationCamp.findUnique({ where: { id } })
    if (!camp) {
      throw new Error('Donation camp not found.')
    }

    if (camp.slotsBooked >= camp.slotsTotal) {
      throw new Error('No slots available for this camp.')
    }

    const updated = await prisma.donationCamp.update({
      where: { id },
      data: { slotsBooked: camp.slotsBooked + 1 },
    })

    return updated
  }
}
