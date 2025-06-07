import { SiteHeader } from '@/components/app-header'
import { AppSidebar } from '@/components/app-sidebar'
import { SidebarProvider } from '@/components/ui/sidebar'
import LocationBasedChatHandler from '@/features/chat/component/location-based-chat-rendere'

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SiteHeader />
      <div className="ms-[var(--sidebar-width)] mt-[var(--top-bar-height)] h-[calc(100vh-var(--top-bar-height))] grid grid-cols-[24px_1fr_24px] [&>*]:col-start-2 [&>*]:col-end-3">
        <div className="h-[calc(100%-82px)] full-bleed">{children}</div>
        <div className="flex gap-2 justify-center fixed bottom-0 h-[100px] start-0 ms-[var(--sidebar-width)] w-[calc(100vw-var(--sidebar-width))] [&>form]:w-full [&>form]:flex [&>form]:justify-center">
          <LocationBasedChatHandler />
        </div>
      </div>
    </SidebarProvider>
  )
}
