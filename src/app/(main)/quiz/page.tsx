import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getUserVocabulary } from '@/dat/vocabulary'
import { createQuiz } from '@/features/quiz/actions'
import { currentUser } from '@clerk/nextjs/server'
import { Brain, History, Play, Trophy } from 'lucide-react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { unauthorized } from 'next/navigation'

export default async function QuizPage() {
  const user = await currentUser()
  if (!user) {
    unauthorized()
  }

  const vocabulary = await getUserVocabulary({ id: user.id })
  const wordCount = vocabulary.length

  async function startQuiz(formData: FormData) {
    'use server'
    const questionCount = parseInt(formData.get('questionCount') as string) || 10
    const result = await createQuiz({ questionCount })
    if (result.success && result.sessionId) {
      redirect(`/quiz/${result.sessionId}`)
    }
  }

  if (wordCount < 10) {
    return (
      <div className="space-y-8 animate-in fade-in-50 duration-500">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-primary/10 rounded-lg">
            <Brain className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Quiz Mode</h1>
            <p className="text-muted-foreground">Test your knowledge and track your progress</p>
          </div>
        </div>

        <Card className="border-dashed">
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Brain className="h-8 w-8 text-muted-foreground/50" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Not Enough Words</h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                You need to save at least 10 words to your vocabulary before you can take a quiz.
                {wordCount > 0 && (
                  <span className="block mt-2 text-primary">
                    You currently have {wordCount} word{wordCount !== 1 ? 's' : ''} saved.
                  </span>
                )}
              </p>
              <Button asChild size="lg">
                <a href="/translate">Start Translating</a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-primary/10 rounded-lg">
            <Brain className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Quiz Mode</h1>
            <p className="text-muted-foreground">Test your knowledge</p>
          </div>
        </div>
        <Button variant="outline" asChild>
          <Link href="/quiz/history">
            <History className="h-4 w-4 mr-2" />
            History
          </Link>
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="border-2 hover:border-primary/20 transition-colors">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Play className="h-5 w-5 text-primary" />
              Start New Session
            </CardTitle>
            <CardDescription>Customize your quiz settings</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={startQuiz} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="questionCount" className="text-sm font-medium">
                    Number of Questions
                  </label>
                  <select
                    id="questionCount"
                    name="questionCount"
                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                    defaultValue={10}
                  >
                    <option value={5}>5 questions (Quick)</option>
                    <option value={10}>10 questions (Standard)</option>
                    <option value={15}>15 questions (Extended)</option>
                    <option value={20}>20 questions (Challenge)</option>
                  </select>
                </div>
                
                <div className="p-4 bg-muted/50 rounded-lg text-sm text-muted-foreground">
                  <p className="flex items-center gap-2">
                    <Brain className="h-4 w-4" />
                    Based on your {wordCount} saved words
                  </p>
                </div>
              </div>

              <Button type="submit" className="w-full" size="lg">
                Start Quiz
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" />
                Quiz Features
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
                  <span className="font-bold text-blue-600 dark:text-blue-400">1</span>
                </div>
                <div>
                  <h4 className="font-medium">Smart Selection</h4>
                  <p className="text-sm text-muted-foreground">Words are selected based on your learning history</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center shrink-0">
                  <span className="font-bold text-purple-600 dark:text-purple-400">2</span>
                </div>
                <div>
                  <h4 className="font-medium">Multiple Types</h4>
                  <p className="text-sm text-muted-foreground">Practice translations, plurals, and meanings</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center shrink-0">
                  <span className="font-bold text-green-600 dark:text-green-400">3</span>
                </div>
                <div>
                  <h4 className="font-medium">Instant Feedback</h4>
                  <p className="text-sm text-muted-foreground">See correct answers and examples immediately</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

