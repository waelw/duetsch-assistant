import db from '@/drizzle/db'
import { usersTable } from '@/drizzle/schema'
import { getUserVocabulary } from '../vocabulary'
import { getUserQuizzes } from '../quiz'

export function createUser({ email, id }: { email: string; id: string }) {
  return db.insert(usersTable).values({
    email,
    id
  })
}

export async function getUserProgress({ id }: { id: string }) {
  const vocabulary = await getUserVocabulary({ id })
  const quizHistory = await getUserQuizzes({ id })

  const recentQuizzes = quizHistory.filter((attempt) => {
    if (!attempt.completedAt) return false
    const attemptDate = new Date(attempt.completedAt)
    const daysAgo = (Date.now() - attemptDate.getTime()) / (1000 * 60 * 60 * 24)
    return daysAgo <= 30 // Last 30 days
  })

  const correctAnswers = recentQuizzes.filter((attempt) => attempt.isCorrect).length
  const averageAccuracy = recentQuizzes.length > 0 ? Math.round((correctAnswers / recentQuizzes.length) * 100) : 0
  const wordsLearned = vocabulary.filter((word) => (word.timesCorrect || 0) > (word.timesIncorrect || 0)).length
  const today = new Date()
  let streak = 0
  for (let i = 0; i < 30; i++) {
    const checkDate = new Date(today.getTime() - i * 24 * 60 * 60 * 1000)
    const hasActivity =
      vocabulary.some((word) => {
        if (!word.createdAt) return false
        const wordDate = new Date(word.createdAt)
        return wordDate.toDateString() === checkDate.toDateString()
      }) ||
      quizHistory.some((attempt) => {
        if (!attempt.completedAt) return false
        const attemptDate = new Date(attempt.completedAt)
        return attemptDate.toDateString() === checkDate.toDateString()
      })

    if (hasActivity) {
      streak++
    } else if (streak > 0) {
      break
    }
  }
  const totalWords = vocabulary.length

  // Recent activity (last 7 days)
  const recentActivity = []
  for (let i = 0; i < 7; i++) {
    const date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000)
    const dateStr = date.toISOString().split('T')[0]

    const wordsAdded = vocabulary.filter((word) => {
      const wordDate = new Date(word.createdAt)
      return wordDate.toDateString() === date.toDateString()
    }).length

    const dayQuizzes = quizHistory.filter((attempt) => {
      if (!attempt.completedAt) return false
      const attemptDate = new Date(attempt.completedAt)
      return attemptDate.toDateString() === date.toDateString()
    })

    const dayCorrect = dayQuizzes.filter((attempt) => attempt.isCorrect).length
    const quizScore = dayQuizzes.length > 0 ? Math.round((dayCorrect / dayQuizzes.length) * 100) : 0

    recentActivity.push({
      date: dateStr,
      wordsAdded,
      quizScore: quizScore || 0
    })
  }

  return {
    totalWords,
    wordsLearned,
    streak,
    quizzesCompleted: quizHistory.length,
    averageAccuracy,
    weeklyGoal: 20, // Default goal
    weeklyProgress: vocabulary.filter((word) => {
      const wordDate = new Date(word.createdAt)
      const daysAgo = (Date.now() - wordDate.getTime()) / (1000 * 60 * 60 * 24)
      return daysAgo <= 7
    }).length,
    recentActivity // Already ordered from most recent to oldest
  }
}
