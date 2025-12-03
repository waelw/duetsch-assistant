'use client'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import SaveVocabulary from '@/features/vocabulary/components/save-vocabulary'
import { BookOpen, Loader2, Search } from 'lucide-react'
import { useState, useTransition } from 'react'
import SpeakButton from './speak-button'
import { translateWord } from '../actions'

export interface TranslationResult {
  germanWord: string
  translation: string
  wordType: string
  artikel?: string
  plural?: string
  conjugations?: string[]
  examples?: string[]
}

interface WordTranslatorProps {
  onWordSaved?: (word: TranslationResult) => void
}

export default function WordTranslator({}: WordTranslatorProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [result, setResult] = useState<TranslationResult | null>(null)
  const [isPending, startTransition] = useTransition()

  const handleTranslate = async () => {
    if (!searchTerm.trim()) return
    startTransition(async () => {
      const res = await translateWord(searchTerm)
      setResult(res as TranslationResult)
    })
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleTranslate()
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Word Translator
          </CardTitle>
          <CardDescription>Enter any German word to see its translation, grammar, and usage</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="Enter German word... (e.g., Haus, laufen, schön)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={handleKeyPress}
              data-testid="input-search-word"
              className="flex-1"
            />
            <Button onClick={handleTranslate} disabled={!searchTerm.trim() || isPending} data-testid="button-translate">
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            </Button>
          </div>
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div>
              <CardTitle className="text-2xl flex items-center gap-2">
                {result.artikel && (
                  <Badge variant="outline" className="text-xs">
                    {result.artikel}
                  </Badge>
                )}
                {result.germanWord}
                <SpeakButton text={result.germanWord} />
              </CardTitle>
              <CardDescription className="text-lg text-foreground">{result.translation}</CardDescription>
            </div>
            <SaveVocabulary word={result.germanWord} />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Badge variant="secondary">{result.wordType}</Badge>
              {result.artikel && <Badge variant="outline">Article: {result.artikel}</Badge>}
            </div>

            {result.plural && (
              <div>
                <h4 className="text-sm font-medium mb-1">Plural Form</h4>
                <p className="text-sm text-muted-foreground">{result.plural}</p>
              </div>
            )}

            {!!result.conjugations?.length && (
              <div>
                <h4 className="text-sm font-medium mb-2">Conjugations</h4>
                <div className="bg-muted/50 p-3 rounded-md">
                  <pre className="text-sm whitespace-pre-wrap">{result.conjugations}</pre>
                </div>
              </div>
            )}

            {result.examples && (
              <div>
                <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  Example Sentences
                </h4>
                <div className="space-y-2">
                  {result.examples.map((example, index) => (
                    <div key={index} className="bg-muted/30 p-2 rounded text-sm">
                      {example}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
