import { seedVocabulary } from '@/features/vocabulary/actions'
import { NextResponse } from 'next/server'

export async function POST() {
  try {
    const result = await seedVocabulary()
    
    if (result.success) {
      return NextResponse.json({
        success: true,
        message: result.message,
        added: result.added
      })
    } else {
      return NextResponse.json(
        {
          success: false,
          error: result.error || 'Failed to seed vocabulary'
        },
        { status: 400 }
      )
    }
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      },
      { status: 500 }
    )
  }
}

