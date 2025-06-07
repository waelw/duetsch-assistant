import { FieldErrors } from 'react-hook-form'
import { z } from 'zod'

// Central chat form schema
export const chatFormSchema = z
  .object({
    content: z.string().min(1, 'Content must not be empty')
  })
  .superRefine((data, ctx) => {
    if (data.content.split(' ').length > 1) {
      ctx.addIssue({
        message: 'Right now we only support one word',
        path: ['content'],
        code: z.ZodIssueCode.custom
      })
    }
  })

export type ChatFormType = z.output<typeof chatFormSchema>

// Standard prevState type for chat actions
export type ChatActionPrevState =
  | void
  | null
  | FieldErrors<ChatFormType>
  | { chatId: number; body: ChatFormType }

// Error/success response for chat actions
export type ChatActionErrorBody = {
  errors: Record<string, string[]>
  message?: string
  suggestion?: string
}

export type ChatActionSuccessBody = {
  chatId: number
  content: string
}

export type ChatActionResponse =
  | { error: true; body: ChatActionErrorBody }
  | { error: false; body: ChatActionSuccessBody }
