import db from '@/drizzle/db'
import { vocabularyWords, wordsTable } from '@/drizzle/schema'
import { eq, and } from 'drizzle-orm'

export function getUserVocabulary({ id }: { id: string }) {
  return db.query.vocabularyWords.findMany({
    where: (fields, operations) => {
      return operations.eq(fields.userId, id)
    },
    with: {
      word: true
    }
  })
}

export async function isWordSaved({ userId, germanWord }: { userId: string; germanWord: string }) {
  const word = await db.query.wordsTable.findFirst({
    where: (fields, operations) => {
      return operations.eq(fields.germanWord, germanWord)
    }
  })

  if (!word) return false

  const saved = await db.query.vocabularyWords.findFirst({
    where: (fields, operations) => {
      return operations.and(operations.eq(fields.userId, userId), operations.eq(fields.wordId, word.id))
    }
  })

  return !!saved
}

export async function saveVocabularyToUser({ userId, word }: { userId: string; word: string }) {
  const wordRecord = await db.query.wordsTable.findFirst({
    where: (fields, operations) => {
      return operations.eq(fields.germanWord, word)
    }
  })

  if (!wordRecord) return null

  // Check if word is already saved for this user
  const existing = await db.query.vocabularyWords.findFirst({
    where: (fields, operations) => {
      return operations.and(operations.eq(fields.userId, userId), operations.eq(fields.wordId, wordRecord.id))
    }
  })

  if (existing) {
    return null // Already saved
  }

  try {
    return await db.insert(vocabularyWords).values({
      userId,
      wordId: wordRecord.id
    })
  } catch (error) {
    // Handle unique constraint violation gracefully
    return null
  }
}
