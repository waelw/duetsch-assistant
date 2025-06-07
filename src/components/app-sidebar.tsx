import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem
} from '@/components/ui/sidebar'
import { getAllChatsOfUser } from '@/dat/chat'
import { auth } from '@clerk/nextjs/server'
import { ChevronRight, SquareTerminal } from 'lucide-react'

import { unauthorized } from 'next/navigation'
import * as React from 'react'
import AnimatedLogo from './animated-logo'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible'

export async function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const session = await auth()
  if (!session.userId) {
    throw unauthorized()
  }
  const chats = await getAllChatsOfUser(session.userId)
  const data = {
    navMain: [
      {
        title: 'Chats',
        url: '#',
        icon: SquareTerminal,
        isActive: true,
        items: chats.map((item) => ({
          title: item.title,
          url: `/chat/${item.id}`
        }))
      }
    ]
  }

  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <div className="flex justify-center items-center">
          <AnimatedLogo />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="pt-0">
          <SidebarMenu>
            {data.navMain.map((item) => (
              <Collapsible key={item.title} asChild defaultOpen={item.isActive}>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild tooltip={item.title}>
                    <a href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                  {item.items?.length ? (
                    <>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuAction className="data-[state=open]:rotate-90">
                          <ChevronRight />
                          <span className="sr-only">Toggle</span>
                        </SidebarMenuAction>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {item.items?.map((subItem) => (
                            <SidebarMenuSubItem key={subItem.title}>
                              <SidebarMenuSubButton asChild>
                                <a href={subItem.url}>
                                  <span>{subItem.title}</span>
                                </a>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </>
                  ) : null}
                </SidebarMenuItem>
              </Collapsible>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
