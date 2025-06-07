import { relations, sql } from 'drizzle-orm'
import { date, integer, pgTable, primaryKey, varchar } from 'drizzle-orm/pg-core'

export const usersTable = pgTable('users', {
  id: varchar({ length: 255 }).primaryKey().unique(),
  email: varchar({ length: 255 }).notNull().unique()
})

export const wordsTable = pgTable('words', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  createdAt: date()
    .default(sql`now()`)
    .notNull(),
  word: varchar({ length: 255 }).notNull(),
  plural: varchar({ length: 255 }).notNull(),
  article: varchar({ length: 255 }).notNull(),
  gender: varchar({ length: 255 }).notNull(),
  translation: varchar({ length: 255 }).notNull(),
  sentenceExample: varchar({ length: 255 }).notNull()
})

export const wordsOnChat = pgTable(
  'words_on_chats',
  {
    wordId: integer('word_id')
      .notNull()
      .references(() => wordsTable.id),
    chat_id: integer('chat_id')
      .notNull()
      .references(() => chatsTable.id)
  },
  (t) => [primaryKey({ columns: [t.wordId, t.chat_id] })]
)

export const chatsTable = pgTable('chats', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  title: varchar({ length: 255 }).notNull(),
  createdAt: date()
    .default(sql`now()`)
    .notNull(),
  userId: varchar({ length: 255 })
    .notNull()
    .references(() => usersTable.id)
})

export const usersRelations = relations(usersTable, ({ many }) => ({
  chats: many(chatsTable)
}))

export const chatsRelations = relations(chatsTable, ({ one, many }) => ({
  author: one(usersTable, {
    fields: [chatsTable.userId],
    references: [usersTable.id]
  }),
  words: many(wordsOnChat)
}))

export const wordsRelations = relations(wordsTable, ({ many }) => ({
  chat: many(wordsOnChat)
}))

export const wordsToChatsRelations = relations(wordsOnChat, ({ one }) => ({
  chat: one(chatsTable, {
    fields: [wordsOnChat.chat_id],
    references: [chatsTable.id]
  }),
  word: one(wordsTable, {
    fields: [wordsOnChat.wordId],
    references: [wordsTable.id]
  })
}))
