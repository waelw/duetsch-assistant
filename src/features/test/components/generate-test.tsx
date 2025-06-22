'use client'
import { Button } from '@/components/ui/button'
import { DocumentTextIcon } from '@heroicons/react/24/outline'
import { generateTestsAction } from '../actions'
import { useRouter } from 'next/navigation'

function GenerateTest() {
  const router = useRouter()
  return (
    <Button
      onClick={async () => {
        const res = await generateTestsAction()
        router.push(`/test/${res.id}`)
      }}
      variant="outline"
      size="sm"
    >
      <DocumentTextIcon className="h-4 w-4" />
      <span>Generate test</span>
    </Button>
  )
}

export default GenerateTest
