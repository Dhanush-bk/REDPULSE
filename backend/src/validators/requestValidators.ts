import { z } from 'zod'

export const bloodRequestCreateSchema = z.object({
  bloodGroup: z.enum([
    'A_PLUS', 'A_MINUS', 'B_PLUS', 'B_MINUS',
    'AB_PLUS', 'AB_MINUS', 'O_PLUS', 'O_MINUS',
  ]),
  unitsRequested: z.coerce.number().int().min(1).max(10),
  hospital: z.string().min(1, 'Hospital or blood bank is required.'),
  city: z.string().min(1, 'City is required.'),
  pinCode: z.string().regex(/^\d{5,6}$/, 'PIN code must be 5–6 digits.'),
  urgency: z.enum(['STANDARD', 'URGENT', 'CRITICAL']).default('STANDARD'),
  requiredDate: z.string().datetime({ offset: true }).optional(),
  notes: z.string().max(1000).optional(),
})

export const bloodRequestUpdateSchema = z.object({
  status: z.enum([
    'PENDING', 'UNDER_REVIEW', 'VERIFIED', 'IN_PROGRESS', 'FULFILLED', 'REJECTED', 'CANCELLED',
  ]).optional(),
  notes: z.string().max(1000).optional(),
})

export const bloodRequestCancelSchema = z.object({
  confirm: z.boolean().refine((v) => v === true, { message: 'Cancellation must be confirmed.' }),
})

export const bloodRequestSearchSchema = z.object({
  requesterId: z.string().uuid().optional(),
  status: z.enum([
    'PENDING', 'UNDER_REVIEW', 'VERIFIED', 'IN_PROGRESS', 'FULFILLED', 'REJECTED', 'CANCELLED',
  ]).optional(),
  bloodGroup: z.enum([
    'A_PLUS', 'A_MINUS', 'B_PLUS', 'B_MINUS',
    'AB_PLUS', 'AB_MINUS', 'O_PLUS', 'O_MINUS',
  ]).optional(),
  city: z.string().optional(),
  limit: z.coerce.number().min(1).max(100).default(50),
  offset: z.coerce.number().min(0).default(0),
})

export type BloodRequestCreateInput = z.infer<typeof bloodRequestCreateSchema>
export type BloodRequestUpdateInput = z.infer<typeof bloodRequestUpdateSchema>
export type BloodRequestCancelInput = z.infer<typeof bloodRequestCancelSchema>
export type BloodRequestSearchInput = z.infer<typeof bloodRequestSearchSchema>
