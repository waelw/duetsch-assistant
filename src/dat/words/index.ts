import db from '@/drizzle/db'
import { wordsTable } from '@/drizzle/schema'
import { openai } from '@ai-sdk/openai'
import { generateObject } from 'ai'
import { z } from 'zod'

const schema = z.object({
  germanWord: z.string(),
  translation: z.string(),
  wordType: z.string(),
  artikel: z.string(),
  plural: z.string().optional(),
  conjugations: z.array(z.string()).optional(),
  examples: z.array(z.string()).optional()
})

const SYSTEM_PROMPT = `
You are a German language assistant.
I will give you a German word, and you must return a JSON object with the following fields:
- germanWord: the word itself
- translation: its English translation
- wordType: noun, verb, adjective, etc.
- artikel: der/die/das if it's a noun, otherwise empty string
- plural: if it's a noun, the plural form
- conjugations: if it's a verb, give me basic conjugations with er/sie/es in present and perfect and prätiritum in the wat present-perfect-prätiritum and write only the verb without any extras with spaces between them
- examples: array of 2 strings. Each string must be the German sentence followed by its English translation in parentheses.
- if the user gave you a plural word, you must take the singular form and that becomes the germanWord and return the plural form in the plural field.

Example of examples array:
["Der Hund spielt im Garten. (The dog plays in the garden.)", "Ich habe einen Hund. (I have a dog.)"]
`
export async function translateWordUsingAi({ word }: { word: string }) {
  const { object } = await generateObject({
    model: openai('gpt-4o-mini'), // or another model you want
    schema,
    system: SYSTEM_PROMPT,
    prompt: `${word}`
  })

  await db.insert(wordsTable).values({
    ...object,
    examples: object.examples?.join(', '),
    conjugations: object.conjugations?.join(', ')
  })

  return object
}

export async function findWord({ word }: { word: string }) {
  return db.query.wordsTable.findFirst({
    where: (fields, operations) => {
      return operations.eq(fields.germanWord, word)
    }
  })
}
