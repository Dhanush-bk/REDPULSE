import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { prisma, cleanDb, setup, teardown } from './setup'

describe('Database connectivity', () => {
  beforeAll(async () => {
    await setup()
  })

  afterAll(async () => {
    await teardown()
  })

  beforeEach(async () => {
    await cleanDb()
  })

  it('should connect to the database', async () => {
    const result = await prisma.$queryRaw`SELECT 1 as connected`
    expect(result).toBeDefined()
  })

  it('should create and retrieve a user', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'test@example.com',
        passwordHash: 'hashed_password',
        name: 'Test User',
        role: 'DONOR',
        city: 'Test City',
        pinCode: '12345',
        verified: false,
        status: 'active',
      },
    })

    expect(user.id).toBeDefined()
    expect(user.email).toBe('test@example.com')
    expect(user.role).toBe('DONOR')
  })

  it('should create a donor profile linked to a user', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'donor@example.com',
        passwordHash: 'hash',
        name: 'Donor User',
        role: 'DONOR',
        city: 'Test City',
        pinCode: '12345',
      },
    })

    const profile = await prisma.donorProfile.create({
      data: {
        userId: user.id,
        publicAlias: 'Donor U.',
        bloodGroup: 'O_PLUS',
        city: 'Test City',
        pinCodeFull: '12345',
        pinCodePrefix: '123***',
      },
    })

    expect(profile.userId).toBe(user.id)
    expect(profile.publicAlias).toBe('Donor U.')
  })

  it('should create a blood request', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'requester@example.com',
        passwordHash: 'hash',
        name: 'Requester User',
        role: 'REQUESTER',
        city: 'Test City',
        pinCode: '12345',
      },
    })

    const request = await prisma.bloodRequest.create({
      data: {
        requesterId: user.id,
        bloodGroup: 'O_PLUS',
        unitsRequested: 2,
        hospital: 'Test Hospital',
        city: 'Test City',
        pinCode: '12345',
        urgency: 'URGENT',
        status: 'PENDING',
        requiredDate: new Date(),
        matchedDonorsCount: 0,
      },
    })

    expect(request.requesterId).toBe(user.id)
    expect(request.status).toBe('PENDING')
  })
})
