import { z } from 'zod'

export const contactRequestCreateSchema = z.object({
  donorId: z.string().uuid('Invalid donor ID.'),
  donorAlias: z.string().min(1).optional(),
  requesterName: z.string().min(1, 'Requester name is required.'),
  hospitalName: z.string().min(1, 'Hospital name is required.'),
  bloodGroup: z.enum([
    'A_PLUS', 'A_MINUS', 'B_PLUS', 'B_MINUS',
    'AB_PLUS', 'AB_MINUS', 'O_PLUS', 'O_MINUS',
  ]),
  urgency: z.enum(['STANDARD', 'URGENT', 'CRITICAL']),
  message: z.string().min(1, 'Message is required.').max(1000),
})

export const contactRequestRespondSchema = z.object({
  status: z.enum(['ACCEPTED', 'DECLINED']),
})

export const contactRequestSearchSchema = z.object({
  status: z.enum(['PENDING', 'ACCEPTED', 'DECLINED']).optional(),
  donorId: z.string().uuid().optional(),
  limit: z.coerce.number().min(1).max(100).default(50),
  offset: z.coerce.number().min(0).default(0),
})

export type ContactRequestCreateInput = z.infer<typeof contactRequestCreateSchema>
export type ContactRequestRespondInput = z.infer<typeof contactRequestRespondSchema>
export type ContactRequestSearchInput = z.infer<typeof contactRequestSearchSchema>
