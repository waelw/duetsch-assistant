'use server'

import { auth } from '@clerk/nextjs/server'
import { ChatFormType, ChatActionPrevState, ChatActionResponse, chatFormSchema } from '../types'
import { unauthorized } from 'next/navigation'
import { addWordToChat, createChat } from '@/dat/chat'
// Using plain objects instead of Response class for better serialization

export async function createChatAction(
  prevState: ChatActionPrevState,
  body: ChatFormType
): Promise<ChatActionResponse> {
  const session = await auth()

  if (!session.userId) {
    throw unauthorized()
  }

  const parsedBody = chatFormSchema.safeParse(body)

  if (parsedBody.error) {
    return {
      error: true,
      body: { errors: parsedBody.error.flatten().fieldErrors }
    }
  }

  const res = await createChat(session.userId, body)

  if (res?.error) {
    return {
      error: true,
      body: {
        errors: res.errors,
        message: res.message,
        suggestion: res.suggestion
      }
    } as ChatActionResponse
  }

  // For successful responses
  if (res && !res.error) {
    // Since the createChat function doesn't explicitly return a success case with chatId,
    return {
      error: false,
      body: {
        chatId: res.chatId,
        content: body.content
      }
    }
  }

  // Fallback case
  return { error: true, body: { errors: { content: ['Unknown error'] } } }
}

export async function sendWordToChat(
  prevState: ChatActionPrevState,
  chatId: number,
  body: ChatFormType
): Promise<ChatActionResponse> {
  const session = await auth()

  if (!session.userId) {
    throw unauthorized()
  }

  const parsedBody = chatFormSchema.safeParse(body)

  if (parsedBody.error) {
    return {
      error: true,
      body: { errors: parsedBody.error.flatten().fieldErrors }
    }
  }

  const res = await addWordToChat(chatId, body)

  if (res?.error) {
    return {
      error: true,
      body: {
        errors: res.errors,
        message: res.message,
        suggestion: res.suggestion
      }
    }
  }

  // For successful responses
  if (res && !res.error) {
    // Since the createChat function doesn't explicitly return a success case with chatId,
    return {
      error: false,
      body: {
        chatId: res.chatId,
        content: body.content
      }
    } as ChatActionResponse
  }

  // Fallback case
  return { error: true, body: { errors: { content: ['Unknown error'] } } }
}
