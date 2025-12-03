import QuizInterface from '@/features/quiz/components/quiz-interface'
import { getQuiz } from '@/features/quiz/actions'
import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { unauthorized } from 'next/navigation'

export default async function QuizSessionPage({ params }: { params: { id: string } }) {
  const user = await currentUser()
  if (!user) {
    unauthorized()
  }

  const result = await getQuiz({ sessionId: params.id })
  if (!result.success || !result.session) {
    redirect('/quiz')
  }

  // If quiz is completed, redirect to results
  if (result.session.completedAt) {
    redirect(`/quiz/${params.id}/results`)
  }

  return <QuizInterface session={result.session} />
}

