'use client'
import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form'
import { Textarea } from '@/components/ui/textarea'
import { Send } from 'lucide-react'
import React from 'react'
import { FieldErrors, useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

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

export type chatFormType = z.output<typeof chatFormSchema>

function ChatEditor({
  onSubmit,
  errors,
  suggestion,
  onApplySuggestion
}: {
  onSubmit: (data: chatFormType) => void
  errors?: FieldErrors<chatFormType> | null
  suggestion?: string | null
  onApplySuggestion?: (suggestion: string) => void
}) {
  const form = useForm({
    resolver: zodResolver(chatFormSchema),
    defaultValues: {
      content: ''
    },
    errors: errors!,
    mode: 'onChange'
  })
  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <div className="space-y-0.5 w-full max-w-[90%]">
        <div className="relative">
          <FormField
            control={form.control}
            name="content"
            render={({ field }) => (
              <Textarea
                {...field}
                placeholder="Enter your new word"
                className="h-16 pe-10 w-full rounded-sm placeholder:text-lg !text-lg"
              />
            )}
          />
          <Button disabled={!form.formState.isValid} className="absolute top-0 bottom-0 h-auto end-0 rounded-s-none">
            <Send />
          </Button>
        </div>
        {suggestion && (
          <div className="flex items-center gap-1">
            <p className="text-xs">Did you mean</p>
            <Button
              size="sm"
              className="text-xs px-0"
              variant="link"
              type="button"
              onClick={() => {
                form.setValue('content', '')

                setTimeout(() => {
                  const wordToUse = suggestion
                  form.setValue('content', wordToUse, { shouldValidate: true })
                  form.clearErrors('content')
                }, 50)

                if (onApplySuggestion) {
                  onApplySuggestion(suggestion)
                }
              }}
            >
              <span>{suggestion}?</span>
            </Button>
          </div>
        )}
      </div>
    </form>
  )
}

export default ChatEditor
