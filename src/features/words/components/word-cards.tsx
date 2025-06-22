'use client'
import SpeakButton from './speak-button'

interface Word {
  id?: string | number
  createdAt?: string
  word: string
  plural: string
  article: string
  gender: string
  translation: string
  sentenceExample: string
}

// Helper function to determine color based on gender
const getGenderColor = (gender: string) => {
  switch (gender.toLowerCase()) {
    case 'masculine':
      return 'bg-blue-100 text-blue-800'
    case 'feminine':
      return 'bg-pink-100 text-pink-800'
    case 'neuter':
      return 'bg-green-100 text-green-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

// Helper function to get article color
const getArticleColor = (article: string) => {
  switch (article.toLowerCase()) {
    case 'der':
      return 'text-blue-600'
    case 'die':
      return 'text-pink-600'
    case 'das':
      return 'text-green-600'
    default:
      return 'text-gray-600'
  }
}

function WordCard({ word }: { word: Word }) {
  if (!word) return null

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <div className="p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xl font-bold">
            <span className={`${getArticleColor(word.article)} mr-1`}>{word.article}</span>
            {word.word}
          </h3>
          <SpeakButton text={word.word} />
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Plural:</span>
            <span className="font-medium">{word.plural}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-500">Gender:</span>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getGenderColor(word.gender)}`}>
              {word.gender}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-500">Translation:</span>
            <span className="font-medium">{word.translation}</span>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100 p-4 bg-gray-50">
        <p className="text-sm italic text-gray-600">&ldquo;{word.sentenceExample}&rdquo;</p>
      </div>
    </div>
  )
}

export default WordCard
