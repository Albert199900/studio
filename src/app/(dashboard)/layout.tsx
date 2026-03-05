'use client';

import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useUser } from '@/firebase';
import { MessageCircle, Download, LayoutDashboard, Video, User, Heart, PlusCircle } from 'lucide-react';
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
        {/* Header - Sticky for all devices */}
        <header className="flex h-16 items-center border-b px-4 md:px-6 justify-between bg-white sticky top-0 z-50">
           <div className="flex items-center gap-2">
              <MessageCircle className="h-6 w-6 text-primary md:hidden" />
              <h2 className="text-xl font-black italic uppercase tracking-tighter text-primary leading-none">WSendy</h2>
           </div>
           
           <div className="flex items-center gap-2">
             <Button asChild variant="outline" size="sm" className="hidden sm:flex border-primary border-2 text-primary font-black rounded-full hover:bg-primary/5">
                <Link href="/download"><Download className="mr-2 h-4 w-4" /> Pakua App</Link>
             </Button>

             {!loading && !user && (
               <>
                  <Button asChild variant="ghost" size="sm" className="hidden sm:flex font-bold">
                    <Link href="/login">Ingia</Link>
                  </Button>
                  <Button asChild size="sm" className="shadow-lg bg-primary rounded-full font-black px-6">
                    <Link href="/register">Jiunge</Link>
                  </Button>
               </>
             )}
             {user && (
               <div className="hidden md:block">
                  <CreatePostDialog />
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
            const isActive = pathname === item.href;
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
                <span className={cn("text-[10px] font-black uppercase tracking-widest", isActive ? "opacity-100" : "opacity-0")}>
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