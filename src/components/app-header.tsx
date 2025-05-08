'use client'

import { SidebarIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { useSidebar } from '@/components/ui/sidebar'
import { cn } from '@/lib/utils'
import { SignedIn, SignedOut, UserButton } from '@clerk/nextjs'
import Link from 'next/link'

export function SiteHeader() {
  const { toggleSidebar } = useSidebar()

  return (
    <header
      className={cn(
        'bg-background left-[var(--sidebar-width)] fixed right-0 top-0 z-50 flex h-[var(--top-bar-height)] items-center border-b'
      )}
    >
      <div className="flex w-full items-center gap-2 px-4 justify-between">
        <Button className="h-8 w-8" variant="ghost" size="icon" onClick={toggleSidebar}>
          <SidebarIcon />
        </Button>
        <div className="flex gap-2">
          <SignedOut>
            <Button asChild>
              <Link href="/sign-in">Sign in</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/sign-up">Sign up</Link>
            </Button>
          </SignedOut>
          <SignedIn>
            <UserButton />
          </SignedIn>
        </div>
      </div>
    </header>
  )
}
