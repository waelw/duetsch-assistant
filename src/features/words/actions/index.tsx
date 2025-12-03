'use server'

import { findWord, translateWordUsingAi, generateExampleSentences } from '@/dat/words'

export async function translateWord(word: string) {
  const dbRes = await findWord({ word })
  if (dbRes) {
    // Serialize Date objects to strings for client component
    return {
      germanWord: dbRes.germanWord,
      translation: dbRes.translation,
      wordType: dbRes.wordType,
      artikel: dbRes.artikel || undefined,
      plural: dbRes.plural || undefined,
      conjugations: dbRes.conjugations?.split(',').filter(Boolean),
      examples: dbRes.examples?.split(',').filter(Boolean),
      createdAt: dbRes.createdAt instanceof Date ? dbRes.createdAt.toISOString() : dbRes.createdAt,
      lastReviewed: dbRes.lastReviewed instanceof Date ? dbRes.lastReviewed.toISOString() : dbRes.lastReviewed
    }
  }
  const res = await translateWordUsingAi({ word })
  // Ensure the AI response is a plain serializable object
  return {
    germanWord: res.germanWord,
    translation: res.translation,
    wordType: res.wordType,
    artikel: res.artikel || undefined,
    plural: res.plural || undefined,
    conjugations: res.conjugations || undefined,
    examples: res.examples || undefined
  }
}

export async function getExampleSentences({
  germanWord,
  translation,
  wordType
}: {
  germanWord: string
  translation: string
  wordType: string
}) {
  try {
    const sentences = await generateExampleSentences({ germanWord, translation, wordType })
    return { success: true, sentences }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to generate example sentences',
      sentences: []
    }
  }
}
