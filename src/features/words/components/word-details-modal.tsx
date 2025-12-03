'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import SpeakButton from './speak-button'
import { getExampleSentences } from '@/features/words/actions'
import { Loader2, Sparkles } from 'lucide-react'

interface WordDetailsModalProps {
  word: {
    id: string
    germanWord: string
    translation: string
    wordType: string
    artikel?: string | null
    plural?: string | null
    conjugations?: string | null
    examples?: string | null
  }
  open: boolean
  onOpenChange: (open: boolean) => void
}

const getArticleColor = (artikel?: string | null) => {
  switch (artikel?.toLowerCase()) {
    case 'der':
      return 'text-blue-600 border-blue-200 bg-blue-50 dark:bg-blue-950'
    case 'die':
      return 'text-pink-600 border-pink-200 bg-pink-50 dark:bg-pink-950'
    case 'das':
      return 'text-green-600 border-green-200 bg-green-50 dark:bg-green-950'
    default:
      return 'text-gray-600 border-gray-200'
  }
}

interface ExampleSentence {
  level: 'A1' | 'A2' | 'B1'
  german: string
  english: string
}

export default function WordDetailsModal({ word, open, onOpenChange }: WordDetailsModalProps) {
  const [exampleSentences, setExampleSentences] = useState<ExampleSentence[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [hasGenerated, setHasGenerated] = useState(false)

  const handleGenerateSentences = async () => {
    setIsGenerating(true)
    try {
      const result = await getExampleSentences({
        germanWord: word.germanWord,
        translation: word.translation,
        wordType: word.wordType
      })
      if (result.success && result.sentences) {
        setExampleSentences(result.sentences)
        setHasGenerated(true)
      }
    } catch (error) {
      console.error('Failed to generate sentences:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'A1':
        return 'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400'
      case 'A2':
        return 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400'
      case 'B1':
        return 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-400'
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3">
            {word.artikel && (
              <Badge variant="outline" className={`${getArticleColor(word.artikel)} text-sm`}>
                {word.artikel}
              </Badge>
            )}
            <DialogTitle className="text-2xl">{word.germanWord}</DialogTitle>
            <SpeakButton text={word.germanWord} />
          </div>
          <DialogDescription className="text-lg text-foreground pt-2">
            {word.translation}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          <div className="flex gap-2 flex-wrap">
            <Badge variant="secondary" className="text-sm">
              {word.wordType}
            </Badge>
            {word.plural && (
              <Badge variant="outline" className="text-sm">
                Plural: {word.plural}
              </Badge>
            )}
          </div>

          {word.plural && (
            <div>
              <h4 className="text-sm font-semibold mb-2">Plural Form</h4>
              <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md">
                {word.plural}
              </p>
            </div>
          )}

          {word.conjugations && (
            <div>
              <h4 className="text-sm font-semibold mb-2">Conjugations</h4>
              <div className="bg-muted/50 p-3 rounded-md">
                <pre className="text-sm whitespace-pre-wrap font-mono">{word.conjugations}</pre>
              </div>
            </div>
          )}

          {word.examples && (
            <>
              <Separator />
              <div>
                <h4 className="text-sm font-semibold mb-2">Examples</h4>
                <p className="text-sm text-muted-foreground italic bg-muted/50 p-3 rounded-md">
                  &ldquo;{word.examples}&rdquo;
                </p>
              </div>
            </>
          )}

          <Separator />

          {/* Example Sentences Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold">Example Sentences</h4>
              {!hasGenerated && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleGenerateSentences}
                  disabled={isGenerating}
                  className="gap-2"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3 w-3" />
                      Generate Examples
                    </>
                  )}
                </Button>
              )}
            </div>

            {isGenerating && (
              <div className="text-center py-8 text-muted-foreground">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                <p className="text-sm">Creating example sentences...</p>
              </div>
            )}

            {exampleSentences.length > 0 && (
              <div className="space-y-3">
                {exampleSentences.map((sentence, index) => (
                  <div
                    key={index}
                    className="bg-muted/30 rounded-lg p-4 border border-border hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <Badge
                        variant="outline"
                        className={`text-xs font-medium ${getLevelColor(sentence.level)}`}
                      >
                        {sentence.level}
                      </Badge>
                      <SpeakButton text={sentence.german} />
                    </div>
                    <p className="text-sm font-medium mb-1 text-foreground">{sentence.german}</p>
                    <p className="text-xs text-muted-foreground italic">{sentence.english}</p>
                  </div>
                ))}
              </div>
            )}

            {hasGenerated && exampleSentences.length === 0 && (
              <div className="text-center py-4 text-sm text-muted-foreground">
                No sentences generated. Please try again.
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

