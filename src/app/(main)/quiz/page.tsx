import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getUserVocabulary } from '@/dat/vocabulary'
import { createQuiz } from '@/features/quiz/actions'
import { currentUser } from '@clerk/nextjs/server'
import { Brain, Play } from 'lucide-react'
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
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Brain className="h-8 w-8" />
          <h1 className="text-3xl font-bold">Quiz</h1>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">
                You need to save at least 10 words to your vocabulary before you can take a quiz.
                {wordCount > 0 && (
                  <span className="block mt-2">
                    You currently have {wordCount} word{wordCount !== 1 ? 's' : ''} saved.
                  </span>
                )}
              </p>
              <Button asChild>
                <a href="/translate">Go to Translate</a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Brain className="h-8 w-8" />
        <h1 className="text-3xl font-bold">Quiz</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Start a New Quiz</CardTitle>
          <CardDescription>Test your knowledge of your saved German words</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={startQuiz} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="questionCount" className="text-sm font-medium">
                Number of Questions
              </label>
              <select
                id="questionCount"
                name="questionCount"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                defaultValue={10}
              >
                <option value={5}>5 questions</option>
                <option value={10}>10 questions</option>
                <option value={15}>15 questions</option>
                <option value={20}>20 questions</option>
              </select>
              <p className="text-xs text-muted-foreground">
                You have {wordCount} word{wordCount !== 1 ? 's' : ''} in your vocabulary
              </p>
            </div>

            <div className="flex gap-2">
              <Button type="submit" className="flex items-center gap-2">
                <Play className="h-4 w-4" />
                Start Quiz
              </Button>
              <Button type="button" variant="outline" asChild>
                <a href="/quiz/history">View Quiz History</a>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>How It Works</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>• You&apos;ll be asked to translate English words to German</p>
          <p>• For nouns, you&apos;ll also be asked for the plural form</p>
          <p>• For verbs, you&apos;ll be asked about their meaning</p>
          <p>• Review your results after completing the quiz</p>
        </CardContent>
      </Card>
    </div>
  )
}

