'use client'

import { Button } from '@/components/ui/button'
import { UserButton } from '@clerk/nextjs'
import { ArrowLeft } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

export function MainHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const isMainPage = pathname === '/'

  return (
    <header className="full-bleed sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center justify-between px-6 mx-auto">
        <div className="flex items-center gap-4">
          {!isMainPage && (
            <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-9 w-9">
              <ArrowLeft className="h-4 w-4" />
              <span className="sr-only">Go back</span>
            </Button>
          )}
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <Image alt="LingoDeutsch" src="/logo.png" width={32} height={32} className="h-8 w-8 object-contain" />
            <span className="font-bold text-lg hidden sm:inline-block">LingoDeutsch</span>
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <UserButton />
        </div>
      </div>
    </header>
  )
}
