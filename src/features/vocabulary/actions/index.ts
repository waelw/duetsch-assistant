'use server'

import { saveVocabularyToUser, isWordSaved, getAllWords, seedVocabularyForUser } from '@/dat/vocabulary'
import { seedCommonWords } from '@/dat/words'
import { auth } from '@clerk/nextjs/server'
import { unauthorized } from 'next/navigation'

export async function saveWord({ word }: { word: string }) {
  const { userId } = await auth()
  if (!userId) {
    unauthorized()
  }
  await saveVocabularyToUser({ userId, word })
}

export async function checkWordSaved({ germanWord }: { germanWord: string }) {
  const { userId } = await auth()
  if (!userId) {
    unauthorized()
  }
  return await isWordSaved({ userId, germanWord })
}

export async function seedVocabulary() {
  const { userId } = await auth()
  if (!userId) {
    unauthorized()
  }

  try {
    // First, ensure common words exist in the database
    await seedCommonWords()

    // Get all words from the database
    const allWords = await getAllWords()

    if (allWords.length === 0) {
      return { success: false, error: 'No words found in database' }
    }

    // Take up to 100 words (or all if less than 100)
    const wordsToSeed = allWords.slice(0, 100)
    const wordIds = wordsToSeed.map((word) => word.id)

    // Seed vocabulary for the user
    const result = await seedVocabularyForUser({ userId, wordIds })

    return {
      success: result.success,
      added: result.added || 0,
      message: result.message || `Successfully seeded ${result.added || 0} words`,
      error: result.error
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to seed vocabulary'
    }
  }
}
