'use server'

import { generateTest, updateTest } from '@/dat/test'
import { auth } from '@clerk/nextjs/server'
import { unauthorized } from 'next/navigation'

export async function generateTestsAction() {
  const session = await auth()

  if (!session.userId) {
    throw unauthorized()
  }

  const test = await generateTest(session.userId)

  return test
}

export async function updateTestScore(testId: number, score: number, done: boolean = false) {
  const session = await auth()

  if (!session.userId) {
    throw unauthorized()
  }
  
  return await updateTest(testId, { score, done })
}
