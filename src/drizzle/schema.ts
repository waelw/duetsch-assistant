import { relations, sql } from 'drizzle-orm'
import { pgTable, text, varchar, timestamp, integer, boolean, uniqueIndex } from 'drizzle-orm/pg-core'
import { z } from 'zod'

export const usersTable = pgTable('users', {
  id: varchar({ length: 255 }).primaryKey(),
  email: varchar({ length: 255 }).notNull().unique()
})

export const wordsTable = pgTable('words', {
  id: varchar('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  germanWord: text('german_word').notNull(),
  translation: text('translation').notNull(),
  wordType: text('word_type').notNull(), // noun, verb, adjective, etc.
  artikel: text('artikel'), // der, die, das for nouns
  plural: text('plural'), // plural form for nouns
  conjugations: text('conjugations'), // JSON string for verb forms
  timesCorrect: integer('times_correct').default(0),
  timesIncorrect: integer('times_incorrect').default(0),
  lastReviewed: timestamp('last_reviewed'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  examples: text('examples')
})

export const wordsRelatoins = relations(wordsTable, ({ many }) => ({
  vocabularies: many(vocabularyWords)
}))

export const vocabularyWords = pgTable(
  'vocabulary_user',
  {
    id: varchar('id')
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    userId: varchar('user_id').notNull(),
    wordId: varchar('word_id').notNull(),
    timesCorrect: integer('times_correct').default(0),
    timesIncorrect: integer('times_incorrect').default(0),
    lastReviewed: timestamp('last_reviewed'),
    createdAt: timestamp('created_at').notNull().defaultNow()
  },
  (table) => ({
    userWordUnique: uniqueIndex('vocabulary_user_user_id_word_id_unique').on(table.userId, table.wordId)
  })
)

export const vocabulariesRelations = relations(vocabularyWords, ({ one }) => ({
  word: one(wordsTable, {
    fields: [vocabularyWords.wordId],
    references: [wordsTable.id]
  })
}))

export const quizSessions = pgTable('quiz_sessions', {
  id: varchar('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: varchar('user_id').notNull(),
  startedAt: timestamp('started_at').notNull().defaultNow(),
  completedAt: timestamp('completed_at'),
  totalQuestions: integer('total_questions').notNull(),
  correctAnswers: integer('correct_answers').default(0),
  score: integer('score').default(0) // percentage
})

export const quizSessionsRelations = relations(quizSessions, ({ many, one }) => ({
  questions: many(quizQuestions),
  user: one(usersTable, {
    fields: [quizSessions.userId],
    references: [usersTable.id]
  })
}))

export const quizQuestions = pgTable('quiz_questions', {
  id: varchar('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  quizSessionId: varchar('quiz_session_id').notNull(),
  wordId: varchar('word_id').notNull(),
  questionType: text('question_type').notNull(), // translation, plural, conjugation
  questionText: text('question_text').notNull(),
  correctAnswer: text('correct_answer').notNull(),
  userAnswer: text('user_answer'),
  isCorrect: boolean('is_correct'),
  questionOrder: integer('question_order').notNull()
})

export const quizAttempts = pgTable('quiz_attempts', {
  id: varchar('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: varchar('user_id').notNull(),
  quizType: text('quiz_type').notNull(), // multiple_choice, fill_blank, conjugation
  wordId: varchar('word_id').notNull(),
  isCorrect: boolean('is_correct').notNull(),
  userAnswer: text('user_answer'),
  correctAnswer: text('correct_answer'),
  completedAt: timestamp('completed_at').defaultNow()
})

export const quizQuestionsRelations = relations(quizQuestions, ({ one }) => ({
  quizSession: one(quizSessions, {
    fields: [quizQuestions.quizSessionId],
    references: [quizSessions.id]
  }),
  word: one(wordsTable, {
    fields: [quizQuestions.wordId],
    references: [wordsTable.id]
  })
}))

// Additional validation schemas
export const translateWordSchema = z.object({
  word: z.string().min(1, 'Word is required'),
  userLanguage: z.string().optional().default('en')
})

export const generateQuizSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  questionCount: z.number().min(1).max(20).optional().default(5)
})

// Types
export type InsertUser = typeof usersTable.$inferInsert
export type User = typeof usersTable.$inferSelect
export type VocabularyWord = typeof wordsTable.$inferSelect
export type InsertVocabularyWord = typeof wordsTable.$inferInsert
export type QuizAttempt = typeof quizAttempts.$inferSelect
export type InsertQuizAttempt = typeof quizAttempts.$inferInsert
export type QuizSession = typeof quizSessions.$inferSelect
export type InsertQuizSession = typeof quizSessions.$inferInsert
export type QuizQuestion = typeof quizQuestions.$inferSelect
export type InsertQuizQuestion = typeof quizQuestions.$inferInsert

// Additional types for frontend
export type WordType = 'noun' | 'verb' | 'adjective' | 'adverb' | 'other'
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced'
export type QuizType = 'multiple_choice' | 'fill_blank' | 'conjugation'
export type Artikel = 'der' | 'die' | 'das'
