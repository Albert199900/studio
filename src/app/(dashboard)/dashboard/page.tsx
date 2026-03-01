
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
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-2xl mx-auto pb-20">
      <div className="flex items-center justify-between px-2 pt-4">
        <div className="flex flex-col">
           <h1 className="text-4xl font-black text-primary tracking-tighter italic uppercase">WSendy Feed</h1>
           <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Kabonge General & Service • Vipaji Moja kwa Moja</p>
        </div>
        <div className="flex gap-2">
          <Button asChild size="sm" variant="outline" className="rounded-full border-primary border-2 text-primary font-black hidden md:flex shadow-md">
            <Link href="/download"><Download className="h-4 w-4 mr-1" /> Pakua</Link>
          </Button>
          {user ? (
            <Button asChild size="sm" className="rounded-full shadow-xl bg-primary font-black">
              <Link href="/profile">Weka Post</Link>
            </Button>
          ) : (
            <Button asChild size="sm" variant="default" className="gap-2 shadow-2xl bg-primary rounded-full px-6 font-black animate-bounce">
              <Link href="/login"><LogIn className="h-4 w-4" /> Ingia Sasa</Link>
            </Button>
          )}
        </div>
      </div>

      {!user && (
        <Card className="bg-gradient-to-br from-primary via-primary/90 to-accent border-none p-10 text-center rounded-[3rem] shadow-2xl mb-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6">
             <Button asChild variant="outline" size="sm" className="rounded-full bg-white/30 backdrop-blur-md border-white/50 text-white font-black hover:bg-white/50">
                <Link href="/download"><Download className="h-4 w-4 mr-2" /> Pakua App (APK)</Link>
             </Button>
          </div>
          <Star className="h-16 w-16 text-yellow-400 mx-auto mb-6 animate-spin-slow" />
          <h2 className="text-3xl font-black text-white mb-3 tracking-tight">Karibu WSendy!</h2>
          <p className="text-sm text-white/90 mb-8 font-bold leading-relaxed max-w-sm mx-auto">
            Tazama picha na video za vipaji hapa bure. Kujiunga na kuanza kuchat au kuposti, pakua app yetu ya haraka!
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Button asChild size="lg" className="rounded-2xl px-10 shadow-2xl bg-white text-primary hover:bg-slate-100 font-black text-lg h-16">
              <Link href="/register">Jisajili Bure</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-2xl px-10 border-2 bg-transparent text-white border-white hover:bg-white/10 font-black text-lg h-16">
              <Link href="/download">Pakua APK Sasa</Link>
            </Button>
          </div>
        </Card>
      )}

      {posts?.length === 0 && (
        <Card className="p-16 text-center text-muted-foreground border-dashed border-2 rounded-[3rem] bg-slate-50">
          <PlayCircle className="h-16 w-16 mx-auto mb-4 opacity-10" />
          <p className="font-black">Hakuna posts zozote kwa sasa. Kuwa wa kwanza kuonyesha kipaji chako!</p>
        </Card>
      )}

      {posts?.map((post) => (
        <Card key={post.id} className="overflow-hidden border-none shadow-2xl rounded-[3rem] bg-white group">
          <CardHeader className="p-6 flex flex-row items-center gap-4">
            <Avatar className="h-14 w-14 border-4 border-primary/10 shadow-lg">
              <AvatarImage src={`https://picsum.photos/seed/${post.creatorId}/100/100`} alt={post.creatorName} />
              <AvatarFallback className="bg-primary/5 text-primary font-black">{post.creatorName[0]}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="font-black text-lg text-slate-900 leading-none">{post.creatorName}</span>
              <span className="text-[10px] text-primary font-black uppercase tracking-widest mt-1">
                Kabonge Creator • {new Date(post.timestamp).toLocaleDateString()}
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-0 bg-black relative aspect-[4/5]">
            {post.type === 'image' ? (
              <img
                src={post.url}
                alt={post.description}
                className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-700"
              />
            ) : (
              <video
                src={post.url}
                controls
                autoPlay={false}
                muted
                className="w-full h-full object-cover"
              />
            )}
          </CardContent>
          <CardFooter className="flex flex-col items-start p-8 gap-5">
            <div className="flex items-center gap-10 w-full">
              <Button variant="ghost" size="icon" className="text-slate-600 hover:text-red-500 hover:bg-red-50 transition-all scale-125" asChild={!user}>
                {user ? <Heart className="h-8 w-8" /> : <Link href="/login"><Heart className="h-8 w-8" /></Link>}
              </Button>
              <Button variant="ghost" size="icon" className="text-slate-600 hover:text-primary hover:bg-primary/5 transition-all scale-125" asChild={!user}>
                {user ? <MessageCircle className="h-8 w-8" /> : <Link href="/login"><MessageCircle className="h-8 w-8" /></Link>}
              </Button>
              <Button variant="ghost" size="icon" className="text-slate-600 ml-auto hover:bg-slate-50 scale-125">
                <Share2 className="h-8 w-8" />
              </Button>
            </div>
            <div className="text-base leading-relaxed text-slate-800 font-medium">
              <span className="font-black mr-2 text-primary">{post.creatorName}</span>
              {post.description}
            </div>
            <div className="flex items-center gap-2 w-full pt-2 border-t border-slate-50">
               <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest">
                {post.likesCount} Likes • 12 Comments
              </div>
              <Button asChild variant="link" size="sm" className="ml-auto text-primary font-black">
                <Link href="/download">Pakua kuona zaidi</Link>
              </Button>
            </div>
          </CardFooter>
        </Card>
      ))}
      
      {!user && posts && posts.length > 0 && (
        <div className="text-center py-20 bg-white rounded-[4rem] mt-10 shadow-2xl border-2 border-primary/5">
          <h3 className="text-2xl font-black mb-6 italic uppercase tracking-tighter">Umevutiwa na vipaji hivi?</h3>
          <div className="flex flex-col gap-6 items-center">
            <Button asChild size="lg" className="rounded-full px-16 shadow-2xl animate-pulse bg-primary hover:bg-primary/90 text-xl h-20 font-black">
              <Link href="/register">Tengeneza Akaunti yako Bure</Link>
            </Button>
            <Button asChild variant="link" className="font-black text-slate-500 text-base">
               <Link href="/download"><Download className="h-5 w-5 mr-2" /> Pakua App ya WSendy APK</Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
