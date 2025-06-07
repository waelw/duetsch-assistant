'use client'
import { useParams, usePathname, useRouter } from 'next/navigation'
import { match } from 'path-to-regexp'
import { useState, useTransition } from 'react'
import { createChatAction, sendWordToChat } from '../actions'
import ChatEditor, { chatFormType } from './chat-editor'
import { FieldErrors } from 'react-hook-form'

// Convert API errors to react-hook-form compatible format
type ApiErrorFormat =
  | {
      content?: string[] | { message: string[] } | undefined
    }
  | undefined

function convertToFieldErrors(apiErrors: ApiErrorFormat): FieldErrors<chatFormType> | null {
  if (!apiErrors) return null

  const fieldErrors: FieldErrors<chatFormType> = {}

  // Handle content field errors
  if (apiErrors.content) {
    // Handle different formats of content errors
    if (Array.isArray(apiErrors.content)) {
      // Simple array of string messages
      fieldErrors.content = {
        type: 'manual',
        message: apiErrors.content[0]
      }
    } else if (apiErrors.content.message && Array.isArray(apiErrors.content.message)) {
      // Complex object with message array
      fieldErrors.content = {
        type: 'manual',
        message: apiErrors.content.message[0]
      }
    }
  }

  return Object.keys(fieldErrors).length > 0 ? fieldErrors : null
}

function LocationBasedChatHandler() {
  const [errors, setErrors] = useState<FieldErrors<chatFormType> | null>(null)
  const [suggestion, setSuggestion] = useState<string | null>(null)
  const pathname = usePathname()
  const { id } = useParams()
  const isInChat = !!match('/chat/:id')(pathname)
  const [, startTransition] = useTransition()
  const router = useRouter()

  const handleApplySuggestion = () => {
    setErrors(null)
    setSuggestion(null)
  }

  return (
    <ChatEditor
      errors={errors}
      suggestion={suggestion}
      onApplySuggestion={handleApplySuggestion}
      onSubmit={(body) => {
        if (!isInChat) {
          startTransition(async () => {
            if (suggestion) {
              setSuggestion(null)
            }

            const result = await createChatAction(null, body)
            if (result?.error) {
              // Handle error response
              if (result.body && 'errors' in result.body) {
                // Convert API errors to react-hook-form compatible format
                const formattedErrors = convertToFieldErrors(result.body.errors)
                setErrors(formattedErrors)
              }

              // Handle suggestion if available
              if (result.body && 'suggestion' in result.body && typeof result.body.suggestion === 'string') {
                setSuggestion(result.body.suggestion)
              }
            } else if (result && result.body && 'chatId' in result.body) {
              // Handle successful chat creation
              router.push(`/chat/${result.body.chatId}`)
            }
          })
        } else {
          startTransition(async () => {
            if (suggestion) {
              setSuggestion(null)
            }

            const result = await sendWordToChat(null, Number(id), body)
            if (result?.error) {
              // Handle error response
              if (result.body && 'errors' in result.body) {
                // Convert API errors to react-hook-form compatible format
                const formattedErrors = convertToFieldErrors(result.body.errors)
                setErrors(formattedErrors)
              }

              // Handle suggestion if available
              if (result.body && 'suggestion' in result.body && typeof result.body.suggestion === 'string') {
                setSuggestion(result.body.suggestion)
              }
            } else if (result && result.body && 'chatId' in result.body) {
              // Handle successful chat creation
              router.refresh()
            }
          })
        }
      }}
    />
  )
}

export default LocationBasedChatHandler
