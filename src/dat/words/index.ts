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

export async function createWordIfNotExists({
  germanWord,
  translation,
  wordType,
  artikel,
  plural,
  conjugations,
  examples
}: {
  germanWord: string
  translation: string
  wordType: string
  artikel?: string
  plural?: string
  conjugations?: string
  examples?: string
}) {
  const existing = await findWord({ word: germanWord })
  if (existing) {
    return existing
  }

  const [newWord] = await db
    .insert(wordsTable)
    .values({
      germanWord,
      translation,
      wordType,
      artikel: artikel || null,
      plural: plural || null,
      conjugations: conjugations || null,
      examples: examples || null
    })
    .returning()

  return newWord
}

// Common German words for seeding
const COMMON_GERMAN_WORDS = [
  // Nouns
  { germanWord: 'Haus', translation: 'house', wordType: 'noun', artikel: 'das', plural: 'Häuser' },
  { germanWord: 'Hund', translation: 'dog', wordType: 'noun', artikel: 'der', plural: 'Hunde' },
  { germanWord: 'Katze', translation: 'cat', wordType: 'noun', artikel: 'die', plural: 'Katzen' },
  { germanWord: 'Buch', translation: 'book', wordType: 'noun', artikel: 'das', plural: 'Bücher' },
  { germanWord: 'Tisch', translation: 'table', wordType: 'noun', artikel: 'der', plural: 'Tische' },
  { germanWord: 'Stuhl', translation: 'chair', wordType: 'noun', artikel: 'der', plural: 'Stühle' },
  { germanWord: 'Fenster', translation: 'window', wordType: 'noun', artikel: 'das', plural: 'Fenster' },
  { germanWord: 'Tür', translation: 'door', wordType: 'noun', artikel: 'die', plural: 'Türen' },
  { germanWord: 'Auto', translation: 'car', wordType: 'noun', artikel: 'das', plural: 'Autos' },
  { germanWord: 'Straße', translation: 'street', wordType: 'noun', artikel: 'die', plural: 'Straßen' },
  { germanWord: 'Baum', translation: 'tree', wordType: 'noun', artikel: 'der', plural: 'Bäume' },
  { germanWord: 'Blume', translation: 'flower', wordType: 'noun', artikel: 'die', plural: 'Blumen' },
  { germanWord: 'Wasser', translation: 'water', wordType: 'noun', artikel: 'das', plural: 'Wasser' },
  { germanWord: 'Brot', translation: 'bread', wordType: 'noun', artikel: 'das', plural: 'Brote' },
  { germanWord: 'Milch', translation: 'milk', wordType: 'noun', artikel: 'die', plural: 'Milch' },
  { germanWord: 'Kaffee', translation: 'coffee', wordType: 'noun', artikel: 'der', plural: 'Kaffees' },
  { germanWord: 'Tee', translation: 'tea', wordType: 'noun', artikel: 'der', plural: 'Tees' },
  { germanWord: 'Apfel', translation: 'apple', wordType: 'noun', artikel: 'der', plural: 'Äpfel' },
  { germanWord: 'Banane', translation: 'banana', wordType: 'noun', artikel: 'die', plural: 'Bananen' },
  { germanWord: 'Mann', translation: 'man', wordType: 'noun', artikel: 'der', plural: 'Männer' },
  { germanWord: 'Frau', translation: 'woman', wordType: 'noun', artikel: 'die', plural: 'Frauen' },
  { germanWord: 'Kind', translation: 'child', wordType: 'noun', artikel: 'das', plural: 'Kinder' },
  { germanWord: 'Freund', translation: 'friend', wordType: 'noun', artikel: 'der', plural: 'Freunde' },
  { germanWord: 'Mutter', translation: 'mother', wordType: 'noun', artikel: 'die', plural: 'Mütter' },
  { germanWord: 'Vater', translation: 'father', wordType: 'noun', artikel: 'der', plural: 'Väter' },
  { germanWord: 'Bruder', translation: 'brother', wordType: 'noun', artikel: 'der', plural: 'Brüder' },
  { germanWord: 'Schwester', translation: 'sister', wordType: 'noun', artikel: 'die', plural: 'Schwestern' },
  { germanWord: 'Schule', translation: 'school', wordType: 'noun', artikel: 'die', plural: 'Schulen' },
  { germanWord: 'Lehrer', translation: 'teacher', wordType: 'noun', artikel: 'der', plural: 'Lehrer' },
  { germanWord: 'Student', translation: 'student', wordType: 'noun', artikel: 'der', plural: 'Studenten' },
  { germanWord: 'Stadt', translation: 'city', wordType: 'noun', artikel: 'die', plural: 'Städte' },
  { germanWord: 'Land', translation: 'country', wordType: 'noun', artikel: 'das', plural: 'Länder' },
  { germanWord: 'Sprache', translation: 'language', wordType: 'noun', artikel: 'die', plural: 'Sprachen' },
  { germanWord: 'Wort', translation: 'word', wordType: 'noun', artikel: 'das', plural: 'Wörter' },
  { germanWord: 'Zeit', translation: 'time', wordType: 'noun', artikel: 'die', plural: 'Zeiten' },
  { germanWord: 'Tag', translation: 'day', wordType: 'noun', artikel: 'der', plural: 'Tage' },
  { germanWord: 'Nacht', translation: 'night', wordType: 'noun', artikel: 'die', plural: 'Nächte' },
  { germanWord: 'Woche', translation: 'week', wordType: 'noun', artikel: 'die', plural: 'Wochen' },
  { germanWord: 'Monat', translation: 'month', wordType: 'noun', artikel: 'der', plural: 'Monate' },
  { germanWord: 'Jahr', translation: 'year', wordType: 'noun', artikel: 'das', plural: 'Jahre' },
  { germanWord: 'Stunde', translation: 'hour', wordType: 'noun', artikel: 'die', plural: 'Stunden' },
  { germanWord: 'Minute', translation: 'minute', wordType: 'noun', artikel: 'die', plural: 'Minuten' },
  { germanWord: 'Hand', translation: 'hand', wordType: 'noun', artikel: 'die', plural: 'Hände' },
  { germanWord: 'Fuß', translation: 'foot', wordType: 'noun', artikel: 'der', plural: 'Füße' },
  { germanWord: 'Auge', translation: 'eye', wordType: 'noun', artikel: 'das', plural: 'Augen' },
  { germanWord: 'Ohr', translation: 'ear', wordType: 'noun', artikel: 'das', plural: 'Ohren' },
  { germanWord: 'Nase', translation: 'nose', wordType: 'noun', artikel: 'die', plural: 'Nasen' },
  { germanWord: 'Mund', translation: 'mouth', wordType: 'noun', artikel: 'der', plural: 'Münder' },
  { germanWord: 'Kopf', translation: 'head', wordType: 'noun', artikel: 'der', plural: 'Köpfe' },
  { germanWord: 'Herz', translation: 'heart', wordType: 'noun', artikel: 'das', plural: 'Herzen' },
  // Verbs
  { germanWord: 'sein', translation: 'to be', wordType: 'verb', conjugations: 'ist war ist gewesen' },
  { germanWord: 'haben', translation: 'to have', wordType: 'verb', conjugations: 'hat hatte hat gehabt' },
  { germanWord: 'gehen', translation: 'to go', wordType: 'verb', conjugations: 'geht ging ist gegangen' },
  { germanWord: 'kommen', translation: 'to come', wordType: 'verb', conjugations: 'kommt kam ist gekommen' },
  { germanWord: 'machen', translation: 'to make', wordType: 'verb', conjugations: 'macht machte hat gemacht' },
  { germanWord: 'sehen', translation: 'to see', wordType: 'verb', conjugations: 'sieht sah hat gesehen' },
  { germanWord: 'wissen', translation: 'to know', wordType: 'verb', conjugations: 'weiß wusste hat gewusst' },
  { germanWord: 'sagen', translation: 'to say', wordType: 'verb', conjugations: 'sagt sagte hat gesagt' },
  { germanWord: 'geben', translation: 'to give', wordType: 'verb', conjugations: 'gibt gab hat gegeben' },
  { germanWord: 'nehmen', translation: 'to take', wordType: 'verb', conjugations: 'nimmt nahm hat genommen' },
  { germanWord: 'finden', translation: 'to find', wordType: 'verb', conjugations: 'findet fand hat gefunden' },
  { germanWord: 'denken', translation: 'to think', wordType: 'verb', conjugations: 'denkt dachte hat gedacht' },
  { germanWord: 'sprechen', translation: 'to speak', wordType: 'verb', conjugations: 'spricht sprach hat gesprochen' },
  {
    germanWord: 'verstehen',
    translation: 'to understand',
    wordType: 'verb',
    conjugations: 'versteht verstand hat verstanden'
  },
  { germanWord: 'lernen', translation: 'to learn', wordType: 'verb', conjugations: 'lernt lernte hat gelernt' },
  { germanWord: 'lesen', translation: 'to read', wordType: 'verb', conjugations: 'liest las hat gelesen' },
  {
    germanWord: 'schreiben',
    translation: 'to write',
    wordType: 'verb',
    conjugations: 'schreibt schrieb hat geschrieben'
  },
  { germanWord: 'hören', translation: 'to hear', wordType: 'verb', conjugations: 'hört hörte hat gehört' },
  { germanWord: 'essen', translation: 'to eat', wordType: 'verb', conjugations: 'isst aß hat gegessen' },
  { germanWord: 'trinken', translation: 'to drink', wordType: 'verb', conjugations: 'trinkt trank hat getrunken' },
  { germanWord: 'schlafen', translation: 'to sleep', wordType: 'verb', conjugations: 'schläft schlief hat geschlafen' },
  {
    germanWord: 'arbeiten',
    translation: 'to work',
    wordType: 'verb',
    conjugations: 'arbeitet arbeitete hat gearbeitet'
  },
  { germanWord: 'spielen', translation: 'to play', wordType: 'verb', conjugations: 'spielt spielte hat gespielt' },
  { germanWord: 'kaufen', translation: 'to buy', wordType: 'verb', conjugations: 'kauft kaufte hat gekauft' },
  {
    germanWord: 'verkaufen',
    translation: 'to sell',
    wordType: 'verb',
    conjugations: 'verkauft verkaufte hat verkauft'
  },
  { germanWord: 'lieben', translation: 'to love', wordType: 'verb', conjugations: 'liebt liebte hat geliebt' },
  { germanWord: 'mögen', translation: 'to like', wordType: 'verb', conjugations: 'mag mochte hat gemocht' },
  { germanWord: 'wollen', translation: 'to want', wordType: 'verb', conjugations: 'will wollte hat gewollt' },
  { germanWord: 'müssen', translation: 'to must', wordType: 'verb', conjugations: 'muss musste hat gemusst' },
  { germanWord: 'können', translation: 'to can', wordType: 'verb', conjugations: 'kann konnte hat gekonnt' },
  { germanWord: 'sollen', translation: 'to should', wordType: 'verb', conjugations: 'soll sollte hat gesollt' },
  { germanWord: 'dürfen', translation: 'to be allowed', wordType: 'verb', conjugations: 'darf durfte hat gedurft' },
  // Adjectives
  { germanWord: 'gut', translation: 'good', wordType: 'adjective' },
  { germanWord: 'schlecht', translation: 'bad', wordType: 'adjective' },
  { germanWord: 'groß', translation: 'big', wordType: 'adjective' },
  { germanWord: 'klein', translation: 'small', wordType: 'adjective' },
  { germanWord: 'neu', translation: 'new', wordType: 'adjective' },
  { germanWord: 'alt', translation: 'old', wordType: 'adjective' },
  { germanWord: 'jung', translation: 'young', wordType: 'adjective' },
  { germanWord: 'schön', translation: 'beautiful', wordType: 'adjective' },
  { germanWord: 'hässlich', translation: 'ugly', wordType: 'adjective' },
  { germanWord: 'schnell', translation: 'fast', wordType: 'adjective' },
  { germanWord: 'langsam', translation: 'slow', wordType: 'adjective' },
  { germanWord: 'warm', translation: 'warm', wordType: 'adjective' },
  { germanWord: 'kalt', translation: 'cold', wordType: 'adjective' },
  { germanWord: 'heiß', translation: 'hot', wordType: 'adjective' },
  { germanWord: 'leicht', translation: 'light', wordType: 'adjective' },
  { germanWord: 'schwer', translation: 'heavy', wordType: 'adjective' },
  { germanWord: 'teuer', translation: 'expensive', wordType: 'adjective' },
  { germanWord: 'billig', translation: 'cheap', wordType: 'adjective' },
  { germanWord: 'richtig', translation: 'correct', wordType: 'adjective' },
  { germanWord: 'falsch', translation: 'wrong', wordType: 'adjective' },
  { germanWord: 'froh', translation: 'happy', wordType: 'adjective' },
  { germanWord: 'traurig', translation: 'sad', wordType: 'adjective' },
  { germanWord: 'müde', translation: 'tired', wordType: 'adjective' },
  { germanWord: 'gesund', translation: 'healthy', wordType: 'adjective' },
  { germanWord: 'krank', translation: 'sick', wordType: 'adjective' }
]

