import { MainHeader } from '@/components/main-header'

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <>
      <div className="grid grid-cols-[24px_1fr_24px] [&>*]:col-start-2 [&>*]:col-end-3">
        <MainHeader />
        <div className="h-6"></div>
        <div className="pb-4">{children}</div>
      </div>
    </>
  )
}
