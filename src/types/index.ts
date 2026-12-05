export type BloodGroup =
  | 'A+'
  | 'A-'
  | 'B+'
  | 'B-'
  | 'AB+'
  | 'AB-'
  | 'O+'
  | 'O-'

export type AvailabilityStatus = 'available' | 'standby' | 'unavailable'
export type AvailabilityPreference = 'immediate' | 'weekends' | 'emergency-only'
export type VerificationStatus = 'verified' | 'pending' | 'rejected'
export type UrgencyLevel = 'standard' | 'urgent' | 'critical'
export type RequestStatus =
  | 'pending'
  | 'matching'
  | 'matched'
  | 'in-transit'
  | 'fulfilled'
  | 'cancelled'

export type UserRole = 'donor' | 'requester' | 'admin'

export interface Donor {
  id: string
  publicAlias: string // Privacy-safe display name (never full address or phone)
  bloodGroup: BloodGroup
  city: string
  pinCodePrefix: string // Masked PIN e.g., "560***"
  pinCodeFull?: string // Internal only, never rendered in public Find Blood cards
  availability: AvailabilityStatus
  availabilityPreference: AvailabilityPreference
  verificationStatus: VerificationStatus
  donationsCount: number
  lastDonatedAt: string
  responseRatePercent: number
  badges: string[]
}

export interface BloodRequest {
  id: string
  requesterId: string
  requesterName: string
  bloodGroup: BloodGroup
  unitsRequested: number
  hospital: string
  city: string
  pinCode: string
  urgency: UrgencyLevel
  requiredDate: string
  status: RequestStatus
  notes?: string
  createdAt: string
  matchedDonorsCount: number
}

export interface ContactRequest {
  id: string
  donorId: string
  donorAlias: string
  requesterName: string
  hospitalName: string
  bloodGroup: BloodGroup
  urgency: UrgencyLevel
  message: string
  status: 'pending' | 'accepted' | 'declined'
  createdAt: string
}

export interface DonationRecord {
  id: string
  donorId: string
  date: string
  hospitalOrCamp: string
  city: string
  units: number
  bloodGroup: BloodGroup
  certificateCode: string
}

export interface BloodBank {
  id: string
  name: string
  city: string
  pinCode: string
  verified: boolean
  emergency24x7: boolean
  inventory: Record<BloodGroup, number>
}

export interface DonationCamp {
  id: string
  title: string
  organizer: string
  city: string
  venue: string
  date: string
  timeWindow: string
  slotsTotal: number
  slotsBooked: number
  status: 'upcoming' | 'active' | 'completed'
}

export interface PrivacySettings {
  hideFromPublicSearch: boolean
  relayOnlyContact: boolean
  emergencySmsAlerts: boolean
  campNotifications: boolean
}

export interface UserAccount {
  id: string
  name: string
  email: string
  role: UserRole
  bloodGroup?: BloodGroup
  city: string
  pinCode: string
  verified: boolean
  status: 'active' | 'suspended'
  joinedAt: string
  availability?: AvailabilityStatus
  privacySettings: PrivacySettings
}

export interface Testimonial {
  id: string
  name: string
  role: string
  city: string
  quote: string
  bloodGroup?: BloodGroup
}

export interface FaqItem {
  id: string
  question: string
  answer: string
}
