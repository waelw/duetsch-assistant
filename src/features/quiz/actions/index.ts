'use server'

import { createQuizSession, submitQuizAnswer, completeQuizSession, getQuizSession, deleteQuizSession } from '@/dat/quiz'
import { getUserVocabularyCount } from '@/dat/vocabulary'
import { auth } from '@clerk/nextjs/server'
import { unauthorized } from 'next/navigation'

export async function createQuiz({ questionCount = 10 }: { questionCount?: number }) {
  const { userId } = await auth()
  if (!userId) {
    unauthorized()
  }

  try {
    // Check if user has at least 10 words saved
    const wordCount = await getUserVocabularyCount({ userId })
    if (wordCount < 10) {
      return { 
        success: false, 
        error: `You need at least 10 words saved to create a quiz. You currently have ${wordCount} word${wordCount !== 1 ? 's' : ''}.` 
      }
    }

    const session = await createQuizSession({
      userId,
      wordIds: [], // Empty array means use all words
      questionCount
    })
    return { success: true, sessionId: session?.id }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Failed to create quiz' }
  }
}

export async function submitAnswer({ questionId, userAnswer }: { questionId: string; userAnswer: string }) {
  const { userId } = await auth()
  if (!userId) {
    unauthorized()
  }

  try {
    const result = await submitQuizAnswer({ questionId, userAnswer })
    return { success: true, ...result }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Failed to submit answer' }
  }
}

export async function completeQuiz({ sessionId }: { sessionId: string }) {
  const { userId } = await auth()
  if (!userId) {
    unauthorized()
  }

  try {
    const session = await completeQuizSession({ sessionId })
    return { success: true, session }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Failed to complete quiz' }
  }
}

export async function getQuiz({ sessionId }: { sessionId: string }) {
  const { userId } = await auth()
  if (!userId) {
    unauthorized()
  }

  try {
    const session = await getQuizSession({ sessionId })
    if (!session || session.userId !== userId) {
      return { success: false, error: 'Quiz not found' }
    }
    return { success: true, session }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Failed to get quiz' }
  }
}

export async function deleteQuiz({ sessionId }: { sessionId: string }) {
  const { userId } = await auth()
  if (!userId) {
    unauthorized()
  }

  try {
    await deleteQuizSession({ sessionId, userId })
    return { success: true }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Failed to delete quiz' }
  }
}


