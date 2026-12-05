import { z } from 'zod'

export const bloodBankCreateSchema = z.object({
  name: z.string().min(2, 'Blood bank name is required.'),
  city: z.string().min(1, 'City is required.'),
  pinCode: z.string().regex(/^\d{5,6}$/, 'PIN code must be 5–6 digits.'),
  emergency24x7: z.boolean().default(false),
})

export const bloodBankUpdateSchema = z.object({
  name: z.string().min(2).optional(),
  city: z.string().min(1).optional(),
  pinCode: z.string().regex(/^\d{5,6}$/, 'PIN code must be 5–6 digits.').optional(),
  verified: z.boolean().optional(),
  emergency24x7: z.boolean().optional(),
})

export type BloodBankCreateInput = z.infer<typeof bloodBankCreateSchema>
export type BloodBankUpdateInput = z.infer<typeof bloodBankUpdateSchema>
