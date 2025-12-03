'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { submitAnswer, completeQuiz } from '@/features/quiz/actions'
import { QuizSession } from '@/drizzle/schema'
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface QuizInterfaceProps {
  session: QuizSession & {
    questions: Array<{
      id: string
      questionText: string
      correctAnswer: string
      userAnswer: string | null
      isCorrect: boolean | null
      questionType: string
      word: {
        germanWord: string
        translation: string
        wordType: string
        artikel: string | null
        plural: string | null
      }
    }>
  }
}

export default function QuizInterface({ session }: QuizInterfaceProps) {
  const router = useRouter()
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [userAnswer, setUserAnswer] = useState('')
  const [showResult, setShowResult] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [answerResults, setAnswerResults] = useState<Record<string, { isCorrect: boolean; userAnswer: string }>>({})

  const questions = session.questions
  const currentQuestion = questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100
  const isLastQuestion = currentQuestionIndex === questions.length - 1

  const handleSubmitAnswer = async () => {
    if (!userAnswer.trim()) return

    startTransition(async () => {
      const result = await submitAnswer({
        questionId: currentQuestion.id,
        userAnswer: userAnswer.trim()
      })

      if (result.success && 'isCorrect' in result) {
        setAnswerResults((prev) => ({
          ...prev,
          [currentQuestion.id]: {
            isCorrect: result.isCorrect ?? false,
            userAnswer: userAnswer.trim()
          }
        }))
        setShowResult(true)
      }
    })
  }

  const handleNext = async () => {
    if (isLastQuestion) {
      // Complete quiz
      startTransition(async () => {
        await completeQuiz({ sessionId: session.id })
        router.push(`/quiz/${session.id}/results`)
      })
    } else {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
      setUserAnswer('')
      setShowResult(false)
    }
  }

  if (!currentQuestion) {
    return null
  }

  const answerResult = answerResults[currentQuestion.id]
  const isCorrect = answerResult?.isCorrect ?? currentQuestion.isCorrect
  const displayedUserAnswer = answerResult?.userAnswer ?? currentQuestion.userAnswer ?? userAnswer
  const hasAnswered = answerResult !== undefined || currentQuestion.userAnswer !== null

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Quiz</h1>
          <span className="text-sm text-muted-foreground">
            Question {currentQuestionIndex + 1} of {questions.length}
          </span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{currentQuestion.questionText}</CardTitle>
          <CardDescription>
            {currentQuestion.questionType === 'translation' && 'Enter the German word'}
            {currentQuestion.questionType === 'plural' && 'Enter the plural form'}
            {currentQuestion.questionType === 'conjugation' && 'Enter the German word'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {showResult || hasAnswered ? (
            <div className="space-y-4">
              <div
                className={`p-4 rounded-lg border-2 ${
                  isCorrect === true
                    ? 'border-green-500 bg-green-50 dark:bg-green-950'
                    : 'border-red-500 bg-red-50 dark:bg-red-950'
                }`}
              >
                <div className="flex items-start gap-3">
                  {isCorrect === true ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500 mt-0.5" />
                  )}
                  <div className="flex-1 space-y-2">
                    <p className="font-medium">{isCorrect === true ? 'Correct!' : 'Incorrect'}</p>
                    <p className="text-sm">
                      Your answer: <span className="font-medium">{displayedUserAnswer}</span>
                    </p>
                    {isCorrect !== true && (
                      <p className="text-sm">
                        Correct answer: <span className="font-medium">{currentQuestion.correctAnswer}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <Button onClick={handleNext} className="w-full" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {isLastQuestion ? 'Completing...' : 'Loading...'}
                  </>
                ) : isLastQuestion ? (
                  'Finish Quiz'
                ) : (
                  'Next Question'
                )}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="answer">Your Answer</Label>
                <Input
                  id="answer"
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && userAnswer.trim()) {
                      handleSubmitAnswer()
                    }
                  }}
                  placeholder="Type your answer..."
                  disabled={isPending}
                  autoFocus
                />
              </div>
              <Button onClick={handleSubmitAnswer} className="w-full" disabled={!userAnswer.trim() || isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Checking...
                  </>
                ) : (
                  'Submit Answer'
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
