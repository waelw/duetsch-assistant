import db from '@/drizzle/db'
import { chatsTable, wordsOnChat, wordsTable } from '@/drizzle/schema'
import { generateStructuredPrompt } from '../ai-model'

export async function createWord(data: {
  word: string
  plural: string
  article: string
  gender: string
  translation: string
  sentenceExample: string
}) {
  return await db.insert(wordsTable).values(data).returning()
}

export async function analyzeWord(word: string) {
  const systemPrompt = `
    You're a German linguistics expert. Your job is to analyze a single German word and respond with structured JSON. 
    
    Rules:
    1. If the word is a valid **noun**, return a JSON object:
    {
      "word": "<word>",
      "plural": "<plural form>",
      "article": "<article: der|die|das>",
      "gender": "<gender: masculine|feminine|neuter>",
      "arabicTranslation": "<arabic word>"
      "sentenceExample:":"<german sentence on the word make it realistic>"
    }
    
    2. If the word is not a noun (e.g., verb or adjective), reply with:
    { "error": "NOT_NOUN" }
    
    3. If the word is not valid, suggest a correction like this:
    {
      "error": "INVALID_WORD",
      "suggestion": "<closest possible noun>"
    }
    
    ONLY respond with valid JSON. No explanations, no markdown.
      `.trim()
  const wordAnalyzed = await generateStructuredPrompt<
    | {
        success: true
        word: string
        plural: string
        article: string
        gender: string
        arabicTranslation: string
        sentenceExample: string
      }
    | { success: false; error: 'NOT_NOUN' | 'INVALID_WORD'; suggestion?: string }
  >(systemPrompt, word)

  return wordAnalyzed
}

import { WordAnalysisResult } from './types'
import { eq } from 'drizzle-orm'

export async function checkOrCreateWord(text: string): Promise<WordAnalysisResult> {
  let word = await db.query.wordsTable.findFirst({
    where: ({ word }, { ilike }) => ilike(word, `%${text}%`)
  })

  const wordAnalyzed = await analyzeWord(text)

  if (!word) {
    if (!wordAnalyzed || typeof wordAnalyzed !== 'object') {
      return { success: false, error: 'INVALID_WORD' }
    }
    if (!wordAnalyzed.success) {
      if (wordAnalyzed.error === 'NOT_NOUN') {
        return { success: false, error: 'NOT_NOUN' }
      }
      if (wordAnalyzed.error === 'INVALID_WORD') {
        return { success: false, error: 'INVALID_WORD', suggestion: wordAnalyzed.suggestion }
      }
      // fallback
      return { success: false, error: 'INVALID_WORD' }
    }
    // Create word in db
    const wordCreated = await createWord({
      ...wordAnalyzed,
      translation: wordAnalyzed.arabicTranslation
    })
    if (wordAnalyzed.success) {
      word = { ...wordCreated[0] }
    }
  }

  if (word) {
    // Map DB word to WordAnalysisSuccess
    return {
      success: true,
      word: word.word,
      plural: word.plural,
      article: word.article,
      gender: word.gender,
      arabicTranslation: word.translation,
      sentenceExample: word.sentenceExample
    }
  }
  // fallback
  return { success: false, error: 'INVALID_WORD' }
}

export async function getAllUserWord(userId: string) {
  const result = await db
    .select()
    .from(wordsTable)
    .fullJoin(wordsOnChat, eq(wordsOnChat.wordId, wordsTable.id))
    .fullJoin(chatsTable, eq(chatsTable.id, wordsOnChat.chat_id))
    .where(({ chats }) => eq(chats.userId, userId))

  return result.map((item) => item.words)
}
