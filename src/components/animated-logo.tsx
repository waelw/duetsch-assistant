'use client'
import { usePathname } from 'next/navigation'
import React from 'react'
import Image from 'next/image'
import { unstable_ViewTransition as ViewTransition } from 'react'
import Link from 'next/link'

function AnimatedLogo() {
  const pathname = usePathname()
  const notMainPage = pathname !== '/'
  return (
    <>
      {notMainPage && (
        <Link href="/" className="flex items-center gap-1">
          <ViewTransition name="lingo-logo">
            <Image alt="lingoduetch" src="/logo.png" width={50} height={50} />
          </ViewTransition>
          <ViewTransition name="lingo-text">
            <span className="font-medium tracking-tighter text-lg">Lingodeutsch</span>
          </ViewTransition>
        </Link>
      )}
    </>
  )
}

export default AnimatedLogo
