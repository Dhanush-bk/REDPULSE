import type {
  AvailabilityPreference,
  AvailabilityStatus,
  BloodBank,
  BloodGroup,
  BloodRequest,
  ContactRequest,
  DonationCamp,
  DonationRecord,
  Donor,
  PrivacySettings,
  RequestStatus,
  UrgencyLevel,
  UserAccount,
  UserRole,
  VerificationStatus,
} from '../types'
import { maskPinCode } from '../utils/bloodCompatibility'
import {
  INITIAL_BLOOD_BANKS,
  INITIAL_CAMPS,
  INITIAL_CONTACT_REQUESTS,
  INITIAL_DONATION_HISTORY,
  INITIAL_DONORS,
  INITIAL_REQUESTS,
  INITIAL_USERS,
} from './mockData'

const STORAGE_KEYS = {
  donors: 'rp_donors_v1',
  requests: 'rp_requests_v1',
  contactRequests: 'rp_contact_requests_v1',
  donationHistory: 'rp_donation_history_v1',
  bloodBanks: 'rp_blood_banks_v1',
  camps: 'rp_camps_v1',
  users: 'rp_users_v1',
} as const

function loadCollection<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as T[]
    return Array.isArray(parsed) ? parsed : fallback
  } catch {
    return fallback
  }
}

function saveCollection<T>(key: string, data: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch {
    // Ignore quota errors in restricted environments
  }
}

