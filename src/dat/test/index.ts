import db from '@/drizzle/db'
import { chatsTable, testTables, wordOnTest, wordsOnChat, wordsTable } from '@/drizzle/schema'
import { eq, sql } from 'drizzle-orm'

export async function generateTest(userId: string) {
  const words = (
    await db
      .select()
      .from(wordsTable)
      .fullJoin(wordsOnChat, eq(wordsOnChat.wordId, wordsTable.id))
      .fullJoin(chatsTable, eq(chatsTable.id, wordsOnChat.chat_id))
      .where(({ chats }) => eq(chats.userId, userId))
      .orderBy(sql`RANDOM()`)
      .limit(25)
  ).map((item) => item.words!)

  const test = await db.insert(testTables).values({ title: new Date().toDateString(), userId: userId }).returning()

  await db.insert(wordOnTest).values(words.map((word) => ({ wordId: word.id, testId: test[0].id })))

  return test[0]
}

export async function getTest(id: number) {
  return await db.query.testTables.findFirst({
    where: (fields) => eq(fields.id, id),
    with: {
      words: {
        with: { word: true }
      }
    }
  })
}

type UpdateTestData = {
  score?: number
  done?: boolean
}

export async function updateTest(id: number, data: UpdateTestData) {
  return await db.update(testTables).set(data).where(eq(testTables.id, id)).returning()
}

export async function getAllTestsOfUser(userId: string) {
  return await db.query.testTables.findMany({
    where: (fields) => eq(fields.userId, userId)
  })
}
