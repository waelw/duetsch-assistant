import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { getUserQuizSessions } from '@/dat/quiz'
import { currentUser } from '@clerk/nextjs/server'
import { Clock, CheckCircle2, XCircle, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { unauthorized } from 'next/navigation'
import { DeleteQuizButton } from '@/features/quiz/components/delete-quiz-button'

export default async function QuizHistoryPage() {
  const user = await currentUser()
  if (!user) {
    unauthorized()
  }

  const sessions = await getUserQuizSessions({ userId: user.id })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="h-8 w-8" />
          <h1 className="text-3xl font-bold">Quiz History</h1>
        </div>
        <Button asChild>
          <Link href="/quiz">Start New Quiz</Link>
        </Button>
      </div>

      {sessions.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">You haven&apos;t taken any quizzes yet.</p>
              <Button asChild>
                <Link href="/quiz">Start Your First Quiz</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {sessions.map((session) => {
            const startedDate = new Date(session.startedAt)
            const completedDate = session.completedAt ? new Date(session.completedAt) : null
            const score = session.score || 0
            const correctAnswers = session.correctAnswers || 0
            const totalQuestions = session.totalQuestions

            return (
              <Card key={session.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        Quiz Session
                        {session.completedAt ? (
                          <Badge variant={score >= 70 ? 'default' : score >= 50 ? 'secondary' : 'destructive'}>
                            {score}%
                          </Badge>
                        ) : (
                          <Badge variant="outline">In Progress</Badge>
                        )}
                      </CardTitle>
                      <CardDescription>
                        {startedDate.toLocaleDateString()} at {startedDate.toLocaleTimeString()}
                        {completedDate && (
                          <>
                            {' • '}
                            Completed: {completedDate.toLocaleDateString()} at {completedDate.toLocaleTimeString()}
                          </>
                        )}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      {session.completedAt && (
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/quiz/${session.id}/results`}>
                            View Results
                            <ArrowRight className="h-4 w-4 ml-2" />
                          </Link>
                        </Button>
                      )}
                      <DeleteQuizButton sessionId={session.id} />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-6 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      <span className="text-muted-foreground">
                        {correctAnswers} correct out of {totalQuestions}
                      </span>
                    </div>
                    {session.completedAt && (
                      <div className="flex items-center gap-2">
                        {score >= 70 ? (
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500" />
                        )}
                        <span className="text-muted-foreground">
                          {score >= 70 ? 'Passed' : score >= 50 ? 'Needs Improvement' : 'Failed'}
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

