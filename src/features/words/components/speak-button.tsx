'use client'
import { SpeakerWaveIcon } from '@heroicons/react/24/outline'
import { SpeakerXMarkIcon } from '@heroicons/react/24/solid'
import { useState, useEffect } from 'react'
import { useSpeechSynthesis } from '@/hooks/use-speech-synthesis'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

function SpeakButton({ text }: { text: string }) {
  const { speak, speaking, supported, voices } = useSpeechSynthesis()
  const [germanVoice, setGermanVoice] = useState<SpeechSynthesisVoice | null>(null)
  const [isError, setIsError] = useState(false)

  // Find German voices once voices are loaded
  useEffect(() => {
    if (voices && voices.length > 0) {
      const deVoices = voices.filter((v) => v.lang.startsWith('de'))
      if (deVoices.length > 0) {
        setGermanVoice(deVoices[0])
      }
    }
  }, [voices])

  const handleSpeak = () => {
    if (!supported) {
      setIsError(true)
      return
    }

    if (!text || text.trim() === '') {
      return
    }

    try {
      // Use German voice if available, otherwise use default voice
      speak({
        text,
        voice: germanVoice || undefined,
        rate: 0.9 // Slightly slower for better comprehension
      })
      setIsError(false)
    } catch (error) {
      console.error('Speech synthesis error:', error)
      setIsError(true)
    }
  }

  if (!supported) {
    return (
      <TooltipProvider>
        <Tooltip delayDuration={300}>
          <TooltipTrigger asChild>
            <button
              disabled
              className="p-1.5 rounded-full bg-gray-100 opacity-50 cursor-not-allowed"
              aria-label="Speech synthesis not supported"
            >
              <SpeakerXMarkIcon className="h-5 w-5 text-gray-400" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="top">Speech synthesis not supported in this browser</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )
  }

  return (
    <TooltipProvider>
      <Tooltip delayDuration={300}>
        <TooltipTrigger asChild>
          <button
            onClick={handleSpeak}
            disabled={speaking || !text || text.trim() === ''}
            className={`p-1.5 rounded-full transition-colors ${
              speaking ? 'bg-blue-100 animate-pulse' : isError ? 'bg-red-100' : 'bg-gray-100 hover:bg-gray-200'
            }`}
            aria-label="Pronounce word"
          >
            {isError ? (
              <SpeakerXMarkIcon className="h-5 w-5 text-red-600" />
            ) : (
              <SpeakerWaveIcon className={`h-5 w-5 ${speaking ? 'text-blue-600' : 'text-gray-600'}`} />
            )}
          </button>
        </TooltipTrigger>
        <TooltipContent side="top">
          {isError
            ? 'Speech synthesis error'
            : speaking
            ? 'Speaking...'
            : germanVoice
            ? 'Pronounce word (German voice)'
            : 'Pronounce word'}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

export default SpeakButton
