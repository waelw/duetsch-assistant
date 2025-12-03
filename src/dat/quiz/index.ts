import db from '@/drizzle/db'
import { quizSessions, quizQuestions, vocabularyWords } from '@/drizzle/schema'
import { eq, desc, sql } from 'drizzle-orm'

export function getUserQuizzes({ id }: { id: string }) {
  return db.query.quizAttempts.findMany({
    where: (fields, operations) => {
      return operations.eq(fields.userId, id)
    }
  })
}

export async function getUserQuizSessions({ userId }: { userId: string }) {
  return db.query.quizSessions.findMany({
    where: (fields, operations) => {
      return operations.eq(fields.userId, userId)
    },
    orderBy: (fields, operations) => [desc(fields.startedAt)],
    with: {
      questions: {
        with: {
          word: true
        },
        orderBy: (fields, operations) => [fields.questionOrder]
      }
    }
  })
}

export async function getQuizSession({ sessionId }: { sessionId: string }) {
  return db.query.quizSessions.findFirst({
    where: (fields, operations) => {
      return operations.eq(fields.id, sessionId)
    },
    with: {
      questions: {
        with: {
          word: true
        },
        orderBy: (fields, operations) => [fields.questionOrder]
      }
    }
  })
}

export async function createQuizSession({
  userId,
  wordIds,
  questionCount
}: {
  userId: string
  wordIds: string[]
  questionCount: number
}) {
  // Get words from vocabulary
  const vocabulary = await db.query.vocabularyWords.findMany({
    where: (fields, operations) => {
      return operations.eq(fields.userId, userId)
    },
    with: {
      word: true
    }
  })

  // Filter to only include words from wordIds if provided, otherwise use all
  const availableWords = wordIds.length > 0 ? vocabulary.filter((v) => wordIds.includes(v.wordId)) : vocabulary

  if (availableWords.length === 0) {
    throw new Error('No words available for quiz')
  }

  // Shuffle and select words
  const shuffled = [...availableWords].sort(() => Math.random() - 0.5)
  const selectedWords = shuffled.slice(0, Math.min(questionCount, availableWords.length))

  // Create quiz session
  const [session] = await db
    .insert(quizSessions)
    .values({
      userId,
      totalQuestions: selectedWords.length,
      correctAnswers: 0,
      score: 0
    })
    .returning()

  // Generate questions for each word
  const questionsToInsert: Array<{
    quizSessionId: string
    wordId: string
    questionType: string
    questionText: string
    correctAnswer: string
    questionOrder: number
  }> = []

  selectedWords.forEach((vocabWord, index) => {
    const word = vocabWord.word
    const order = index + 1

    // Always ask for German translation
    questionsToInsert.push({
      quizSessionId: session.id,
      wordId: word.id,
      questionType: 'translation',
      questionText: `What is the German translation of "${word.translation}"?`,
      correctAnswer: word.germanWord,
      questionOrder: order * 3 - 2 // 1, 4, 7, ...
    })

    // If noun, ask for plural
    if (word.wordType.toLowerCase() === 'noun' && word.plural) {
      questionsToInsert.push({
        quizSessionId: session.id,
        wordId: word.id,
        questionType: 'plural',
        questionText: `What is the plural form of "${word.artikel} ${word.germanWord}"?`,
        correctAnswer: word.plural,
        questionOrder: order * 3 - 1 // 2, 5, 8, ...
      })
    }

    // If verb, ask for German translation (meaning)
    if (word.wordType.toLowerCase() === 'verb') {
      questionsToInsert.push({
        quizSessionId: session.id,
        wordId: word.id,
        questionType: 'conjugation',
        questionText: `What is the German translation of "${word.translation}"?`,
        correctAnswer: word.germanWord,
        questionOrder: order * 3 // 3, 6, 9, ...
      })
    }
  })

  // Sort by questionOrder and renumber sequentially
  questionsToInsert.sort((a, b) => a.questionOrder - b.questionOrder)
  questionsToInsert.forEach((q, idx) => {
    q.questionOrder = idx + 1
  })

  // Insert questions
  if (questionsToInsert.length > 0) {
    await db.insert(quizQuestions).values(questionsToInsert)
  }

  // Update total questions count
  await db.update(quizSessions).set({ totalQuestions: questionsToInsert.length }).where(eq(quizSessions.id, session.id))

  return getQuizSession({ sessionId: session.id })
}

export async function submitQuizAnswer({ questionId, userAnswer }: { questionId: string; userAnswer: string }) {
  const question = await db.query.quizQuestions.findFirst({
    where: (fields, operations) => {
      return operations.eq(fields.id, questionId)
    }
  })

  if (!question) {
    throw new Error('Question not found')
  }

  // Normalize answers for comparison (case-insensitive, trim whitespace)
  const normalizedUserAnswer = userAnswer.trim().toLowerCase()
  const normalizedCorrectAnswer = question.correctAnswer.trim().toLowerCase()
  const isCorrect = normalizedUserAnswer === normalizedCorrectAnswer

  await db
    .update(quizQuestions)
    .set({
      userAnswer,
      isCorrect
    })
    .where(eq(quizQuestions.id, questionId))

  return { isCorrect, correctAnswer: question.correctAnswer }
}

export async function completeQuizSession({ sessionId }: { sessionId: string }) {
  const session = await db.query.quizSessions.findFirst({
    where: (fields, operations) => {
      return operations.eq(fields.id, sessionId)
    },
    with: {
      questions: true
    }
  })

  if (!session) {
    throw new Error('Quiz session not found')
  }

  const correctCount = session.questions.filter((q) => q.isCorrect === true).length
  const score = Math.round((correctCount / session.totalQuestions) * 100)

  await db
    .update(quizSessions)
    .set({
      completedAt: new Date(),
      correctAnswers: correctCount,
      score
    })
    .where(eq(quizSessions.id, sessionId))

  // Update vocabulary word stats
  for (const question of session.questions) {
    const vocabWord = await db.query.vocabularyWords.findFirst({
      where: (fields, operations) => {
        return operations.eq(fields.wordId, question.wordId)
      }
    })

    if (vocabWord) {
      if (question.isCorrect) {
        await db
          .update(vocabularyWords)
          .set({
            timesCorrect: sql`${vocabularyWords.timesCorrect} + 1`,
            lastReviewed: new Date()
          })
          .where(eq(vocabularyWords.id, vocabWord.id))
      } else {
        await db
          .update(vocabularyWords)
          .set({
            timesIncorrect: sql`${vocabularyWords.timesIncorrect} + 1`,
            lastReviewed: new Date()
          })
          .where(eq(vocabularyWords.id, vocabWord.id))
      }
    }
  }

  return getQuizSession({ sessionId })
}
