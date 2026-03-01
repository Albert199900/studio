
'use client';

import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useUser } from '@/firebase';
import { MessageCircle, Download } from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useUser();

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 items-center border-b px-4 md:px-6 justify-between bg-white sticky top-0 z-50">
           <div className="flex items-center gap-2">
              <MessageCircle className="h-6 w-6 text-primary md:hidden" />
              <h2 className="text-xl font-bold text-primary">WSendy</h2>
           </div>
           
           <div className="flex items-center gap-2">
             <Button asChild variant="outline" size="sm" className="hidden sm:flex border-primary text-primary hover:bg-primary/5">
                <Link href="/download"><Download className="mr-2 h-4 w-4" /> Pakua App</Link>
             </Button>

             {!loading && !user && (
               <>
                  <Button asChild variant="ghost" size="sm" className="hidden sm:flex">
                    <Link href="/login">Ingia</Link>
                  </Button>
                  <Button asChild size="sm" className="shadow-lg">
                    <Link href="/register">Jisajili Bure</Link>
                  </Button>
               </>
             )}
           </div>
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
