import type { ReactNode } from 'react'
import { Link, useRouterState } from '@tanstack/react-router'
import { LayoutDashboard, Map, MapPinned, Building2, LogOut, Moon, Sun, Compass } from 'lucide-react'
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, SidebarInset,
} from '@/components/ui/sidebar'
import { useAuthStore } from '@/stores/auth.store'
import { useTheme } from '@/hooks/useTheme'
import { useNavigate } from '@/lib/router-compat'

const items = [
  { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
  { title: 'Map', url: '/map', icon: Map },
  { title: 'My Lands', url: '/lands', icon: MapPinned },
  { title: 'Agency', url: '/agency', icon: Building2 },
]

function titleFor(path: string) {
  if (path.startsWith('/lands/')) return ['My Lands', 'Land details']
  const hit = items.find((i) => path.startsWith(i.url))
  return [hit?.title ?? 'LandLocator']
}

function AppSidebar() {
  const path = useRouterState({ select: (r) => r.location.pathname })
  const { user, logout } = useAuthStore()
  const { theme, toggle } = useTheme()
  const navigate = useNavigate()

  return (
    <Sidebar collapsible="icon" className="workspace-chrome">
      <SidebarHeader className="workspace-chrome px-3 py-5">
        <Link to="/dashboard" className="flex items-center gap-2.5 px-1.5 py-2 hover:no-underline">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Compass className="h-4.5 w-4.5" />
          </span>
          <span className="font-heading text-base font-semibold text-sidebar-accent-foreground group-data-[collapsible=icon]:hidden">
            LandLocator
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent className="workspace-chrome">
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild tooltip={item.title} isActive={path.startsWith(item.url)}>
                    <Link to={item.url} className="hover:no-underline">
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="workspace-chrome p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip={theme === 'dark' ? 'Light mode' : 'Dark mode'} onClick={toggle}>
              {theme === 'dark' ? <Sun /> : <Moon />}
              <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Sign out" onClick={async () => { await logout(); navigate('/login') }}>
              <LogOut />
              <span>Sign out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <div className="mt-1 truncate px-2 pb-1 text-xs text-sidebar-foreground/60 group-data-[collapsible=icon]:hidden">
          {user?.email}
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}

export function AppLayout({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (r) => r.location.pathname })
  const crumbs = titleFor(path)
  const isMap = path.startsWith('/map')

  return (
    <SidebarProvider className="workspace-frame">
      <div className="workspace-frame flex min-h-svh w-full bg-background text-foreground">
        <AppSidebar />
        <SidebarInset className="min-w-0">
          <header className="workspace-chrome sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur">
            <SidebarTrigger />
            <nav className="flex items-center gap-2 text-sm">
              {crumbs.map((c, i) => (
                <span key={c} className="flex items-center gap-2">
                  {i > 0 && <span className="text-muted-foreground">/</span>}
                  <span className={i === crumbs.length - 1 ? 'font-heading font-semibold text-foreground' : 'text-muted-foreground'}>{c}</span>
                </span>
              ))}
            </nav>
          </header>
          <div className={isMap ? 'relative h-[calc(100svh-3.5rem)] overflow-hidden [&_.h-screen]:h-full' : 'flex-1'}>
            {children}
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
