import { z } from 'zod'

export const donationCampCreateSchema = z.object({
  title: z.string().min(2, 'Camp title is required.'),
  organizer: z.string().min(1, 'Organizer is required.'),
  city: z.string().min(1, 'City is required.'),
  venue: z.string().min(1, 'Venue is required.'),
  date: z.string().datetime({ offset: true }),
  timeWindow: z.string().min(1, 'Time window is required.'),
  slotsTotal: z.coerce.number().int().min(10).max(1000),
})

export const donationCampUpdateSchema = z.object({
  title: z.string().min(2).optional(),
  organizer: z.string().min(1).optional(),
  city: z.string().min(1).optional(),
  venue: z.string().min(1).optional(),
  date: z.string().datetime({ offset: true }).optional(),
  timeWindow: z.string().min(1).optional(),
  slotsTotal: z.coerce.number().int().min(10).max(1000).optional(),
  slotsBooked: z.coerce.number().int().min(0).optional(),
  status: z.enum(['UPCOMING', 'ACTIVE', 'COMPLETED']).optional(),
})

export const campSearchSchema = z.object({
  city: z.string().optional(),
  status: z.enum(['UPCOMING', 'ACTIVE', 'COMPLETED']).optional(),
  limit: z.coerce.number().min(1).max(100).default(50),
  offset: z.coerce.number().min(0).default(0),
})

export type DonationCampCreateInput = z.infer<typeof donationCampCreateSchema>
export type DonationCampUpdateInput = z.infer<typeof donationCampUpdateSchema>
export type CampSearchInput = z.infer<typeof campSearchSchema>
