import type { BloodGroup } from '../types'

export const BLOOD_GROUPS: BloodGroup[] = [
  'O-',
  'O+',
  'A-',
  'A+',
  'B-',
  'B+',
  'AB-',
  'AB+',
]

export interface BloodGroupProfile {
  group: BloodGroup
  label: string
  canDonateTo: BloodGroup[]
  canReceiveFrom: BloodGroup[]
  populationShare: string
  clinicalNote: string
}

export const BLOOD_COMPATIBILITY: Record<BloodGroup, BloodGroupProfile> = {
  'O-': {
    group: 'O-',
    label: 'Universal Red Cell Donor',
    canDonateTo: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
    canReceiveFrom: ['O-'],
    populationShare: '~6.6% (Demo Reference)',
    clinicalNote:
      'Critical in trauma and emergency dispatch when cross-matching time is limited.',
  },
  'O+': {
    group: 'O+',
    label: 'High-Demand Positive Donor',
    canDonateTo: ['O+', 'A+', 'B+', 'AB+'],
    canReceiveFrom: ['O-', 'O+'],
    populationShare: '~37.4% (Demo Reference)',
    clinicalNote:
      'Most frequently requested blood type across surgical and emergency wards.',
  },
  'A-': {
    group: 'A-',
    label: 'Rare Negative Type',
    canDonateTo: ['A-', 'A+', 'AB-', 'AB+'],
    canReceiveFrom: ['O-', 'A-'],
    populationShare: '~6.3% (Demo Reference)',
    clinicalNote:
      'Essential for A- and AB- patients; platelets from A- donors are widely compatible.',
  },
  'A+': {
    group: 'A+',
    label: 'Core Surgical Support',
    canDonateTo: ['A+', 'AB+'],
    canReceiveFrom: ['O-', 'O+', 'A-', 'A+'],
    populationShare: '~35.7% (Demo Reference)',
    clinicalNote:
      'Second most common blood type, vital for routine oncology and cardiac procedures.',
  },
  'B-': {
    group: 'B-',
    label: 'Specialized Negative Type',
    canDonateTo: ['B-', 'B+', 'AB-', 'AB+'],
    canReceiveFrom: ['O-', 'B-'],
    populationShare: '~1.5% (Demo Reference)',
    clinicalNote:
      'Low population prevalence makes verified B- standby donors indispensable.',
  },
  'B+': {
    group: 'B+',
    label: 'Regional High-Need Type',
    canDonateTo: ['B+', 'AB+'],
    canReceiveFrom: ['O-', 'O+', 'B-', 'B+'],
    populationShare: '~8.5% (Demo Reference)',
    clinicalNote:
      'Frequently required for hematology and chronic transfusion care.',
  },
  'AB-': {
    group: 'AB-',
    label: 'Universal Plasma Donor',
    canDonateTo: ['AB-', 'AB+'],
    canReceiveFrom: ['O-', 'A-', 'B-', 'AB-'],
    populationShare: '~0.6% (Demo Reference)',
    clinicalNote:
      'Rarest major blood type; AB- plasma can be transfused safely to any recipient.',
  },
  'AB+': {
    group: 'AB+',
    label: 'Universal Red Cell Recipient',
    canDonateTo: ['AB+'],
    canReceiveFrom: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
    populationShare: '~3.4% (Demo Reference)',
    clinicalNote:
      'Can receive red cells from all blood groups; AB+ plasma is universally compatible.',
  },
}

export function maskPinCode(pinCode: string): string {
  const cleaned = pinCode.trim()
  if (cleaned.length <= 3) return '***'
  return `${cleaned.slice(0, 3)}***`
}
