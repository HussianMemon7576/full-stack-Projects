import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})
export type LoginFormValues = z.infer<typeof loginSchema>

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, 'Full name must be at least 3 characters')
    .max(30, 'Full name cannot exceed 30 characters'),
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email'),
  password: z
    .string()
    .min(7, 'Password must be at least 7 characters')
    .max(20, 'Password cannot exceed 20 characters'),
})
export type RegisterFormValues = z.infer<typeof registerSchema>

export const changePasswordSchema = z
  .object({
    oldPassword: z.string().min(7, 'Password must be at least 7 characters').max(20, 'Password cannot exceed 20 characters'),
    newPassword: z.string().min(7, 'Password must be at least 7 characters').max(20, 'Password cannot exceed 20 characters'),
    confirmPassword: z.string().min(7, 'Password must be at least 7 characters').max(20, 'Password cannot exceed 20 characters'),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>

export const changeFullNameSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, 'Full name must be at least 3 characters')
    .max(30, 'Full name cannot exceed 30 characters'),
})
export type ChangeFullNameValues = z.infer<typeof changeFullNameSchema>
