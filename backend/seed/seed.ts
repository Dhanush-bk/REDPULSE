import { PrismaClient } from '@prisma/client'
import { hashPassword } from '../src/utils/crypto'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding REDPULSE database with fictional demo data...')

  // Create demo users
  const donorUser = await prisma.user.upsert({
    where: { email: 'donor@redpulse.demo' },
    update: {},
    create: {
      email: 'donor@redpulse.demo',
      passwordHash: await hashPassword('demo1234'),
      name: 'Aarav Mehta (Demo Donor)',
      role: 'DONOR',
      city: 'Bengaluru',
      pinCode: '560034',
      verified: true,
      status: 'active',
    },
  })

  const requesterUser = await prisma.user.upsert({
    where: { email: 'requester@redpulse.demo' },
    update: {},
    create: {
      email: 'requester@redpulse.demo',
      passwordHash: await hashPassword('demo1234'),
      name: 'Dr. Ananya Rao (Demo Requester)',
      role: 'REQUESTER',
      city: 'Bengaluru',
      pinCode: '560034',
      verified: true,
      status: 'active',
    },
  })

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@redpulse.demo' },
    update: {},
    create: {
      email: 'admin@redpulse.demo',
      passwordHash: await hashPassword('demo1234'),
      name: 'Siddharth Nair (Demo Admin)',
      role: 'PLATFORM_ADMIN',
      city: 'Bengaluru',
      pinCode: '560001',
      verified: true,
      status: 'active',
    },
  })

  const bloodBankAdminUser = await prisma.user.upsert({
    where: { email: 'bankadmin@redpulse.demo' },
    update: {},
    create: {
      email: 'bankadmin@redpulse.demo',
      passwordHash: await hashPassword('demo1234'),
      name: 'Clinical Coordinator (Demo Bank Admin)',
      role: 'BLOOD_BANK_ADMIN',
      city: 'Mumbai',
      pinCode: '400001',
      verified: true,
      status: 'active',
    },
  })

  // Create donor profiles
  const donorProfile = await prisma.donorProfile.upsert({
    where: { userId: donorUser.id },
    update: {},
    create: {
      userId: donorUser.id,
      publicAlias: 'Aarav M.',
      bloodGroup: 'O_MINUS',
      phone: '+91 98765 43210',
      city: 'Bengaluru',
      pinCodeFull: '560034',
      pinCodePrefix: '560***',
      availability: 'AVAILABLE',
      availabilityPreference: 'IMMEDIATE',
      verificationStatus: 'VERIFIED',
      donationsCount: 12,
      lastDonatedAt: new Date('2026-08-14'),
      responseRatePercent: 98,
    },
  })

  const donorProfile2 = await prisma.donorProfile.upsert({
    where: { userId: requesterUser.id },
    update: {},
    create: {
      userId: requesterUser.id,
      publicAlias: 'Dr. Ananya R.',
      bloodGroup: 'A_PLUS',
      phone: '+91 91234 56789',
      city: 'Bengaluru',
      pinCodeFull: '560034',
      pinCodePrefix: '560***',
      availability: 'AVAILABLE',
      availabilityPreference: 'WEEKENDS',
      verificationStatus: 'VERIFIED',
      donationsCount: 0,
      responseRatePercent: 100,
    },
  })

  // More pending donors for admin verification queue
  const pendingDonors = [
    { name: 'Meera K. (Demo)', email: 'meera@redpulse.demo', group: 'A_PLUS', city: 'Mumbai', pin: '400001' },
    { name: 'Rohan S. (Demo)', email: 'rohan@redpulse.demo', group: 'B_MINUS', city: 'Delhi', pin: '110016' },
    { name: 'Elena V. (Demo)', email: 'elena@redpulse.demo', group: 'AB_MINUS', city: 'Bengaluru', pin: '560001' },
    { name: 'Kabir T. (Demo)', email: 'kabir@redpulse.demo', group: 'O_PLUS', city: 'Hyderabad', pin: '500081' },
  ]

  for (const d of pendingDonors) {
    const u = await prisma.user.upsert({
      where: { email: d.email },
      update: {},
      create: {
        email: d.email,
        passwordHash: await hashPassword('demo1234'),
        name: d.name,
        role: 'DONOR',
        city: d.city,
        pinCode: d.pin,
        verified: false,
        status: 'active',
      },
    })
    await prisma.donorProfile.upsert({
      where: { userId: u.id },
      update: {},
      create: {
        userId: u.id,
        publicAlias: d.name.split(' ')[0],
        bloodGroup: d.group as any,
        city: d.city,
        pinCodeFull: d.pin,
        pinCodePrefix: d.pin.slice(0, 3) + '***',
        availability: 'AVAILABLE',
        availabilityPreference: 'IMMEDIATE',
        verificationStatus: 'PENDING',
        donationsCount: 0,
        responseRatePercent: 100,
      },
    })
  }

  // Create blood requests
  await prisma.bloodRequest.create({
    data: {
      requesterId: requesterUser.id,
      bloodGroup: 'O_MINUS' as any,
      unitsRequested: 3,
      hospital: 'Aster Horizon Medical Center (Demo)',
      city: 'Bengaluru',
      pinCode: '560034',
      urgency: 'CRITICAL' as any,
      status: 'UNDER_REVIEW' as any,
      requiredDate: new Date('2026-12-06'),
      notes: 'Emergency trauma theater standby. Cross-match priority.',
      matchedDonorsCount: 2,
    },
  })

  await prisma.bloodRequest.create({
    data: {
      requesterId: requesterUser.id,
      bloodGroup: 'A_PLUS' as any,
      unitsRequested: 2,
      hospital: 'St. Jude BioCare Institute (Demo)',
      city: 'Mumbai',
      pinCode: '400001',
      urgency: 'URGENT' as any,
      status: 'MATCHED' as any,
      requiredDate: new Date('2026-12-07'),
      notes: 'Scheduled cardiac bypass support.',
      matchedDonorsCount: 2,
    },
  })

  await prisma.bloodRequest.create({
    data: {
      requesterId: requesterUser.id,
      bloodGroup: 'B_MINUS' as any,
      unitsRequested: 1,
      hospital: 'Northstar Clinical Hospital (Demo)',
      city: 'Delhi',
      pinCode: '110016',
      urgency: 'STANDARD' as any,
      status: 'PENDING' as any,
      requiredDate: new Date('2026-12-10'),
      notes: 'Routine transfusion clinic.',
      matchedDonorsCount: 0,
    },
  })

  // Create blood banks
  await prisma.bloodBank.create({
    data: {
      name: 'City Pulse Central Blood Bank (Demo)',
      city: 'Bengaluru',
      pinCode: '560001',
      verified: true,
      emergency24x7: true,
      inventory: {
        O_PLUS: 48, O_MINUS: 14,
        A_PLUS: 36, A_MINUS: 11,
        B_PLUS: 32, B_MINUS: 8,
        AB_PLUS: 19, AB_MINUS: 5,
      },
    },
  })

  await prisma.bloodBank.create({
    data: {
      name: 'Marine Drive Precision Hematology (Demo)',
      city: 'Mumbai',
      pinCode: '400001',
      verified: true,
      emergency24x7: true,
      inventory: {
        O_PLUS: 41, O_MINUS: 9,
        A_PLUS: 29, A_MINUS: 15,
        B_PLUS: 27, B_MINUS: 6,
        AB_PLUS: 16, AB_MINUS: 4,
      },
    },
  })

  await prisma.bloodBank.create({
    data: {
      name: 'Capital MedGrid Blood Reserve (Demo)',
      city: 'Delhi',
      pinCode: '110016',
      verified: true,
      emergency24x7: false,
      inventory: {
        O_PLUS: 34, O_MINUS: 7,
        A_PLUS: 25, A_MINUS: 10,
        B_PLUS: 30, B_MINUS: 9,
        AB_PLUS: 14, AB_MINUS: 3,
      },
    },
  })

  // Create donation camps
  await prisma.donationCamp.create({
    data: {
      title: 'Pulse Innovation Campus Drive',
      organizer: 'REDPULSE x Helix BioLabs (Demo)',
      city: 'Bengaluru',
      venue: 'Orion BioTower Atrium, Koramangala',
      date: new Date('2026-12-14T09:00:00Z'),
      timeWindow: '09:00 AM – 04:00 PM',
      slotsTotal: 120,
      slotsBooked: 88,
      status: 'UPCOMING' as any,
    },
  })

  await prisma.donationCamp.create({
    data: {
      title: 'Harborfront Winter Lifesaver Camp',
      organizer: 'St. Jude BioCare Institute (Demo)',
      city: 'Mumbai',
      venue: 'Nariman Civic Concourse, Hall B',
      date: new Date('2026-12-19T10:00:00Z'),
      timeWindow: '10:00 AM – 05:00 PM',
      slotsTotal: 150,
      slotsBooked: 104,
      status: 'UPCOMING' as any,
    },
  })

  await prisma.donationCamp.create({
    data: {
      title: 'Metro Tech Corridor Blood Drive',
      organizer: 'City Pulse Foundation (Demo)',
      city: 'Hyderabad',
      venue: 'CyberHub Pavilion, Madhapur',
      date: new Date('2026-12-22T08:30:00Z'),
      timeWindow: '08:30 AM – 03:30 PM',
      slotsTotal: 100,
      slotsBooked: 61,
      status: 'UPCOMING' as any,
    },
  })

  // Create donation records
  await prisma.donationRecord.create({
    data: {
      donorId: donorUser.id,
      donorProfileId: donorProfile.id,
      date: new Date('2026-08-14'),
      hospitalOrCamp: 'Aster Horizon Medical Center (Demo)',
      city: 'Bengaluru',
      units: 1,
      bloodGroup: 'O_MINUS' as any,
      certificateCode: 'RP-2026-8841',
    },
  })

  await prisma.donationRecord.create({
    data: {
      donorId: donorUser.id,
      donorProfileId: donorProfile.id,
      date: new Date('2026-04-29'),
      hospitalOrCamp: 'TechPark LifeDrive Camp (Demo)',
      city: 'Bengaluru',
      units: 1,
      bloodGroup: 'O_MINUS' as any,
      certificateCode: 'RP-2026-5412',
    },
  })

  console.log('✅ Database seeded successfully!')
  console.log('Demo accounts:')
  console.log('  Donor:     donor@redpulse.demo / demo1234')
  console.log('  Requester: requester@redpulse.demo / demo1234')
  console.log('  Admin:     admin@redpulse.demo / demo1234')
  console.log('  Bank Admin: bankadmin@redpulse.demo / demo1234')
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
