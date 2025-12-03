import QuizResults from '@/features/quiz/components/quiz-results'
import { getQuiz } from '@/features/quiz/actions'
import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { unauthorized } from 'next/navigation'

export default async function QuizResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await currentUser()
  if (!user) {
    unauthorized()
  }

  const result = await getQuiz({ sessionId: id })
  if (!result.success || !result.session) {
    redirect('/quiz')
  }

  // If quiz is not completed, redirect to quiz
  if (!result.session.completedAt) {
    redirect(`/quiz/${id}`)
  }

  return <QuizResults session={result.session} />
}

