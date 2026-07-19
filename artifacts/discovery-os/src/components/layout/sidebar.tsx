import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { 
  BarChart2, 
  Files, 
  Lightbulb, 
  AlertOctagon, 
  Hash, 
  Users, 
  Map, 
  FileText, 
  Settings, 
  Search, 
  PanelLeftClose, 
  PanelLeftOpen,
  LogOut,
  Command,
  Sun,
  Moon
} from 'lucide-react';
import { useUser, useClerk } from '@clerk/react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useTheme } from 'next-themes';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: BarChart2 },
  { name: 'Research', href: '/research', icon: Files },
  { name: 'Insights', href: '/insights', icon: Lightbulb },
  { name: 'Pain Points', href: '/pain-points', icon: AlertOctagon },
  { name: 'Themes', href: '/themes', icon: Hash },
  { name: 'Segments', href: '/segments', icon: Users },
  { name: 'Roadmap', href: '/roadmap', icon: Map },
  { name: 'Reports', href: '/reports', icon: FileText },
  { name: 'Analytics', href: '/analytics', icon: BarChart2 },
];

export function Sidebar() {
  const [location] = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useUser();
  const { signOut } = useClerk();
  const { theme, setTheme } = useTheme();

  return (
    <div className={cn(
      "flex flex-col border-r border-border bg-sidebar text-sidebar-foreground transition-all duration-300 relative",
      collapsed ? "w-20" : "w-64"
    )}>
      <div className="flex h-16 shrink-0 items-center px-4 justify-between border-b border-border/50">
        {!collapsed && (
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-lg hover:opacity-80 transition-opacity">
            <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="DiscoveryOS" className="w-6 h-6" />
            <span>DiscoveryOS</span>
          </Link>
        )}
        {collapsed && (
          <div className="w-full flex justify-center">
            <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="DiscoveryOS" className="w-8 h-8" />
          </div>
        )}
      </div>
      
      <Button 
        variant="ghost" 
        size="icon" 
        className="absolute -right-4 top-5 h-8 w-8 rounded-full border bg-background shadow-sm z-10"
        onClick={() => setCollapsed(!collapsed)}
      >
        {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
      </Button>

      <div className="flex-1 overflow-y-auto py-4">
        <nav className="grid gap-1 px-2">
          {/* Quick Search */}
          <Link 
            href="/search" 
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors mb-4 border border-border/50 bg-muted/30 text-muted-foreground hover:bg-muted",
              collapsed && "justify-center px-0"
            )}
          >
            <Search className="h-4 w-4 shrink-0" />
            {!collapsed && (
              <>
                <span className="flex-1 text-left">Search</span>
                <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100">
                  <span className="text-xs">⌘</span>K
                </kbd>
              </>
            )}
          </Link>

          {navigation.map((item) => {
            const isActive = location === item.href || location.startsWith(item.href + '/');
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive 
                    ? "bg-primary text-primary-foreground" 
                    : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                  collapsed && "justify-center px-0"
                )}
                title={collapsed ? item.name : undefined}
              >
                <item.icon className={cn("h-4 w-4 shrink-0", isActive ? "text-primary-foreground" : "text-muted-foreground")} />
                {!collapsed && <span>{item.name}</span>}
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="border-t p-4 flex flex-col gap-4">
        <nav className="grid gap-1">
          <Link
            href="/settings"
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              location === '/settings' && "bg-sidebar-accent text-sidebar-accent-foreground",
              collapsed && "justify-center px-0"
            )}
            title={collapsed ? "Settings" : undefined}
          >
            <Settings className="h-4 w-4 shrink-0 text-muted-foreground" />
            {!collapsed && <span>Settings</span>}
          </Link>
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-left w-full",
              collapsed && "justify-center px-0"
            )}
            title={collapsed ? "Toggle Theme" : undefined}
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 shrink-0 text-muted-foreground" />
            ) : (
              <Moon className="h-4 w-4 shrink-0 text-muted-foreground" />
            )}
            {!collapsed && <span>Toggle Theme</span>}
          </button>
        </nav>

        {!collapsed ? (
          <div className="flex items-center gap-3 mt-2">
            <Avatar className="h-9 w-9 border border-border/50">
              <AvatarImage src={user?.imageUrl} />
              <AvatarFallback>{user?.firstName?.charAt(0) || 'U'}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.fullName}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.primaryEmailAddress?.emailAddress}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={() => signOut({ redirectUrl: import.meta.env.BASE_URL || '/' })} className="h-8 w-8 text-muted-foreground hover:text-foreground">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="flex justify-center mt-2">
            <Avatar className="h-8 w-8 cursor-pointer border border-border/50" onClick={() => signOut({ redirectUrl: import.meta.env.BASE_URL || '/' })}>
              <AvatarImage src={user?.imageUrl} />
              <AvatarFallback>{user?.firstName?.charAt(0) || 'U'}</AvatarFallback>
            </Avatar>
          </div>
        )}
      </div>
    </div>
  );
}
