'use client';

import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useUser } from '@/firebase';
import { MessageCircle, Download, LayoutDashboard, Video, User, Heart, PlusCircle, Search, Bell } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { CreatePostDialog } from '@/components/create-post-dialog';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useUser();
  const pathname = usePathname();

  const bottomNavItems = [
    { href: '/dashboard', icon: LayoutDashboard, label: 'Feed' },
    { href: '/chat', icon: MessageCircle, label: 'Chat' },
    { href: '/live', icon: Video, label: 'Live' },
    { href: '/profile', icon: User, label: 'Profile' },
  ];

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        {/* Header - Fixed Top Menu */}
        <header className="flex h-16 items-center border-b px-4 md:px-6 justify-between bg-white/80 backdrop-blur-md sticky top-0 z-50 shadow-sm">
           <div className="flex items-center gap-4">
              <Link href="/dashboard" className="flex items-center gap-2">
                <div className="bg-primary p-2 rounded-xl shadow-lg shadow-primary/20">
                  <MessageCircle className="h-5 w-5 text-white" />
                </div>
                <h2 className="text-xl font-black italic uppercase tracking-tighter text-primary leading-none hidden sm:block">WSendy</h2>
              </Link>
           </div>
           
           {/* Desktop Top Menu Items */}
           <nav className="hidden md:flex items-center gap-6">
              <Link href="/dashboard" className={cn("text-sm font-black uppercase tracking-widest transition-colors", pathname === '/dashboard' ? "text-primary" : "text-slate-500 hover:text-primary")}>Feed</Link>
              <Link href="/live" className={cn("text-sm font-black uppercase tracking-widest transition-colors", pathname === '/live' ? "text-primary" : "text-slate-500 hover:text-primary")}>Live</Link>
              <Link href="/donate" className={cn("text-sm font-black uppercase tracking-widest transition-colors", pathname === '/donate' ? "text-primary" : "text-slate-500 hover:text-primary")}>Support</Link>
           </nav>

           <div className="flex items-center gap-3">
             <Button size="icon" variant="ghost" className="rounded-full text-slate-500 hidden sm:flex">
                <Search className="h-5 w-5" />
             </Button>
             
             <Button asChild variant="outline" size="sm" className="hidden lg:flex border-primary border-2 text-primary font-black rounded-full hover:bg-primary/5 h-9 px-5">
                <Link href="/download"><Download className="mr-2 h-4 w-4" /> Pakua App</Link>
             </Button>

             {!loading && !user && (
               <div className="flex items-center gap-2">
                  <Button asChild variant="ghost" size="sm" className="font-black text-slate-600">
                    <Link href="/login">Ingia</Link>
                  </Button>
                  <Button asChild size="sm" className="shadow-xl bg-primary rounded-full font-black px-6 h-9">
                    <Link href="/register">Jiunge</Link>
                  </Button>
               </div>
             )}
             {user && (
               <div className="flex items-center gap-3">
                  <Button size="icon" variant="ghost" className="rounded-full text-slate-500 relative">
                    <Bell className="h-5 w-5" />
                    <span className="absolute top-2 right-2 h-2 w-2 bg-red-500 rounded-full border-2 border-white"></span>
                  </Button>
                  <div className="hidden md:block">
                    <CreatePostDialog />
                  </div>
               </div>
             )}
           </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 pb-24 md:pb-8 bg-[#F8FAFC]">
          {children}
        </main>

        {/* Bottom Navigation for Mobile */}
        <nav className="fixed bottom-0 left-0 right-0 h-20 bg-white/90 backdrop-blur-xl border-t flex items-center justify-around px-2 z-[60] md:hidden shadow-[0_-10px_30px_rgba(0,0,0,0.05)] rounded-t-[2.5rem]">
          {bottomNavItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1.5 transition-all px-4 py-2 rounded-2xl",
                  isActive ? "text-primary scale-110" : "text-slate-400"
                )}
              >
                <item.icon className={cn("h-6 w-6", isActive ? "stroke-[3px]" : "stroke-[2px]")} />
                <span className={cn("text-[10px] font-black uppercase tracking-widest", isActive ? "opacity-100" : "opacity-0 h-0 overflow-hidden")}>
                  {item.label}
                </span>
              </Link>
            );
          })}
          {user && (
             <div className="flex flex-col items-center -mt-10">
               <CreatePostDialog />
             </div>
          )}
        </nav>
      </SidebarInset>
    </SidebarProvider>
  );
}