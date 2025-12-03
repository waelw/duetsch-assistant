'use client'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import SpeakButton from './speak-button'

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

export default function WordDetailsModal({ word, open, onOpenChange }: WordDetailsModalProps) {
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
        </div>
      </DialogContent>
    </Dialog>
  )
}

