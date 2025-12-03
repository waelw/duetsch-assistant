'use client'
import { Button } from '@/components/ui/button'
import { Loader2, Plus, Check } from 'lucide-react'
import React, { useTransition, useEffect, useState } from 'react'
import { saveWord, checkWordSaved } from '../actions'

function SaveVocabulary({ word }: { word: string }) {
  const [isPending, startTransition] = useTransition()
  const [isSaved, setIsSaved] = useState(false)
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    if (!word) {
      setIsChecking(false)
      return
    }

    async function checkSaved() {
      try {
        const saved = await checkWordSaved({ germanWord: word })
        setIsSaved(saved)
      } catch (error) {
        console.error('Error checking if word is saved:', error)
      } finally {
        setIsChecking(false)
      }
    }

    checkSaved()
  }, [word])

  function handleSaveWord() {
    startTransition(async () => {
      await saveWord({ word })
      setIsSaved(true)
    })
  }

  if (isChecking) {
    return (
      <Button disabled data-testid="button-save-word">
        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
        Checking...
      </Button>
    )
  }

  return (
    <Button
      onClick={handleSaveWord}
      disabled={isPending || isSaved}
      variant={isSaved ? 'outline' : 'default'}
      data-testid="button-save-word"
    >
      {isPending ? (
        <>
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          Saving...
        </>
      ) : isSaved ? (
        <>
          <Check className="h-4 w-4 mr-2" />
          Saved
        </>
      ) : (
        <>
          <Plus className="h-4 w-4 mr-2" />
          Save Word
        </>
      )}
    </Button>
  )
}

export default SaveVocabulary
