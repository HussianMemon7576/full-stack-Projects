import { z } from 'zod'

export const playlistSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(50, 'Title cannot exceed 50 characters'),
  descripition: z.string().trim().min(1, 'Description is required').max(350, 'Description cannot exceed 350 characters'),
})
export type PlaylistFormValues = z.infer<typeof playlistSchema>

export const playlistUpdateSchema = z.object({
  title: z.string().trim().min(1, 'Title cannot be empty').max(100, 'Title cannot exceed 100 characters').optional().or(z.literal('')),
  descripition: z.string().trim().min(1, 'Description cannot be empty').max(350, 'Description cannot exceed 350 characters').optional().or(z.literal('')),
}).refine((v) => (v.title && v.title.trim().length > 0) || (v.descripition && v.descripition.trim().length > 0), {
  message: 'Provide at least a title or description.',
  path: ['title'],
})
export type PlaylistUpdateFormValues = z.infer<typeof playlistUpdateSchema>
