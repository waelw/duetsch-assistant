import { getAllUserWord } from '@/dat/words'
import GenerateTest from '@/features/test/components/generate-test'
import WordCard from '@/features/words/components/word-cards'
import { auth } from '@clerk/nextjs/server'

// Define the Word interface based on the data structure

async function Words() {
  const session = await auth()
  const words = await getAllUserWord(session.userId!)

  // Filter out nulls and duplicates
  const uniqueWords = words
    .filter((word): word is NonNullable<typeof word> => word !== null)
    .filter((word, index, self) => index === self.findIndex((w) => w.id === word.id))

  return (
    <div className="container mx-auto">
      <div className="flex justify-between items-center border-b mb-2 p-4">
        <h1 className="text-2xl font-bold text-gray-800">My German Words</h1>
        <div className="flex space-x-2">
          <GenerateTest />
        </div>
      </div>

      {uniqueWords.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No words saved yet. Start chatting to add some words!</p>
        </div>
      ) : (
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {uniqueWords.map((word, index) => (
            <WordCard key={word.id || `word-${index}`} word={word} />
          ))}
        </div>
      )}
    </div>
  )
}

export default Words
