'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { QuizSession } from '@/drizzle/schema'
import { CheckCircle2, XCircle, Trophy, RotateCcw, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

interface QuizResultsProps {
  session: QuizSession & {
    questions: Array<{
      id: string
      questionText: string
      correctAnswer: string
      userAnswer: string | null
      isCorrect: boolean | null
      questionType: string
      questionOrder: number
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

export default function QuizResults({ session }: QuizResultsProps) {
  const score = session.score || 0
  const correctAnswers = session.correctAnswers || 0
  const totalQuestions = session.totalQuestions
  const questions = session.questions.sort((a, b) => a.questionOrder - b.questionOrder)

  const getQuestionTypeLabel = (type: string) => {
    switch (type) {
      case 'translation':
        return 'Translation'
      case 'plural':
        return 'Plural Form'
      case 'conjugation':
        return 'Verb Meaning'
      default:
        return type
    }
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header with Score */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="h-8 w-8" />
            <h1 className="text-3xl font-bold">Quiz Results</h1>
          </div>
          <Button variant="outline" asChild>
            <Link href="/quiz">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Quiz
            </Link>
          </Button>
        </div>

        <Card className="border-2">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Your Score</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold">{score}%</span>
                  <Badge
                    variant={score >= 70 ? 'default' : score >= 50 ? 'secondary' : 'destructive'}
                    className="text-sm"
                  >
                    {score >= 70 ? 'Excellent' : score >= 50 ? 'Good' : 'Needs Practice'}
                  </Badge>
                </div>
              </div>
              <div className="text-right space-y-1">
                <p className="text-sm text-muted-foreground">Correct Answers</p>
                <p className="text-2xl font-semibold">
                  {correctAnswers} / {totalQuestions}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Questions Review */}
      <Card>
        <CardHeader>
          <CardTitle>Question Review</CardTitle>
          <CardDescription>Review your answers and learn from mistakes</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 max-h-[600px] overflow-y-auto">
          {questions.map((question, index) => {
            const isCorrect = question.isCorrect === true
            const questionTypeLabel = getQuestionTypeLabel(question.questionType)

            return (
              <div key={question.id} className="space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-muted-foreground">Question {index + 1}</span>
                      <Badge variant="outline" className="text-xs">
                        {questionTypeLabel}
                      </Badge>
                    </div>
                    <p className="font-medium">{question.questionText}</p>
                  </div>
                  {isCorrect ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-1" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500 shrink-0 mt-1" />
                  )}
                </div>

                <div className="space-y-2 pl-4 border-l-2 border-muted">
                  <div className="flex items-start gap-2">
                    <span className="text-sm font-medium min-w-[100px]">Your Answer:</span>
                    <span
                      className={`text-sm ${isCorrect ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}
                    >
                      {question.userAnswer || 'No answer provided'}
                    </span>
                  </div>
                  {!isCorrect && (
                    <div className="flex items-start gap-2">
                      <span className="text-sm font-medium min-w-[100px]">Correct Answer:</span>
                      <span className="text-sm text-green-600 dark:text-green-400 font-medium">
                        {question.correctAnswer}
                      </span>
                    </div>
                  )}
                  {question.word && (
                    <div className="mt-2 pt-2 border-t border-muted">
                      <p className="text-xs text-muted-foreground">
                        Word: <span className="font-medium">{question.word.germanWord}</span>
                        {question.word.artikel && (
                          <span className="ml-1">
                            ({question.word.artikel} {question.word.germanWord})
                          </span>
                        )}
                        {question.word.plural && (
                          <span className="ml-2 text-muted-foreground">• Plural: {question.word.plural}</span>
                        )}
                      </p>
                    </div>
                  )}
                </div>

                {index < questions.length - 1 && <Separator className="my-4" />}
              </div>
            )
          })}
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-2 justify-center">
        <Button asChild>
          <Link href="/quiz">
            <RotateCcw className="h-4 w-4 mr-2" />
            Take Another Quiz
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/quiz/history">View Quiz History</Link>
        </Button>
      </div>
    </div>
  )
}

