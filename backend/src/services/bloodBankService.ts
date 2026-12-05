import { prisma } from '../config/prisma'
import { AuditService } from './auditService'

export class BloodBankService {
  static async list() {
    return prisma.bloodBank.findMany({
      orderBy: [{ verified: 'desc' }, { name: 'asc' }],
    })
  }

  static async create(input: {
    name: string
    city: string
    pinCode: string
    emergency24x7: boolean
    createdBy?: string
  }) {
    const bank = await prisma.bloodBank.create({
      data: {
        name: input.name,
        city: input.city,
        pinCode: input.pinCode,
        verified: true, // Demo: auto-verified as per frontend behavior
        emergency24x7: input.emergency24x7,
        inventory: {
          O_PLUS: 25, O_MINUS: 10,
          A_PLUS: 20, A_MINUS: 8,
          B_PLUS: 18, B_MINUS: 6,
          AB_PLUS: 12, AB_MINUS: 4,
        },
      },
    })

    if (input.createdBy) {
      await AuditService.log({
        userId: input.createdBy,
        action: 'BLOOD_BANK_CREATED',
        entityType: 'BloodBank',
        entityId: bank.id,
        metadata: { name: input.name, city: input.city },
      })
    }

    return bank
  }

  static async update(id: string, input: {
    name?: string
    city?: string
    pinCode?: string
    verified?: boolean
    emergency24x7?: boolean
    updatedBy?: string
  }) {
    const bank = await prisma.bloodBank.findUnique({ where: { id } })
    if (!bank) {
      throw new Error('Blood bank not found.')
    }

    const updated = await prisma.bloodBank.update({
      where: { id },
      data: {
        ...(input.name !== undefined && { name: input.name }),
        ...(input.city !== undefined && { city: input.city }),
        ...(input.pinCode !== undefined && { pinCode: input.pinCode }),
        ...(input.verified !== undefined && { verified: input.verified }),
        ...(input.emergency24x7 !== undefined && { emergency24x7: input.emergency24x7 }),
      },
    })

    if (input.updatedBy) {
      await AuditService.log({
        userId: input.updatedBy,
        action: 'BLOOD_BANK_UPDATED',
        entityType: 'BloodBank',
        entityId: id,
        metadata: input,
      })
    }

    return updated
  }
}
