'use server'

import { saveVocabularyToUser, isWordSaved } from '@/dat/vocabulary'
import { auth } from '@clerk/nextjs/server'
import { unauthorized } from 'next/navigation'

export async function saveWord({ word }: { word: string }) {
  const { userId } = await auth()
  if (!userId) {
    unauthorized()
  }
  await saveVocabularyToUser({ userId, word })
}

export async function checkWordSaved({ germanWord }: { germanWord: string }) {
  const { userId } = await auth()
  if (!userId) {
    unauthorized()
  }
  return await isWordSaved({ userId, germanWord })
}
