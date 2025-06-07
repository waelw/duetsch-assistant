import { getChatById } from '@/dat/chat'
import { format } from 'date-fns'

/**
 * Format the plural form to highlight the endings or umlaut changes
 * Examples:
 * - Hund → Hunde displays as Hund<span class="text-blue-600">-e</span>
 * - Bart → Bärte displays with the umlaut highlighted
 */
function formatPlural(singular: string, plural: string): React.ReactNode {
  // Case 1: If plural simply adds an ending (like Hund → Hunde)
  if (plural.startsWith(singular)) {
    const ending = plural.slice(singular.length)
    return (
      <div className="text-lg">
        {singular}
        <span className="text-blue-600 font-bold text-xl bg-blue-50 px-1 rounded">-{ending}</span>
      </div>
    )
  }

  // Case 2: For umlaut changes and more complex transformations
  // Find the common prefix before changes occur

  return (
    <div className="text-lg">
      <span className="text-gray-600">{singular}</span>
      <span className="text-blue-600 mx-1 font-bold text-xl">→</span>
      <span className="text-blue-600 font-bold text-xl bg-blue-50 px-1 rounded">{plural}</span>
    </div>
  )
}

export default async function ChatPage({ params }: { params: { id: string } }) {
  const chat = await getChatById(Number(params.id))

  if (!chat) {
    return <div className="flex justify-center items-center h-[50vh]">Chat not found</div>
  }

  // Get all the word IDs from the relationship
  const wordIds = chat.words?.map((relation) => relation.wordId) || []

  // If there are no words, we can return early
  if (wordIds.length === 0) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">{chat.title}</h1>
        <div className="text-center text-gray-500">No words found in this collection</div>
      </div>
    )
  }

  return (
    <div className="full-bleed space-y-2">
      <h1 className="text-2xl border-b p-4 font-bold">{chat.title}</h1>

      <div className="space-y-4">
        {chat.words?.map(({ word }) => {
          // Ensure we have a valid date object
          const createdAt = new Date(word.createdAt)

          return (
            <div key={word.id} className="px-4 bg-white mb-4 border-b pb-4">
              <div>
                {/* Main content row with all word information */}
                <div className="flex items-center flex-wrap gap-x-3 gap-y-2">
                  {/* Word with article and translation */}
                  <div className="flex items-center">
                    <span className="text-blue-600 font-bold mr-1">{word.article}</span>
                    <span className="text-xl font-medium mr-1">{word.word}</span>
                    <span className="text-gray-500 text-base">({word.translation})</span>
                  </div>

                  {/* Divider */}
                  <span className="text-gray-400">|</span>

                  {/* Plural form */}
                  <div className="flex items-center">
                    <span className="font-medium text-gray-700 mr-1">Plural:</span>
                    {formatPlural(word.word, word.plural)}
                  </div>

                  {/* Divider */}
                  <span className="text-gray-400">|</span>

                  {/* Gender */}
                  <div className="flex items-center">
                    <span className="font-medium text-gray-700 mr-1">Gender:</span>
                    <span>{word.gender}</span>
                  </div>

                  {/* Date - pushed to the right */}
                  <span className="text-gray-500 text-sm ml-auto">{format(createdAt, 'PPP')}</span>
                </div>

                {/* Example sentence on its own line with top border */}
                <div className="text-gray-700 italic">&ldquo;{word.sentenceExample}&rdquo;</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
