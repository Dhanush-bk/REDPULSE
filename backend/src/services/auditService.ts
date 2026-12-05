import { prisma } from '../config/prisma'
import { Prisma } from '@prisma/client'

export class AuditService {
  static async log(input: {
    userId?: string
    action: string
    entityType?: string
    entityId?: string
    metadata?: Record<string, unknown>
  }) {
    try {
      await prisma.auditLog.create({
        data: {
          userId: input.userId ?? null,
          action: input.action,
          entityType: input.entityType ?? null,
          entityId: input.entityId ?? null,
          ...(input.metadata ? { metadata: input.metadata as Prisma.InputJsonValue } : {}),
        },
      })
    } catch (error) {
      // Never fail the main operation due to audit logging
      console.error('Audit log error:', error)
    }
  }

  static async list(input: {
    userId?: string
    action?: string
    limit?: number
    offset?: number
  }) {
    const where: Record<string, unknown> = {}
    if (input.userId) where.userId = input.userId
    if (input.action) where.action = input.action

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: { user: { select: { id: true, name: true, email: true, role: true } } },
        orderBy: { createdAt: 'desc' },
        take: input.limit ?? 50,
        skip: input.offset ?? 0,
      }),
      prisma.auditLog.count({ where }),
    ])

    return { logs, total }
  }
}
