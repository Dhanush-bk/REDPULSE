import { z } from 'zod'

export const registerSchema = z.object({
  email: z.string().email('Enter a valid email address.'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(128, 'Password is too long.'),
  name: z.string().min(2, 'Name must be at least 2 characters.').max(100),
  role: z.enum(['DONOR', 'REQUESTER', 'BLOOD_BANK_ADMIN', 'PLATFORM_ADMIN']).default('DONOR'),
  city: z.string().min(1, 'City is required.').optional(),
  pinCode: z.string().regex(/^\d{5,6}$/, 'PIN code must be 5–6 digits.').optional(),
})

export const loginSchema = z.object({
  email: z.string().email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
})

export const forgotPasswordSchema = z.object({
  email: z.string().email('Enter a valid email address.'),
})

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required.'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters.'),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>
