'use client'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import SpeakButton from '@/features/words/components/speak-button'
import WordDetailsModal from '@/features/words/components/word-details-modal'
import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'

interface VocabularyItem {
  id: string
  userId: string
  wordId: string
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
  createdAt: Date | string
}

interface VocabularyListProps {
  vocabulary: VocabularyItem[]
}

export default function VocabularyList({ vocabulary }: VocabularyListProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedWord, setSelectedWord] = useState<VocabularyItem | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [wordTypeFilter, setWordTypeFilter] = useState<string>('all')

  const filteredVocabulary = useMemo(() => {
    let filtered = vocabulary

    // Filter by word type
    if (wordTypeFilter !== 'all') {
      filtered = filtered.filter((item) => {
        const wordType = item.word.wordType.toLowerCase()
        return wordType === wordTypeFilter.toLowerCase()
      })
    }

    // Filter by search term
    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase()
      filtered = filtered.filter((item) => {
        const germanWord = item.word.germanWord.toLowerCase()
        const translation = item.word.translation.toLowerCase()
        const wordType = item.word.wordType.toLowerCase()
        return germanWord.includes(search) || translation.includes(search) || wordType.includes(search)
      })
    }

    return filtered
  }, [vocabulary, searchTerm, wordTypeFilter])

  const getArticleColor = (artikel?: string | null) => {
    switch (artikel?.toLowerCase()) {
      case 'der':
        return 'text-blue-600 border-blue-200'
      case 'die':
        return 'text-pink-600 border-pink-200'
      case 'das':
        return 'text-green-600 border-green-200'
      default:
        return 'text-gray-600 border-gray-200'
    }
  }

  return (
    <div className="space-y-4">
      <Tabs value={wordTypeFilter} onValueChange={setWordTypeFilter} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="noun">Nouns</TabsTrigger>
          <TabsTrigger value="verb">Verbs</TabsTrigger>
          <TabsTrigger value="adjective">Adjectives</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search vocabulary..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9"
        />
      </div>

      {filteredVocabulary.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-muted-foreground">
            {searchTerm
              ? 'No words found matching your search.'
              : wordTypeFilter !== 'all'
              ? `No ${wordTypeFilter}s in your vocabulary.`
              : 'No words in your vocabulary.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredVocabulary.map((item) => (
            <Card
              key={item.id}
              className="hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => {
                setSelectedWord(item)
                setIsModalOpen(true)
              }}
            >
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        {item.word.artikel && (
                          <Badge variant="outline" className={getArticleColor(item.word.artikel)}>
                            {item.word.artikel}
                          </Badge>
                        )}
                        <h3 className="text-lg font-bold">{item.word.germanWord}</h3>
                      </div>
                      <p className="text-muted-foreground mt-1">{item.word.translation}</p>
                    </div>
                    <div onClick={(e) => e.stopPropagation()}>
                      <SpeakButton text={item.word.germanWord} />
                    </div>
                  </div>

                  <div className="flex gap-2 flex-wrap">
                    <Badge variant="secondary">{item.word.wordType}</Badge>
                    {item.word.plural && (
                      <Badge variant="outline" className="text-xs">
                        Plural: {item.word.plural}
                      </Badge>
                    )}
                  </div>

                  {item.word.conjugations && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Conjugations: </span>
                      <span className="font-mono text-xs bg-muted px-2 py-1 rounded">{item.word.conjugations}</span>
                    </div>
                  )}

                  {item.word.examples && (
                    <div className="text-sm border-t pt-2">
                      <p className="text-muted-foreground italic">&ldquo;{item.word.examples}&rdquo;</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {selectedWord && <WordDetailsModal word={selectedWord.word} open={isModalOpen} onOpenChange={setIsModalOpen} />}
    </div>
  )
}
