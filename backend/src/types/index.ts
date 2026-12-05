export type Role = 'DONOR' | 'REQUESTER' | 'BLOOD_BANK_ADMIN' | 'PLATFORM_ADMIN'

export function isPlatformAdmin(role: Role): boolean {
  return role === 'PLATFORM_ADMIN'
}

export function isBloodBankAdmin(role: Role): boolean {
  return role === 'BLOOD_BANK_ADMIN' || role === 'PLATFORM_ADMIN'
}

export function canManageUsers(role: Role): boolean {
  return role === 'PLATFORM_ADMIN'
}

export function canVerifyDonors(role: Role): boolean {
  return role === 'PLATFORM_ADMIN' || role === 'BLOOD_BANK_ADMIN'
}

export function canManageBloodBanks(role: Role): boolean {
  return role === 'PLATFORM_ADMIN' || role === 'BLOOD_BANK_ADMIN'
}

export function canManageCamps(role: Role): boolean {
  return role === 'PLATFORM_ADMIN' || role === 'BLOOD_BANK_ADMIN'
}

export function frontendRole(role: Role): 'donor' | 'requester' | 'admin' {
  if (role === 'DONOR') return 'donor'
  if (role === 'REQUESTER') return 'requester'
  return 'admin'
}
