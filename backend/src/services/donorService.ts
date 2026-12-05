import { prisma } from '../config/prisma'
import { maskPinCode } from '../utils/mask'
import { AuditService } from './auditService'

export interface PublicDonor {
  id: string
  publicAlias: string
  bloodGroup: string
  city: string
  pinCodePrefix: string
  availability: string
  availabilityPreference: string
  verificationStatus: string
  donationsCount: number
  lastDonatedAt: string | null
  responseRatePercent: number
  badges: string[]
}

export class DonorService {
  static async search(input: {
    bloodGroup?: string
    city?: string
    pinCodePrefix?: string
    availability?: string
    verifiedOnly?: boolean
    limit?: number
    offset?: number
    currentUserId?: string
  }) {
    const where: Record<string, unknown> = {
      hideFromPublicSearch: false,
      user: { status: 'active' },
    }

    if (input.bloodGroup) where.bloodGroup = input.bloodGroup
    if (input.city) where.city = { contains: input.city, mode: 'insensitive' }
    if (input.pinCodePrefix)
      where.pinCodePrefix = { startsWith: input.pinCodePrefix }
    if (input.availability) where.availability = input.availability
    if (input.verifiedOnly) where.verificationStatus = 'VERIFIED'

    const [donors, total] = await Promise.all([
      prisma.donorProfile.findMany({
        where,
        include: { user: true },
        orderBy: [{ verificationStatus: 'desc' }, { donationsCount: 'desc' }],
        take: input.limit ?? 50,
        skip: input.offset ?? 0,
      }),
      prisma.donorProfile.count({ where }),
    ])

    const publicDonors: PublicDonor[] = donors.map((d) => ({
      id: d.id,
      publicAlias: d.publicAlias,
      bloodGroup: d.bloodGroup,
      city: d.city,
      pinCodePrefix: d.pinCodePrefix,
      availability: d.availability,
      availabilityPreference: d.availabilityPreference,
      verificationStatus: d.verificationStatus,
      donationsCount: d.donationsCount,
      lastDonatedAt: d.lastDonatedAt?.toISOString() ?? null,
      responseRatePercent: d.responseRatePercent,
      badges: this.computeBadges(d),
    }))

    return { donors: publicDonors, total }
  }

  static async getMe(userId: string) {
    const profile = await prisma.donorProfile.findUnique({
      where: { userId },
      include: { user: true },
    })
    if (!profile) return null

    return {
      id: profile.id,
      userId: profile.userId,
      publicAlias: profile.publicAlias,
      bloodGroup: profile.bloodGroup,
      phone: profile.phone,
      city: profile.city,
      pinCodePrefix: profile.pinCodePrefix,
      pinCodeFull: profile.pinCodeFull, // internal only
      availability: profile.availability,
      availabilityPreference: profile.availabilityPreference,
      verificationStatus: profile.verificationStatus,
      donationsCount: profile.donationsCount,
      lastDonatedAt: profile.lastDonatedAt?.toISOString() ?? null,
      responseRatePercent: profile.responseRatePercent,
      hideFromPublicSearch: profile.hideFromPublicSearch,
      relayOnlyContact: profile.relayOnlyContact,
      emergencySmsAlerts: profile.emergencySmsAlerts,
      campNotifications: profile.campNotifications,
      user: {
        id: profile.user.id,
        email: profile.user.email,
        name: profile.user.name,
        role: profile.user.role,
        city: profile.user.city,
        pinCode: profile.user.pinCode,
        verified: profile.user.verified,
        status: profile.user.status,
      },
    }
  }

  static async updateProfile(userId: string, input: {
    city?: string
    pinCode?: string
    availabilityPreference?: string
    hideFromPublicSearch?: boolean
    relayOnlyContact?: boolean
    emergencySmsAlerts?: boolean
    campNotifications?: boolean
  }) {
    const profile = await prisma.donorProfile.findUnique({ where: { userId } })
    if (!profile) {
      throw new Error('Donor profile not found.')
    }

    const updated = await prisma.donorProfile.update({
      where: { userId },
      data: {
        ...(input.city !== undefined && { city: input.city }),
        ...(input.pinCode !== undefined && {
          pinCodeFull: input.pinCode,
          pinCodePrefix: maskPinCode(input.pinCode),
        }),
        ...(input.availabilityPreference !== undefined && {
          availabilityPreference: input.availabilityPreference as any,
        }),
        ...(input.hideFromPublicSearch !== undefined && {
          hideFromPublicSearch: input.hideFromPublicSearch,
        }),
        ...(input.relayOnlyContact !== undefined && {
          relayOnlyContact: input.relayOnlyContact,
        }),
        ...(input.emergencySmsAlerts !== undefined && {
          emergencySmsAlerts: input.emergencySmsAlerts,
        }),
        ...(input.campNotifications !== undefined && {
          campNotifications: input.campNotifications,
        }),
      },
    })

    await AuditService.log({
      userId,
      action: 'DONOR_PROFILE_UPDATED',
      entityType: 'DonorProfile',
      entityId: profile.id,
      metadata: { updatedFields: Object.keys(input) },
    })

    return updated
  }

  static async updateAvailability(userId: string, availability: string) {
    const profile = await prisma.donorProfile.findUnique({ where: { userId } })
    if (!profile) {
      throw new Error('Donor profile not found.')
    }

    const updated = await prisma.donorProfile.update({
      where: { userId },
      data: { availability: availability as any },
    })

    await AuditService.log({
      userId,
      action: 'DONOR_AVAILABILITY_UPDATED',
      entityType: 'DonorProfile',
      entityId: profile.id,
      metadata: { availability },
    })

    return updated
  }

  static async getAllForAdmin() {
    return prisma.donorProfile.findMany({
      include: { user: true },
      orderBy: [{ createdAt: 'desc' }],
    })
  }

  static async updateVerification(donorId: string, status: string, adminUserId: string) {
    const profile = await prisma.donorProfile.findUnique({
      where: { id: donorId },
      include: { user: true },
    })
    if (!profile) {
      throw new Error('Donor profile not found.')
    }

    const updated = await prisma.donorProfile.update({
      where: { id: donorId },
      data: { verificationStatus: status as any },
    })

    await AuditService.log({
      userId: adminUserId,
      action: 'DONOR_VERIFICATION_UPDATED',
      entityType: 'DonorProfile',
      entityId: donorId,
      metadata: { verificationStatus: status, donorUserId: profile.userId },
    })

    return updated
  }

  static async getDonationHistory(donorId: string) {
    return prisma.donationRecord.findMany({
      where: { donorProfileId: donorId },
      orderBy: { date: 'desc' },
    })
  }

  private static computeBadges(d: any): string[] {
    const badges: string[] = []
    if (d.verificationStatus === 'VERIFIED') badges.push('Verified ID')
    if (d.donationsCount >= 10) badges.push('10+ Donations')
    if (d.bloodGroup === 'O_MINUS') badges.push('Universal Donor')
    if (d.availability === 'STANDBY') badges.push('Emergency Standby')
    if (d.responseRatePercent >= 95) badges.push('Rapid Responder')
    if (d.verificationStatus === 'PENDING') badges.push('Pending Clinical Check')
    return badges
  }
}
