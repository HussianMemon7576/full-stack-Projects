import { z } from 'zod'

export const tweetSchema = z.object({
  content: z.string().trim().min(1, 'Tweet cannot be empty').max(300, 'Tweet cannot exceed 300 characters'),
})
export type TweetFormValues = z.infer<typeof tweetSchema>
