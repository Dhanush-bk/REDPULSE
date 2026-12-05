import { z } from 'zod'

export const donorRegisterSchema = z.object({
  fullName: z.string().min(3, 'Full name must be at least 3 characters.'),
  email: z.string().email('Enter a valid email address.'),
  phone: z
    .string()
    .regex(/^\+?[0-9][0-9\s-]{8,14}$/, 'Enter a valid phone number (9–15 digits).'),
  bloodGroup: z.enum([
    'A_PLUS', 'A_MINUS', 'B_PLUS', 'B_MINUS',
    'AB_PLUS', 'AB_MINUS', 'O_PLUS', 'O_MINUS',
  ]),
  city: z.string().min(1, 'City is required.'),
  pinCode: z.string().regex(/^\d{5,6}$/, 'PIN code must be 5–6 digits.'),
  availabilityPreference: z.enum([
    'IMMEDIATE', 'WEEKENDS', 'EMERGENCY_ONLY',
  ]).default('IMMEDIATE'),
  privacyConsent: z.boolean().refine((v) => v === true, {
    message: 'You must consent to the privacy policy to register.',
  }),
})

export const donorProfileUpdateSchema = z.object({
  city: z.string().min(1).optional(),
  pinCode: z.string().regex(/^\d{5,6}$/, 'PIN code must be 5–6 digits.').optional(),
  availabilityPreference: z.enum([
    'IMMEDIATE', 'WEEKENDS', 'EMERGENCY_ONLY',
  ]).optional(),
  hideFromPublicSearch: z.boolean().optional(),
  relayOnlyContact: z.boolean().optional(),
  emergencySmsAlerts: z.boolean().optional(),
  campNotifications: z.boolean().optional(),
})

export const donorAvailabilitySchema = z.object({
  availability: z.enum(['AVAILABLE', 'STANDBY', 'UNAVAILABLE']),
})

export const donorSearchSchema = z.object({
  bloodGroup: z.enum([
    'A_PLUS', 'A_MINUS', 'B_PLUS', 'B_MINUS',
    'AB_PLUS', 'AB_MINUS', 'O_PLUS', 'O_MINUS',
  ]).optional(),
  city: z.string().optional(),
  pinCodePrefix: z.string().optional(),
  availability: z.enum(['AVAILABLE', 'STANDBY', 'UNAVAILABLE']).optional(),
  verifiedOnly: z.boolean().optional().default(false),
  limit: z.coerce.number().min(1).max(100).default(50),
  offset: z.coerce.number().min(0).default(0),
})

export type DonorRegisterInput = z.infer<typeof donorRegisterSchema>
export type DonorProfileUpdateInput = z.infer<typeof donorProfileUpdateSchema>
export type DonorAvailabilityInput = z.infer<typeof donorAvailabilitySchema>
export type DonorSearchInput = z.infer<typeof donorSearchSchema>
