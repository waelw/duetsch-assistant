// Types for word analysis and results

export type WordAnalysisSuccess = {
  success: true
  word: string
  plural: string
  article: string
  gender: string
  arabicTranslation: string
  sentenceExample: string
}

export type WordAnalysisError =
  | { success: false; error: 'NOT_NOUN' }
  | { success: false; error: 'INVALID_WORD'; suggestion?: string }

export type WordAnalysisResult = WordAnalysisSuccess | WordAnalysisError
