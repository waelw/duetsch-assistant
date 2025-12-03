import WordTranslator from '@/features/words/components/word-translator'

function Translate() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Word Translator</h1>
        <p className="text-muted-foreground">Translate German words and automatically add them to your vocabulary</p>
      </div>

      <WordTranslator />
    </div>
  )
}

export default Translate