export async function seedCommonWords() {
  const createdWords = []
  for (const word of COMMON_GERMAN_WORDS) {
    const created = await createWordIfNotExists(word)
    createdWords.push(created)
  }
  return createdWords
}

const exampleSentencesSchema = z.object({
  sentences: z.array(
    z.object({
      level: z.enum(['A1', 'A2', 'B1']),
      german: z.string(),
      english: z.string()
    })
  )
})

export async function generateExampleSentences({
  germanWord,
  translation,
  wordType
}: {
  germanWord: string
  translation: string
  wordType: string
}) {
  const { object } = await generateObject({
    model: openai('gpt-4o-mini'),
    schema: exampleSentencesSchema,
    system: `You are a German language teaching assistant. Generate 1-3 example sentences for the given German word at different CEFR levels (A1, A2, B1).

Rules:
- A1 level: Very simple sentences with basic vocabulary, present tense, simple structures
- A2 level: Slightly more complex sentences, may include past tense or simple subordinate clauses
- B1 level: More complex sentences with varied structures, idiomatic expressions, or more advanced grammar

For each sentence:
- Write a natural German sentence that uses the word in context
- Provide the English translation
- Make sure the word is clearly used in the sentence
- Vary the sentence structures and contexts

Return 1-3 sentences total, prioritizing different levels.`,
    prompt: `Generate example sentences for:
German word: ${germanWord}
English translation: ${translation}
Word type: ${wordType}

Generate 1-3 sentences at A1, A2, or B1 levels.`
  })

  return object.sentences
}
