'use client'
import { SpeakerWaveIcon } from '@heroicons/react/24/outline'
import { SpeakerXMarkIcon } from '@heroicons/react/24/solid'
import { useState, useEffect } from 'react'
import { useSpeechSynthesis } from 'react-speech-kit'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

function SpeakButton({ text }: { text: string }) {
  const { speak, speaking, supported, voices } = useSpeechSynthesis()
  const [germanVoices, setGermanVoices] = useState<SpeechSynthesisVoice[]>([])
  const [isError, setIsError] = useState(false)
  
  // Find German voices once voices are loaded
  useEffect(() => {
    if (voices && voices.length > 0) {
      const deVoices = voices.filter((v) => v.lang.startsWith('de'))
      setGermanVoices(deVoices)
      setIsError(supported && deVoices.length === 0)
    }
  }, [voices, supported])

  const handleSpeak = () => {
    if (!supported || germanVoices.length === 0) {
      setIsError(true)
      return
    }
    
    try {
      speak({ 
        text, 
        voice: germanVoices[0], 
        rate: 0.9  // Slightly slower for better comprehension
      })
    } catch (error) {
      console.error("Speech synthesis error:", error)
      setIsError(true)
    }
  }
  
  return (
    <TooltipProvider>
      <Tooltip delayDuration={300}>
        <TooltipTrigger asChild>
          <button
            onClick={handleSpeak}
            disabled={speaking || !supported || germanVoices.length === 0}
            className={`p-1.5 rounded-full transition-colors ${
              speaking ? 'bg-blue-100 animate-pulse' : 
              isError ? 'bg-red-100' : 
              'bg-gray-100 hover:bg-gray-200'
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
          {isError ? 
            "Speech synthesis not available" : 
            speaking ? 
              "Speaking..." : 
              "Pronounce word"
          }
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

export default SpeakButton
