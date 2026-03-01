'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { LogOut, MessageCircle, Settings, User as UserIcon, ShieldCheck } from 'lucide-react';
import { navItems, type NavItem } from '@/components/nav-items';
import { useUser, useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { cn } from '@/lib/utils';

export function AppSidebar() {
  const pathname = usePathname();
  const { isMobile } = useSidebar();
  const { user, loading } = useUser();
  const auth = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <Sidebar
      variant="sidebar"
      collapsible="icon"
      className="group-data-[variant=sidebar]:border-r shadow-xl"
    >
      <SidebarHeader className="h-16 p-2 flex items-center border-b">
        <div className="flex items-center gap-2 w-full px-2">
          <Button variant="ghost" size="icon" className="shrink-0" asChild>
            <Link href="/dashboard">
              <MessageCircle className="size-6 text-primary" />
            </Link>
          </Button>
          <div className="flex flex-col group-data-[collapsible=icon]:hidden overflow-hidden">
            <span className="text-xl font-bold text-primary leading-tight">WSendy</span>
            <span className="text-[9px] text-muted-foreground uppercase tracking-widest font-semibold truncate">
              Kabonge General
            </span>
          </div>
        </div>
        {!isMobile && (
          <div className="group-data-[collapsible=icon]:-translate-x-12">
            <SidebarTrigger />
          </div>
        )}
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
          {navItems.map((item: NavItem) => {
            const isActive =
              item.href === '/dashboard'
                ? pathname === item.href
                : pathname.startsWith(item.href);
            return (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={isActive}
                  tooltip={{
                    children: item.tooltip,
                    className: 'bg-primary text-primary-foreground',
                  }}
                >
                  <Link href={item.href}>
                    <item.icon
                      className={cn(
                        'size-5',
                        isActive ? 'text-primary' : 'text-muted-foreground'
                      )}
                    />
                    <span className="group-data-[collapsible=icon]:hidden font-medium">
                      {item.label}
                    </span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-2 border-t">
        {loading ? (
          <div className="flex items-center justify-center p-4">
             <span className="animate-pulse text-xs text-muted-foreground">Loading...</span>
          </div>
        ) : user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-start gap-2 p-2 h-auto hover:bg-primary/5 transition-colors"
              >
                <Avatar className="size-8 ring-2 ring-primary/20">
                  <AvatarImage src={user.photoURL || ''} alt={user.displayName || 'User'} data-ai-hint="person portrait" />
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {user.displayName?.charAt(0) || <UserIcon className="size-4" />}
                  </AvatarFallback>
                </Avatar>
                <div className="text-left group-data-[collapsible=icon]:hidden">
                  <p className="font-bold text-sm truncate max-w-[120px]">{user.displayName || 'Mtumiaji'}</p>
                  <p className="text-[10px] text-muted-foreground truncate max-w-[120px]">
                    {user.email}
                  </p>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 mb-2" side="top" align="start">
              <DropdownMenuLabel>Akaunti ya WSendy</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/profile">
                  <UserIcon className="mr-2 h-4 w-4" />
                  <span>Profile Yangu</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                <span>Mipangilio</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="text-accent">
                <ShieldCheck className="mr-2 h-4 w-4" />
                <span>Msaada wa Kiufundi</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:bg-destructive/10">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Toka Nje</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button variant="default" className="w-full shadow-lg" asChild>
            <Link href="/login">Ingia Sasa</Link>
          </Button>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
