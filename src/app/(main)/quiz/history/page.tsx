import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { getUserQuizSessions } from '@/dat/quiz'
import { currentUser } from '@clerk/nextjs/server'
import { Calendar, CheckCircle2, Clock, History, Play, XCircle } from 'lucide-react'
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
    <div className="space-y-8 animate-in fade-in-50 duration-500">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-primary/10 rounded-lg">
            <History className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Quiz History</h1>
            <p className="text-muted-foreground">Review your past performance</p>
          </div>
        </div>
        <Button asChild>
          <Link href="/quiz">
            <Play className="h-4 w-4 mr-2" />
            Start New Quiz
          </Link>
        </Button>
      </div>

      {sessions.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <History className="h-8 w-8 text-muted-foreground/50" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No Quizzes Yet</h3>
              <p className="text-muted-foreground mb-6">
                You haven&apos;t taken any quizzes yet. Start one now to test your knowledge!
              </p>
              <Button asChild>
                <Link href="/quiz">Start Your First Quiz</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {sessions.map((session) => {
            const startedDate = new Date(session.startedAt)
            const score = session.score || 0
            const correctAnswers = session.correctAnswers || 0
            const totalQuestions = session.totalQuestions

            return (
              <Card key={session.id} className="group hover:border-primary/20 transition-colors">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-lg">
                          {session.completedAt ? 'Completed Quiz' : 'In Progress'}
                        </h3>
                        {session.completedAt ? (
                          <Badge variant={score >= 80 ? 'default' : score >= 60 ? 'secondary' : 'destructive'}>
                            {score}% Score
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="animate-pulse">In Progress</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {startedDate.toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {startedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="hidden md:flex items-center gap-8 mr-4">
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground">Questions</p>
                          <p className="font-semibold">{totalQuestions}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground">Correct</p>
                          <p className="font-semibold text-green-600 dark:text-green-400">{correctAnswers}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground">Incorrect</p>
                          <p className="font-semibold text-red-600 dark:text-red-400">
                            {session.completedAt ? totalQuestions - correctAnswers : '-'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 w-full md:w-auto">
                        {session.completedAt && (
                          <Button asChild variant="outline" size="sm" className="flex-1 md:flex-none">
                            <Link href={`/quiz/${session.id}/results`}>
                              View Details
                            </Link>
                          </Button>
                        )}
                        <DeleteQuizButton sessionId={session.id} />
                      </div>
                    </div>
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

