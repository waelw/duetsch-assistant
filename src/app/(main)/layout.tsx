import { SiteHeader } from '@/components/app-header'
import { AppSidebar } from '@/components/app-sidebar'
import { SidebarProvider } from '@/components/ui/sidebar'

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SiteHeader />
      <div className="ms-[var(--sidebar-width)] mt-[var(--top-bar-height)] grid grid-cols-[24px_1fr_24px] [&>*]:col-start-2 [&>*]:col-end-3">
        {children}
      </div>
    </SidebarProvider>
  )
}
