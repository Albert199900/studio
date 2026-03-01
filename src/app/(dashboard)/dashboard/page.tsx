
'use client';

import { useMemoFirebase, useCollection, useFirestore, useUser } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Heart, MessageCircle, Share2, Loader2, LogIn } from 'lucide-react';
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
        <h1 className="text-2xl font-bold">Maudhui Mapya</h1>
        {user ? (
          <Button asChild size="sm">
            <Link href="/profile">Weka Post Mpya</Link>
          </Button>
        ) : (
          <Button asChild size="sm" variant="outline" className="gap-2">
            <Link href="/login"><LogIn className="h-4 w-4" /> Ingia kuweka Post</Link>
          </Button>
        )}
      </div>

      {!user && (
        <Card className="bg-primary/10 border-primary/20 p-4 text-center">
          <p className="text-sm font-medium text-primary-foreground bg-primary py-2 px-4 rounded-full inline-block mb-2">
            Karibu WSendy!
          </p>
          <p className="text-sm text-muted-foreground">
            Unaweza kutazama maudhui haya. <Link href="/login" className="text-primary font-bold underline">Ingia sasa</Link> ili uweze kupenda (Like) na kuchat na marafiki.
          </p>
        </Card>
      )}

      {posts?.length === 0 && (
        <Card className="p-8 text-center text-muted-foreground">
          Hakuna posts zozote kwa sasa. Kuwa wa kwanza kuweka!
        </Card>
      )}

      {posts?.map((post) => (
        <Card key={post.id} className="overflow-hidden border-none shadow-md">
          <CardHeader className="p-4 flex flex-row items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={`https://picsum.photos/seed/${post.creatorId}/100/100`} alt={post.creatorName} data-ai-hint="person portrait" />
              <AvatarFallback>{post.creatorName[0]}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="font-semibold text-sm">{post.creatorName}</span>
              <span className="text-xs text-muted-foreground">
                {new Date(post.timestamp).toLocaleDateString()}
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-0 bg-black">
            {post.type === 'image' ? (
              <img
                src={post.url}
                alt={post.description}
                className="w-full aspect-video object-contain"
                data-ai-hint="landscape photography"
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
          </CardContent>
          <CardFooter className="flex flex-col items-start p-4 gap-3">
            <div className="flex items-center gap-4 w-full">
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-red-500" asChild={!user}>
                {user ? <Heart className="h-5 w-5" /> : <Link href="/login"><Heart className="h-5 w-5" /></Link>}
              </Button>
              <Button variant="ghost" size="icon" className="text-muted-foreground" asChild={!user}>
                {user ? <MessageCircle className="h-5 w-5" /> : <Link href="/login"><MessageCircle className="h-5 w-5" /></Link>}
              </Button>
              <Button variant="ghost" size="icon" className="text-muted-foreground ml-auto">
                <Share2 className="h-5 w-5" />
              </Button>
            </div>
            <div className="text-sm">
              <span className="font-semibold mr-2">{post.creatorName}</span>
              {post.description}
            </div>
          </CardFooter>
        </Card>
      ))}
      
      {!user && posts && posts.length > 0 && (
        <div className="text-center py-8">
          <Button asChild size="lg" className="rounded-full px-12 shadow-xl animate-bounce">
            <Link href="/register">Jiunge kuona zaidi</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
