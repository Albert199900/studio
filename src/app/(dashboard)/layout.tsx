'use client';

import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useUser } from '@/firebase';
import { 
  MessageCircle, 
  Download, 
  LayoutDashboard, 
  Video, 
  User, 
  Heart, 
  Search, 
  Bell, 
  Share2, 
  MoreVertical,
  Settings,
  ShieldCheck,
  Wallet,
  Music
} from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { CreatePostDialog } from '@/components/create-post-dialog';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useState } from 'react';

export default function DashboardLayout({
  children,
}: {
  children: React.Node;
}) {
  const { user, loading } = useUser();
  const pathname = usePathname();
  const { toast } = useToast();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const handleShareApp = () => {
    const url = window.location.origin;
    navigator.clipboard.writeText(url);
    toast({
      title: "Link Imekopiwa!",
      description: "Tuma link ya WSendy kwa marafiki zako sasa hivi.",
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const bottomNavItems = [
    { href: '/dashboard', icon: LayoutDashboard, label: 'Feed' },
    { href: '/chat', icon: MessageCircle, label: 'Chat' },
    { href: '/music', icon: Music, label: 'Music' },
    { href: '/live', icon: Video, label: 'Live' },
    { href: '/profile', icon: User, label: 'Profile' },
  ];

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        {/* Header - Fixed Top Menu */}
        <header className="flex h-20 items-center border-b px-4 md:px-6 justify-between bg-white/95 backdrop-blur-md sticky top-0 z-50 shadow-sm border-primary/10">
           <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              <Link href="/dashboard" className="flex items-center gap-2">
                <div className="bg-primary p-2 rounded-xl shadow-lg shadow-primary/20">
                  <MessageCircle className="h-7 w-7 text-white" />
                </div>
                <h2 className="text-2xl font-black italic uppercase tracking-tighter text-primary leading-none hidden sm:block">WSendy</h2>
              </Link>
              
              {/* Music Icon kati ya logo/comment na search bar - Increased Size */}
              <Button asChild size="icon" variant="ghost" className={cn(
                "rounded-full h-12 w-12 text-slate-400 hover:text-primary transition-all",
                pathname === '/music' && "text-primary bg-primary/5"
              )}>
                <Link href="/music">
                  <Music className="h-7 w-7" />
                </Link>
              </Button>
           </div>
           
           {/* Desktop/Tablet Search Bar */}
           <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md mx-4 hidden md:flex relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input 
                type="text" 
                placeholder="Tafuta vipaji au habari..." 
                className="w-full bg-slate-50 border-none rounded-full h-12 pl-12 pr-4 text-sm font-bold focus:ring-2 focus:ring-primary shadow-inner"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
           </form>

           <div className="flex items-center gap-2 sm:gap-4">
             <Button asChild size="icon" variant="ghost" className="rounded-full h-12 w-12 text-slate-400 hover:text-primary md:hidden">
                <Link href="/search"><Search className="h-7 w-7" /></Link>
             </Button>
             
             <Button asChild variant="outline" size="sm" className="hidden xl:flex border-primary border-2 text-primary font-black rounded-full h-11 px-6 hover:bg-primary/5">
                <Link href="/download"><Download className="mr-2 h-5 w-5" /> Download App</Link>
             </Button>

             {!loading && !user && (
               <div className="flex items-center gap-2">
                  <Button asChild size="sm" className="shadow-xl bg-primary rounded-full font-black px-8 h-11">
                    <Link href="/login">Ingia</Link>
                  </Button>
               </div>
             )}
             
             {user && (
               <div className="flex items-center gap-1 md:gap-3">
                  <Button size="icon" variant="ghost" className="rounded-full h-12 w-12 text-slate-400 relative">
                    <Bell className="h-7 w-7" />
                    <span className="absolute top-3 right-3 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-white"></span>
                  </Button>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button size="icon" variant="ghost" className="rounded-full h-12 w-12 text-slate-400 hover:text-primary">
                        <MoreVertical className="h-7 w-7" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-64 rounded-2xl shadow-2xl border-primary/10 p-2">
                      <DropdownMenuLabel className="font-black italic uppercase text-[10px] tracking-widest text-primary px-3 py-2">Fedha na Mipangilio</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild className="focus:bg-primary/5 rounded-xl cursor-pointer">
                        <Link href="/settings/payments" className="flex items-center gap-3 py-3">
                          <div className="bg-primary/10 p-2.5 rounded-xl text-primary">
                            <Wallet className="h-5 w-5" />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-sm">Waleti & Malipo</span>
                            <span className="text-[9px] text-muted-foreground uppercase font-black">Mobile Money & Bank</span>
                          </div>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="focus:bg-red-50 rounded-xl cursor-pointer">
                        <Link href="/donate" className="flex items-center gap-3 py-3">
                          <div className="bg-red-100 p-2.5 rounded-xl text-red-500">
                            <Heart className="h-5 w-5" />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-sm text-red-600">Michango</span>
                            <span className="text-[9px] text-muted-foreground uppercase font-black">Support Creators</span>
                          </div>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild className="focus:bg-primary/5 rounded-xl cursor-pointer">
                        <Link href="/settings/payments" className="flex items-center gap-3 py-3">
                          <div className="bg-slate-100 p-2.5 rounded-xl text-slate-600">
                            <Settings className="h-5 w-5" />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-sm">Mipangilio</span>
                            <span className="text-[9px] text-muted-foreground uppercase font-black">Akaunti Yako</span>
                          </div>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem className="focus:bg-primary/5 rounded-xl cursor-pointer" onClick={handleShareApp}>
                        <div className="flex items-center gap-3 py-3">
                          <div className="bg-accent/10 p-2.5 rounded-xl text-accent">
                            <Share2 className="h-5 w-5" />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-sm">Share Link</span>
                            <span className="text-[9px] text-muted-foreground uppercase font-black">Tuma App kwa rafiki</span>
                          </div>
                        </div>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <div className="hidden md:block">
                    <CreatePostDialog />
                  </div>
               </div>
             )}
           </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 pb-24 md:pb-8 bg-slate-50/50">
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-xl border-t border-slate-100 flex items-center justify-around px-2 z-50 md:hidden shadow-[0_-10px_30px_rgba(0,0,0,0.03)] rounded-t-[2rem]">
          {bottomNavItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 transition-all",
                  isActive ? "text-primary" : "text-slate-400"
                )}
              >
                <item.icon className={cn("h-6 w-6", isActive ? "stroke-[3px]" : "stroke-[2px]")} />
                <span className="text-[9px] font-black uppercase tracking-widest">{item.label}</span>
              </Link>
            );
          })}
          {user && (
             <div className="flex flex-col items-center -mt-8">
                <CreatePostDialog />
             </div>
          )}
        </nav>
      </SidebarInset>
    </SidebarProvider>
  );
}
