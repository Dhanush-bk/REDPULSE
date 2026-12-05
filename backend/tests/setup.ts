import { PrismaClient } from '@prisma/client'
import { execSync } from 'child_process'

const prisma = new PrismaClient()

export async function setup() {
  // Run migrations before tests
  try {
    execSync('npx prisma migrate deploy', {
      cwd: process.cwd(),
      stdio: 'pipe',
      env: { ...process.env, NODE_ENV: 'test' },
    })
  } catch (e) {
    console.warn('Migration setup skipped:', (e as Error).message)
  }
}

export async function teardown() {
  await prisma.$disconnect()
}

export async function cleanDb() {
  // Clean all tables in reverse dependency order
  await prisma.auditLog.deleteMany()
  await prisma.session.deleteMany()
  await prisma.consentRecord.deleteMany()
  await prisma.donationRecord.deleteMany()
  await prisma.contactRequest.deleteMany()
  await prisma.bloodRequest.deleteMany()
  await prisma.donationCamp.deleteMany()
  await prisma.bloodBank.deleteMany()
  await prisma.donorProfile.deleteMany()
  await prisma.user.deleteMany()
}

export { prisma }
