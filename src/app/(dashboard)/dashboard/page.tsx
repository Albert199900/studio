
'use client';

import { useMemoFirebase, useCollection, useFirestore, useUser } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Heart, MessageCircle, Share2, Loader2, LogIn, PlayCircle } from 'lucide-react';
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
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Maudhui Mapya WSendy</h1>
        {user ? (
          <Button asChild size="sm">
            <Link href="/profile">Weka Post Mpya</Link>
          </Button>
        ) : (
          <Button asChild size="sm" variant="default" className="gap-2 shadow-lg bg-primary">
            <Link href="/login"><LogIn className="h-4 w-4" /> Ingia Kuchangia</Link>
          </Button>
        )}
      </div>

      {!user && (
        <Card className="bg-primary/5 border-primary/20 p-6 text-center rounded-[2rem]">
          <h2 className="text-xl font-bold text-primary mb-2">Karibu WSendy!</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Unaona maudhui haya bure. Ili uweze kupenda (Like), kuchat na marafiki, au kuweka picha zako, tafadhali jiunge nasi sasa.
          </p>
          <div className="flex gap-2 justify-center">
            <Button asChild size="sm" variant="outline">
              <Link href="/login">Ingia</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/register">Jisajili Bure</Link>
            </Button>
          </div>
        </Card>
      )}

      {posts?.length === 0 && (
        <Card className="p-8 text-center text-muted-foreground border-dashed">
          Hakuna posts zozote kwa sasa. Kuwa wa kwanza kuonyesha kipaji chako!
        </Card>
      )}

      {posts?.map((post) => (
        <Card key={post.id} className="overflow-hidden border-none shadow-xl rounded-[2rem] bg-white">
          <CardHeader className="p-4 flex flex-row items-center gap-3">
            <Avatar className="h-10 w-10 border-2 border-primary/20">
              <AvatarImage src={`https://picsum.photos/seed/${post.creatorId}/100/100`} alt={post.creatorName} />
              <AvatarFallback>{post.creatorName[0]}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="font-bold text-sm">{post.creatorName}</span>
              <span className="text-[10px] text-muted-foreground">
                {new Date(post.timestamp).toLocaleDateString()}
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-0 bg-black group relative">
            {post.type === 'image' ? (
              <img
                src={post.url}
                alt={post.description}
                className="w-full aspect-video object-contain"
              />
            ) : (
              <video
                src={post.url}
                controls
                autoPlay={false}
                muted
                className="w-full aspect-video"
              />
            )}
            {post.type === 'video' && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                <PlayCircle className="h-16 w-16 text-white/50" />
              </div>
            )}
          </CardContent>
          <CardFooter className="flex flex-col items-start p-5 gap-3">
            <div className="flex items-center gap-6 w-full">
              <Button variant="ghost" size="icon" className="text-slate-600 hover:text-red-500 transition-colors" asChild={!user}>
                {user ? <Heart className="h-6 w-6" /> : <Link href="/login"><Heart className="h-6 w-6" /></Link>}
              </Button>
              <Button variant="ghost" size="icon" className="text-slate-600 hover:text-primary transition-colors" asChild={!user}>
                {user ? <MessageCircle className="h-6 w-6" /> : <Link href="/login"><MessageCircle className="h-6 w-6" /></Link>}
              </Button>
              <Button variant="ghost" size="icon" className="text-slate-600 ml-auto">
                <Share2 className="h-6 w-6" />
              </Button>
            </div>
            <div className="text-sm leading-relaxed">
              <span className="font-bold mr-2 text-primary">{post.creatorName}</span>
              {post.description}
            </div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
              {post.likesCount} Likes • 12 Comments
            </div>
          </CardFooter>
        </Card>
      ))}
      
      {!user && posts && posts.length > 0 && (
        <div className="text-center py-12">
          <Button asChild size="lg" className="rounded-full px-12 shadow-2xl animate-bounce bg-primary hover:bg-primary/90">
            <Link href="/register">Tengeneza Akaunti yako Bure</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
