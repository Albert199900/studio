
'use client';

import { useMemoFirebase, useCollection, useFirestore, useUser } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Heart, MessageCircle, Share2, Loader2, LogIn, PlayCircle, Star, Download } from 'lucide-react';
import Link from 'next/link';
import { Post } from '@/lib/types';

export default function DashboardPage() {
  const db = useFirestore();
  const { user } = useUser();

  const postsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'posts'), orderBy('timestamp', 'desc'));
  }, [db]);

  const { data: posts, loading } = useCollection<Post>(postsQuery);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center min-h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-2xl mx-auto pb-20">
      <div className="flex items-center justify-between px-2">
        <div className="flex flex-col">
           <h1 className="text-3xl font-black text-primary tracking-tighter">WSendy Feed</h1>
           <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Maudhui ya Kabonge G&S</p>
        </div>
        <div className="flex gap-2">
          <Button asChild size="sm" variant="outline" className="rounded-full border-primary text-primary hidden md:flex">
            <Link href="/download"><Download className="h-4 w-4 mr-1" /> Pakua</Link>
          </Button>
          {user ? (
            <Button asChild size="sm" className="rounded-full shadow-lg">
              <Link href="/profile">Weka Post Mpya</Link>
            </Button>
          ) : (
            <Button asChild size="sm" variant="default" className="gap-2 shadow-xl bg-primary rounded-full px-6">
              <Link href="/login"><LogIn className="h-4 w-4" /> Ingia Sasa</Link>
            </Button>
          )}
        </div>
      </div>

      {!user && (
        <Card className="bg-gradient-to-r from-primary/10 to-accent/10 border-none p-8 text-center rounded-[2.5rem] shadow-inner mb-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4">
             <Button asChild variant="outline" size="sm" className="rounded-full bg-white/50 backdrop-blur-sm">
                <Link href="/download"><Download className="h-4 w-4 mr-2" /> Pakua App</Link>
             </Button>
          </div>
          <Star className="h-12 w-12 text-primary mx-auto mb-4 animate-bounce" />
          <h2 className="text-2xl font-black text-slate-900 mb-2">Karibu WSendy!</h2>
          <p className="text-sm text-slate-600 mb-6 font-medium">
            Unaona maudhui haya bure bila kujiunga. Ili uweze kupenda (Like), kuchat, au kuonyesha kipaji chako, tafadhali jiunge nasi au pakua app yetu.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button asChild size="lg" className="rounded-2xl px-8 shadow-lg">
              <Link href="/register">Jisajili Bure</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-2xl px-8 border-2 bg-white">
              <Link href="/download">Pakua App (APK)</Link>
            </Button>
          </div>
        </Card>
      )}

      {posts?.length === 0 && (
        <Card className="p-12 text-center text-muted-foreground border-dashed rounded-[2rem]">
          Hakuna posts zozote kwa sasa. Kuwa wa kwanza kuonyesha kipaji chako!
        </Card>
      )}

      {posts?.map((post) => (
        <Card key={post.id} className="overflow-hidden border-none shadow-2xl rounded-[2.5rem] bg-white transform transition-all hover:scale-[1.01]">
          <CardHeader className="p-5 flex flex-row items-center gap-4">
            <Avatar className="h-12 w-12 border-2 border-primary/20 shadow-md">
              <AvatarImage src={`https://picsum.photos/seed/${post.creatorId}/100/100`} alt={post.creatorName} />
              <AvatarFallback>{post.creatorName[0]}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="font-black text-slate-900">{post.creatorName}</span>
              <span className="text-[10px] text-muted-foreground font-bold">
                {new Date(post.timestamp).toLocaleDateString()}
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-0 bg-black group relative">
            {post.type === 'image' ? (
              <img
                src={post.url}
                alt={post.description}
                className="w-full aspect-[4/5] object-cover"
              />
            ) : (
              <video
                src={post.url}
                controls
                autoPlay={false}
                muted
                className="w-full aspect-[4/5] object-cover"
              />
            )}
            {post.type === 'video' && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="bg-black/20 p-6 rounded-full backdrop-blur-sm">
                  <PlayCircle className="h-20 w-20 text-white/80" />
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex flex-col items-start p-6 gap-4">
            <div className="flex items-center gap-8 w-full">
              <Button variant="ghost" size="icon" className="text-slate-600 hover:text-red-500 hover:bg-red-50 transition-all scale-110" asChild={!user}>
                {user ? <Heart className="h-7 w-7" /> : <Link href="/login"><Heart className="h-7 w-7" /></Link>}
              </Button>
              <Button variant="ghost" size="icon" className="text-slate-600 hover:text-primary hover:bg-primary/5 transition-all scale-110" asChild={!user}>
                {user ? <MessageCircle className="h-7 w-7" /> : <Link href="/login"><MessageCircle className="h-7 w-7" /></Link>}
              </Button>
              <Button variant="ghost" size="icon" className="text-slate-600 ml-auto hover:bg-slate-50">
                <Share2 className="h-7 w-7" />
              </Button>
            </div>
            <div className="text-sm leading-relaxed text-slate-800">
              <span className="font-black mr-2 text-primary">{post.creatorName}</span>
              {post.description}
            </div>
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
              {post.likesCount} Likes • 12 Comments
            </div>
          </CardFooter>
        </Card>
      ))}
      
      {!user && posts && posts.length > 0 && (
        <div className="text-center py-16 bg-white rounded-[3rem] mt-8 shadow-xl">
          <h3 className="text-xl font-black mb-4">Umevutiwa na vipaji hivi?</h3>
          <div className="flex flex-col gap-4 items-center">
            <Button asChild size="lg" className="rounded-full px-12 shadow-2xl animate-pulse bg-primary hover:bg-primary/90 text-lg h-14">
              <Link href="/register">Tengeneza Akaunti yako Bure</Link>
            </Button>
            <Button asChild variant="link" className="font-bold text-slate-500">
               <Link href="/download"><Download className="h-4 w-4 mr-2" /> Au Pakua App ya WSendy sasa</Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
