import Image from 'next/image'
import { unstable_ViewTransition as ViewTransition } from 'react'

export default function Page() {
  return (
    <div className="full-bleed flex items-center flex-col justify-center gap-2 h-full">
      <h1 className="flex items-center gap-2">
        <ViewTransition name="lingo-logo">
          <Image alt="lingoduetch" src="/logo.png" width={75} height={75} />
        </ViewTransition>
        <ViewTransition name="lingo-text">
          <span className="font-medium tracking-tighter text-4xl">Lingodeutsch</span>
        </ViewTransition>
      </h1>
    </div>
  )
}
