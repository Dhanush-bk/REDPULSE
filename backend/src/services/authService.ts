import { prisma } from '../config/prisma'
import { hashPassword, verifyPassword, generateSessionToken } from '../utils/crypto'
import { env } from '../config/env'
import { logger } from '../utils/logger'
import { AuditService } from './auditService'

export interface UserSession {
  id: string
  email: string
  role: string
  name: string
}

export class AuthService {
  static async register(input: {
    email: string
    password: string
    name: string
    role: string
    city?: string
    pinCode?: string
  }) {
    const existing = await prisma.user.findUnique({ where: { email: input.email } })
    if (existing) {
      throw new Error('A user with this email already exists.')
    }

    const passwordHash = await hashPassword(input.password)

    const user = await prisma.user.create({
      data: {
        email: input.email,
        passwordHash,
        name: input.name,
        role: input.role as any,
        city: input.city ?? null,
        pinCode: input.pinCode ?? null,
        verified: false,
        status: 'active',
      },
    })

    // Create donor profile if role is donor
    if (input.role === 'DONOR') {
      await prisma.donorProfile.create({
        data: {
          userId: user.id,
          publicAlias: input.name.split(' ')[0],
          bloodGroup: 'O_PLUS' as any, // default, donor will update
          city: input.city ?? '',
          pinCodePrefix: input.pinCode ? input.pinCode.slice(0, 3) + '***' : '***',
          pinCodeFull: input.pinCode ?? null,
        },
      })
    }

    await AuditService.log({
      userId: user.id,
      action: 'USER_REGISTERED',
      entityType: 'User',
      entityId: user.id,
      metadata: { role: input.role, email: input.email },
    })

    const { passwordHash: _, ...safeUser } = user
    return { user: safeUser }
  }

  static async login(input: { email: string; password: string }) {
    const user = await prisma.user.findUnique({ where: { email: input.email } })
    if (!user || !user.passwordHash) {
      throw new Error('Invalid email or password.')
    }

    const valid = await verifyPassword(input.password, user.passwordHash)
    if (!valid) {
      throw new Error('Invalid email or password.')
    }

    if (user.status !== 'active') {
      throw new Error('Your account has been suspended. Please contact support.')
    }

    // Rotate: delete old sessions for this user and create new one
    await prisma.session.deleteMany({ where: { userId: user.id } })

    const token = generateSessionToken()
    const expiresAt = new Date(Date.now() + env.sessionMaxAgeMs)

    const session = await prisma.session.create({
      data: {
        token,
        userId: user.id,
        expiresAt,
      },
    })

    await AuditService.log({
      userId: user.id,
      action: 'USER_LOGIN',
      entityType: 'User',
      entityId: user.id,
      metadata: { email: input.email },
    })

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
      },
      session,
    }
  }

  static async logout(token: string) {
    await prisma.session.deleteMany({ where: { token } })
  }

  static async getMe(token: string): Promise<UserSession | null> {
    const session = await prisma.session.findUnique({
      where: { token },
      include: { user: true },
    })

    if (!session || session.expiresAt < new Date()) {
      return null
    }

    return {
      id: session.user.id,
      email: session.user.email,
      role: session.user.role,
      name: session.user.name,
    }
  }

  static async forgotPassword(email: string) {
    const user = await prisma.user.findUnique({ where: { email } })
    // Always succeed to prevent email enumeration
    if (user) {
      await AuditService.log({
        userId: user.id,
        action: 'PASSWORD_RESET_REQUESTED',
        entityType: 'User',
        entityId: user.id,
        metadata: { email },
      })
    }
    logger.info('Password reset requested', { email })
    return { message: 'If an account exists, a reset link has been simulated.' }
  }

  static async resetPassword(_token: string, newPassword: string) {
    // In demo mode, token validation is simulated
    // In production, validate a real reset token with expiry
    const passwordHash = await hashPassword(newPassword)
    await prisma.user.updateMany({
      data: { passwordHash },
    })
    return { message: 'Password has been reset successfully.' }
  }
}
