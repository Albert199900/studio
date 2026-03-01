'use client';

import { useMemoFirebase, useCollection, useFirestore } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Heart, MessageCircle, Share2, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Post } from '@/lib/types';

export default function DashboardPage() {
  const db = useFirestore();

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
        <Button asChild size="sm">
          <Link href="/profile">Weka Post Mpya</Link>
        </Button>
      </div>

      {posts?.length === 0 && (
        <Card className="p-8 text-center text-muted-foreground">
          Hakuna posts zozote kwa sasa. Kuwa wa kwanza kuweka!
        </Card>
      )}

      {posts?.map((post) => (
        <Card key={post.id} className="overflow-hidden">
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
                className="w-full aspect-video"
              />
            )}
          </CardContent>
          <CardFooter className="flex flex-col items-start p-4 gap-3">
            <div className="flex items-center gap-4 w-full">
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-red-500">
                <Heart className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-muted-foreground">
                <MessageCircle className="h-5 w-5" />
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
    </div>
  );
}
