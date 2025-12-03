import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getUserVocabulary } from '@/dat/vocabulary'
import { currentUser } from '@clerk/nextjs/server'
import { BookOpen } from 'lucide-react'
import { unauthorized } from 'next/navigation'
import VocabularyList from './vocabulary-list'

export default async function VocabularyPage() {
  const user = await currentUser()
  if (!user) {
    unauthorized()
  }

  const vocabulary = await getUserVocabulary({ id: user.id })
  const wordCount = vocabulary.length

  // Serialize Date objects to strings for client component
  const serializedVocabulary = vocabulary.map((item) => ({
    ...item,
    createdAt: item.createdAt instanceof Date ? item.createdAt.toISOString() : item.createdAt,
    lastReviewed: item.lastReviewed instanceof Date ? item.lastReviewed.toISOString() : item.lastReviewed,
    word: {
      ...item.word,
      lastReviewed:
        item.word.lastReviewed instanceof Date ? item.word.lastReviewed.toISOString() : item.word.lastReviewed,
      createdAt: item.word.createdAt instanceof Date ? item.word.createdAt.toISOString() : item.word.createdAt
    }
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <BookOpen className="h-8 w-8" />
        <h1 className="text-3xl font-bold">My Vocabulary</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Saved Words</CardTitle>
          <CardDescription>
            You have {wordCount} word{wordCount !== 1 ? 's' : ''} in your vocabulary
          </CardDescription>
        </CardHeader>
        <CardContent>
          {wordCount === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">
                You haven&apos;t saved any words yet. Start by translating some German words!
              </p>
              <a href="/translate" className="text-primary hover:underline">
                Go to Translate →
              </a>
            </div>
          ) : (
            <VocabularyList vocabulary={serializedVocabulary} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
