import { z } from 'zod'

export const uploadVideoSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(200, 'Title cannot exceed 200 characters'),
  description: z
    .string()
    .trim()
    .min(3, 'Description must be at least 3 characters')
    .max(500, 'Description cannot exceed 500 characters'),
})
export type UploadVideoFormValues = z.infer<typeof uploadVideoSchema>
