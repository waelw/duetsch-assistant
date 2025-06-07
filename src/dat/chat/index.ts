import db from '@/drizzle/db'
import { chatsTable, wordsOnChat } from '@/drizzle/schema'
import { ChatFormType } from '@/features/chat/types'
import { WordAnalysisResult } from '../words/types'
import { eq } from 'drizzle-orm'
import { checkOrCreateWord } from '../words'

export async function createChat(
  userId: string,
  body: ChatFormType
): Promise<
  | { error: false; chatId: number }
  | { error: true; errors: Record<string, string[]>; message?: string; suggestion?: string }
> {
  const word = (await checkOrCreateWord(body.content)) as WordAnalysisResult

  if (!word) {
    return {
      error: true,
      errors: { content: ['Failed to analyze word'] },
      message: 'Failed to analyze word'
    }
  }

  if (!word.success) {
    if (word.error === 'NOT_NOUN') {
      return {
        error: true,
        errors: { content: ['Word is not a noun'] },
        message: 'Word is not a noun'
      }
    }
    if (word.error === 'INVALID_WORD') {
      return {
        error: true,
        errors: { content: ['Invalid word'] },
        message: 'Invalid word',
        suggestion: word.suggestion
      }
    }
  }

  // Success case - the word is a valid German noun
  if (word.success) {
    const chatCreated = await db
      .insert(chatsTable)
      .values({
        title: body.content,
        userId: userId
      })
      .returning()

    // Find word in DB to get its id
    const dbWord = await db.query.wordsTable.findFirst({
      where: (fields, { eq }) => eq(fields.word, word.word)
    })
    if (!dbWord) {
      return {
        error: true,
        errors: { content: ['Word not found in database after creation'] },
        message: 'Word not found in database after creation'
      }
    }
    await db
      .insert(wordsOnChat)
      .values({
        wordId: dbWord.id,
        chat_id: chatCreated[0].id
      })
      .returning()

    return {
      error: false,
      chatId: chatCreated[0].id
    }
  }
  // Fallback error
  return {
    error: true,
    errors: { content: ['Unknown error'] },
    message: 'Unknown error'
  }
}

export async function getChatById(id: number) {
  return await db.query.chatsTable.findFirst({
    where: (chat) => eq(chat.id, id),
    with: {
      words: {
        with: {
          word: true
        }
      }
    }
  })
}

export async function addWordToChat(
  chatId: number,
  body: ChatFormType
): Promise<
  | { error: false; chatId: number }
  | { error: true; errors: Record<string, string[]>; message?: string; suggestion?: string }
> {
  const word = (await checkOrCreateWord(body.content)) as import('../words/types').WordAnalysisResult

  if (!word) {
    return {
      error: true,
      errors: { content: ['Failed to analyze word'] },
      message: 'Failed to analyze word'
    }
  }

  if (!word.success) {
    if (word.error === 'NOT_NOUN') {
      return {
        error: true,
        errors: { content: ['Word is not a noun'] },
        message: 'Word is not a noun'
      }
    }
    if (word.error === 'INVALID_WORD') {
      return {
        error: true,
        errors: { content: ['Invalid word'] },
        message: 'Invalid word',
        suggestion: word.suggestion
      }
    }
  }

  // Success case - the word is a valid German noun
  if (word.success) {
    // Find word in DB to get its id
    const dbWord = await db.query.wordsTable.findFirst({
      where: (fields, { eq }) => eq(fields.word, word.word)
    })
    if (!dbWord) {
      return {
        error: true,
        errors: { content: ['Word not found in database after creation'] },
        message: 'Word not found in database after creation'
      }
    }
    await db
      .insert(wordsOnChat)
      .values({
        wordId: dbWord.id,
        chat_id: chatId
      })
      .returning()

    return {
      error: false,
      chatId: chatId
    }
  }
  // Fallback error
  return {
    error: true,
    errors: { content: ['Unknown error'] },
    message: 'Unknown error'
  }
}

export async function getAllChatsOfUser(userId: string) {
  return db.query.chatsTable.findMany({
    where: (chat, { eq }) => eq(chat.userId, userId)
  })
}