export const redpulseService = {
  // Donors (Public Find Blood always strips sensitive fields)
  getPublicDonors(): Donor[] {
    return loadCollection<Donor>(STORAGE_KEYS.donors, INITIAL_DONORS).map(
      (donor) => ({
        ...donor,
        pinCodeFull: undefined, // Never expose full PIN, phone, or home address
      }),
    )
  },

  getAllDonorsForAdmin(): Donor[] {
    return loadCollection<Donor>(STORAGE_KEYS.donors, INITIAL_DONORS)
  },

  registerDonor(input: {
    fullName: string
    email: string
    phone: string
    bloodGroup: BloodGroup
    city: string
    pinCode: string
    availabilityPreference: AvailabilityPreference
  }): Donor {
    const donors = loadCollection<Donor>(STORAGE_KEYS.donors, INITIAL_DONORS)
    const parts = input.fullName.trim().split(/\s+/)
    const firstName = parts[0] || 'Donor'
    const lastInitial = parts.length > 1 ? ` ${parts[parts.length - 1][0]}.` : ''

    const newDonor: Donor = {
      id: `dnr-${Date.now().toString().slice(-4)}`,
      publicAlias: `${firstName}${lastInitial}`,
      bloodGroup: input.bloodGroup,
      city: input.city.trim(),
      pinCodePrefix: maskPinCode(input.pinCode),
      pinCodeFull: input.pinCode.trim(),
      availability:
        input.availabilityPreference === 'emergency-only'
          ? 'standby'
          : 'available',
      availabilityPreference: input.availabilityPreference,
      verificationStatus: 'pending',
      donationsCount: 0,
      lastDonatedAt: 'Not yet donated',
      responseRatePercent: 100,
      badges: ['New Registrant'],
    }

    saveCollection(STORAGE_KEYS.donors, [newDonor, ...donors])
    return { ...newDonor, pinCodeFull: undefined }
  },

  updateDonorAvailability(donorId: string, availability: AvailabilityStatus): void {
    const donors = loadCollection<Donor>(STORAGE_KEYS.donors, INITIAL_DONORS)
    const updated = donors.map((d) =>
      d.id === donorId ? { ...d, availability } : d,
    )
    saveCollection(STORAGE_KEYS.donors, updated)
  },

  updateDonorVerification(
    donorId: string,
    verificationStatus: VerificationStatus,
  ): void {
    const donors = loadCollection<Donor>(STORAGE_KEYS.donors, INITIAL_DONORS)
    const updated = donors.map((d) =>
      d.id === donorId ? { ...d, verificationStatus } : d,
    )
    saveCollection(STORAGE_KEYS.donors, updated)
  },

  // Blood Requests
  getRequests(): BloodRequest[] {
    return loadCollection<BloodRequest>(STORAGE_KEYS.requests, INITIAL_REQUESTS)
  },

  createBloodRequest(input: {
    requesterId: string
    requesterName: string
    bloodGroup: BloodGroup
    unitsRequested: number
    hospital: string
    city: string
    pinCode: string
    urgency: UrgencyLevel
    requiredDate: string
    notes?: string
  }): BloodRequest {
    const requests = loadCollection<BloodRequest>(
      STORAGE_KEYS.requests,
      INITIAL_REQUESTS,
    )
    const newReq: BloodRequest = {
      id: `req-${Date.now().toString().slice(-4)}`,
      requesterId: input.requesterId,
      requesterName: input.requesterName,
      bloodGroup: input.bloodGroup,
      unitsRequested: input.unitsRequested,
      hospital: input.hospital.trim(),
      city: input.city.trim(),
      pinCode: input.pinCode.trim(),
      urgency: input.urgency,
      requiredDate: input.requiredDate,
      status: input.urgency === 'critical' ? 'matching' : 'pending',
      notes: input.notes?.trim(),
      createdAt: new Date().toISOString(),
      matchedDonorsCount: 0,
    }
    saveCollection(STORAGE_KEYS.requests, [newReq, ...requests])
    return newReq
  },

  updateRequestStatus(requestId: string, status: RequestStatus): void {
    const requests = loadCollection<BloodRequest>(
      STORAGE_KEYS.requests,
      INITIAL_REQUESTS,
    )
    const updated = requests.map((r) =>
      r.id === requestId ? { ...r, status } : r,
    )
    saveCollection(STORAGE_KEYS.requests, updated)
  },

  // Secure Relay Contact Requests
  getContactRequests(): ContactRequest[] {
    return loadCollection<ContactRequest>(
      STORAGE_KEYS.contactRequests,
      INITIAL_CONTACT_REQUESTS,
    )
  },

  createContactRequest(input: {
    donorId: string
    donorAlias: string
    requesterName: string
    hospitalName: string
    bloodGroup: BloodGroup
    urgency: UrgencyLevel
    message: string
  }): ContactRequest {
    const list = loadCollection<ContactRequest>(
      STORAGE_KEYS.contactRequests,
      INITIAL_CONTACT_REQUESTS,
    )
    const item: ContactRequest = {
      id: `cnt-${Date.now().toString().slice(-4)}`,
      donorId: input.donorId,
      donorAlias: input.donorAlias,
      requesterName: input.requesterName.trim(),
      hospitalName: input.hospitalName.trim(),
      bloodGroup: input.bloodGroup,
      urgency: input.urgency,
      message: input.message.trim(),
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
    saveCollection(STORAGE_KEYS.contactRequests, [item, ...list])
    return item
  },

  respondToContactRequest(
    contactId: string,
    status: 'accepted' | 'declined',
  ): void {
    const list = loadCollection<ContactRequest>(
      STORAGE_KEYS.contactRequests,
      INITIAL_CONTACT_REQUESTS,
    )
    const updated = list.map((c) => (c.id === contactId ? { ...c, status } : c))
    saveCollection(STORAGE_KEYS.contactRequests, updated)
  },

  // Donation History
  getDonationHistory(): DonationRecord[] {
    return loadCollection<DonationRecord>(
      STORAGE_KEYS.donationHistory,
      INITIAL_DONATION_HISTORY,
    )
  },

  // Blood Banks
  getBloodBanks(): BloodBank[] {
    return loadCollection<BloodBank>(
      STORAGE_KEYS.bloodBanks,
      INITIAL_BLOOD_BANKS,
    )
  },

  addBloodBank(input: {
    name: string
    city: string
    pinCode: string
    emergency24x7: boolean
  }): BloodBank {
    const banks = loadCollection<BloodBank>(
      STORAGE_KEYS.bloodBanks,
      INITIAL_BLOOD_BANKS,
    )
    const newBank: BloodBank = {
      id: `bb-${Date.now().toString().slice(-4)}`,
      name: input.name.trim(),
      city: input.city.trim(),
      pinCode: input.pinCode.trim(),
      verified: true,
      emergency24x7: input.emergency24x7,
      inventory: {
        'O-': 10,
        'O+': 25,
        'A-': 8,
        'A+': 20,
        'B-': 6,
        'B+': 18,
        'AB-': 4,
        'AB+': 12,
      },
    }
    saveCollection(STORAGE_KEYS.bloodBanks, [newBank, ...banks])
    return newBank
  },

  // Camps
  getCamps(): DonationCamp[] {
    return loadCollection<DonationCamp>(STORAGE_KEYS.camps, INITIAL_CAMPS)
  },

  reserveCampSlot(campId: string): DonationCamp | null {
    const camps = loadCollection<DonationCamp>(STORAGE_KEYS.camps, INITIAL_CAMPS)
    let updatedCamp: DonationCamp | null = null
    const next = camps.map((c) => {
      if (c.id === campId && c.slotsBooked < c.slotsTotal) {
        updatedCamp = { ...c, slotsBooked: c.slotsBooked + 1 }
        return updatedCamp
      }
      return c
    })
    saveCollection(STORAGE_KEYS.camps, next)
    return updatedCamp
  },

  createCamp(input: {
    title: string
    organizer: string
    city: string
    venue: string
    date: string
    timeWindow: string
    slotsTotal: number
  }): DonationCamp {
    const camps = loadCollection<DonationCamp>(STORAGE_KEYS.camps, INITIAL_CAMPS)
    const newCamp: DonationCamp = {
      id: `camp-${Date.now().toString().slice(-4)}`,
      title: input.title.trim(),
      organizer: input.organizer.trim(),
      city: input.city.trim(),
      venue: input.venue.trim(),
      date: input.date,
      timeWindow: input.timeWindow.trim(),
      slotsTotal: input.slotsTotal,
      slotsBooked: 0,
      status: 'upcoming',
    }
    saveCollection(STORAGE_KEYS.camps, [newCamp, ...camps])
    return newCamp
  },

  toggleCampStatus(campId: string): void {
    const camps = loadCollection<DonationCamp>(STORAGE_KEYS.camps, INITIAL_CAMPS)
    const next = camps.map((c) => {
      if (c.id !== campId) return c
      const nextStatus: DonationCamp['status'] =
        c.status === 'upcoming'
          ? 'active'
          : c.status === 'active'
            ? 'completed'
            : 'upcoming'
      return { ...c, status: nextStatus }
    })
    saveCollection(STORAGE_KEYS.camps, next)
  },

  // Users
  getUsers(): UserAccount[] {
    return loadCollection<UserAccount>(STORAGE_KEYS.users, INITIAL_USERS)
  },

  updateUserRole(userId: string, role: UserRole): void {
    const users = loadCollection<UserAccount>(STORAGE_KEYS.users, INITIAL_USERS)
    saveCollection(
      STORAGE_KEYS.users,
      users.map((u) => (u.id === userId ? { ...u, role } : u)),
    )
  },

  toggleUserStatus(userId: string): void {
    const users = loadCollection<UserAccount>(STORAGE_KEYS.users, INITIAL_USERS)
    saveCollection(
      STORAGE_KEYS.users,
      users.map((u) =>
        u.id === userId
          ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' }
          : u,
      ),
    )
  },

  updateUserPrivacy(userId: string, privacySettings: PrivacySettings): void {
    const users = loadCollection<UserAccount>(STORAGE_KEYS.users, INITIAL_USERS)
    saveCollection(
      STORAGE_KEYS.users,
      users.map((u) => (u.id === userId ? { ...u, privacySettings } : u)),
    )
  },
}
