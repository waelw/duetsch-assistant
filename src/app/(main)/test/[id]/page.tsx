import { getTest } from '@/dat/test'
import React from 'react'
import TestInterface from '@/features/test/components/test-interface'

async function Test({ params }: { params: { id: string } }) {
  const test = await getTest(Number(params.id))

  if (!test) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh]">
        <h1 className="text-2xl font-bold mb-2">Test Not Found</h1>
        <p className="text-gray-600">The requested test could not be found.</p>
      </div>
    )
  }

  return (
    <div className="py-8">
      <h1 className="text-2xl font-bold mb-8 text-center">{test.title || 'German Vocabulary Test'}</h1>
      <TestInterface test={test} />
    </div>
  )
}

export default Test
