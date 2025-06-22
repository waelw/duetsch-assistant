'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { useState, useTransition } from 'react'
import { updateTestScore } from '../actions'
import { Check, X } from 'lucide-react'

interface TestWord {
  word: {
    id: number
    word: string
    plural: string
    article: string
    gender: string
    translation: string
    sentenceExample: string
  }
}

interface TestProps {
  id: number
  title: string
  done: boolean
  score: number
  words: TestWord[]
}

export default function TestInterface({ test }: { test: TestProps }) {
  const [currentWordIndex, setCurrentWordIndex] = useState(0)
  const [wordInput, setWordInput] = useState('')
  const [pluralInput, setPluralInput] = useState('')
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null)
  const [showAnswer, setShowAnswer] = useState(false)
  const [score, setScore] = useState(test.score)
  const [isPending, startTransition] = useTransition()
  
  const currentWord = test.words[currentWordIndex]?.word
  const progress = ((currentWordIndex) / test.words.length) * 100
  const isCompleted = currentWordIndex >= test.words.length
  
  // Reset state when moving to a new word
  const resetInputs = () => {
    setWordInput('')
    setPluralInput('')
    setIsCorrect(null)
    setShowAnswer(false)
  }
  
  // Check the user's answer
  const checkAnswer = () => {
    if (!currentWord) return
    
    const isWordCorrect = wordInput.trim().toLowerCase() === currentWord.word.toLowerCase()
    const isPluralCorrect = pluralInput.trim().toLowerCase() === currentWord.plural.toLowerCase()
    const answerCorrect = isWordCorrect && isPluralCorrect
    
    setIsCorrect(answerCorrect)
    
    if (answerCorrect) {
      setScore(prev => prev + 1)
      startTransition(() => {
        updateTestScore(test.id, score + 1)
      })
    }
    
    setShowAnswer(true)
  }
  
  // Move to the next word
  const nextWord = () => {
    if (currentWordIndex < test.words.length - 1) {
      setCurrentWordIndex(prev => prev + 1)
      resetInputs()
    } else {
      // Mark the test as complete
      startTransition(() => {
        updateTestScore(test.id, score, true)
      })
    }
  }
  
  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!showAnswer) {
      checkAnswer()
    } else {
      nextWord()
    }
  }

  if (isCompleted) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-12 px-4">
        <h1 className="text-3xl font-bold mb-4">Test Completed!</h1>
        <p className="text-xl mb-8">
          Your score: <span className="font-bold">{score}</span> out of {test.words.length}
        </p>
        <Progress value={(score / test.words.length) * 100} className="w-full max-w-md mb-6" />
        
        {score === test.words.length ? (
          <div className="space-y-4">
            <div className="flex items-center justify-center text-4xl text-green-500">
              <Check className="w-12 h-12 mr-2" />
              <span>Perfect Score!</span>
            </div>
            <p>Excellent work! You&apos;ve mastered all these words.</p>
          </div>
        ) : score > test.words.length / 2 ? (
          <div className="space-y-4">
            <div className="flex items-center justify-center text-4xl text-amber-500">
              <span>Good Job!</span>
            </div>
            <p>You&apos;re making great progress with your German vocabulary.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <p>Keep practicing! You&apos;ll get better with every attempt.</p>
          </div>
        )}
        
        <Button 
          className="mt-8" 
          size="lg"
          onClick={() => window.location.href = '/words'}
        >
          Return to Words
        </Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-lg py-8 px-4">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-sm font-semibold text-gray-500">Progress</h2>
            <span className="text-sm text-gray-500">
              {currentWordIndex + 1} of {test.words.length}
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
        
        {currentWord && (
          <>
            <div className="mb-8">
              <h3 className="text-lg text-gray-500 mb-2">Translation</h3>
              <p className="text-3xl font-bold text-center py-6 bg-slate-50 rounded-lg">
                {currentWord.translation}
              </p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  German Word
                </label>
                <div className="relative">
                  <Input
                    type="text"
                    value={wordInput}
                    onChange={(e) => setWordInput(e.target.value)}
                    placeholder="Enter the German word"
                    disabled={showAnswer}
                    className={`${
                      showAnswer
                        ? isCorrect
                          ? 'border-green-500 bg-green-50'
                          : 'border-red-500 bg-red-50'
                        : ''
                    }`}
                  />
                  {showAnswer && !isCorrect && (
                    <div className="text-sm text-red-600 mt-1">
                      Correct: {currentWord.article} {currentWord.word}
                    </div>
                  )}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Plural Form
                </label>
                <div className="relative">
                  <Input
                    type="text"
                    value={pluralInput}
                    onChange={(e) => setPluralInput(e.target.value)}
                    placeholder="Enter the plural form"
                    disabled={showAnswer}
                    className={`${
                      showAnswer
                        ? isCorrect
                          ? 'border-green-500 bg-green-50'
                          : 'border-red-500 bg-red-50'
                        : ''
                    }`}
                  />
                  {showAnswer && !isCorrect && (
                    <div className="text-sm text-red-600 mt-1">
                      Correct: {currentWord.plural}
                    </div>
                  )}
                </div>
              </div>
              
              {showAnswer && (
                <div className={`p-4 rounded-md ${isCorrect ? 'bg-green-100' : 'bg-red-100'}`}>
                  <div className="flex items-center">
                    {isCorrect ? (
                      <Check className="h-5 w-5 text-green-700 mr-2" />
                    ) : (
                      <X className="h-5 w-5 text-red-700 mr-2" />
                    )}
                    <span className={`font-medium ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                      {isCorrect ? 'Correct!' : 'Incorrect'}
                    </span>
                  </div>
                </div>
              )}
              
              <Button 
                type="submit" 
                className="w-full" 
                disabled={isPending || (!showAnswer && (wordInput.trim() === '' || pluralInput.trim() === ''))}
              >
                {isPending ? 
                  "Processing..."
                : showAnswer ? 
                  "Next Word"
                : 
                  "Check Answer"
                }
              </Button>
              
              <div className="text-center">
                <p className="text-sm text-gray-500">
                  Current Score: {score} / {currentWordIndex + (showAnswer ? 1 : 0)}
                </p>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
