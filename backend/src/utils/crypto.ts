import argon2 from 'argon2'
import { randomBytes } from 'crypto'

export async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  })
}

export async function verifyPassword(
  plainPassword: string,
  hash: string,
): Promise<boolean> {
  try {
    return await argon2.verify(hash, plainPassword)
  } catch {
    return false
  }
}

export function generateSessionToken(): string {
  return randomBytes(32).toString('hex')
}

export function generateCsrfToken(): string {
  return randomBytes(24).toString('hex')
}
