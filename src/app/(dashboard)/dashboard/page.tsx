
'use client';

import { useMemoFirebase, useCollection, useFirestore, useUser } from '@/firebase';
import { collection, query, orderBy, doc, getDoc } from 'firebase/firestore';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Heart, MessageCircle, Share2, Loader2, LogIn, PlayCircle, Star, Download, CloudSun, UserPlus } from 'lucide-react';
import Link from 'next/link';
import { Post } from '@/lib/types';
import { useEffect, useState, useTransition } from 'react';
import { AdBanner } from '@/components/ad-banner';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { likePostAction, followUserAction } from '@/app/actions';
import { CommentSection } from '@/components/comment-section';

export default function DashboardPage() {
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [weather, setWeather] = useState<{ temp: string; status: string }>({ temp: '28°C', status: 'Jua Kali' });
  const [activeCommentPost, setActiveCommentPost] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setWeather({ temp: '29°C', status: 'Mawingu Kidogo' });
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const postsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'posts'), orderBy('timestamp', 'desc'));
  }, [db]);

  const { data: posts, isLoading } = useCollection<Post>(postsQuery);

  const handleLike = async (postId: string) => {
    if (!user) {
      toast({ title: "Ingia kwanza", description: "Lazima uwe umeingia ili ku-like post." });
      return;
    }
    const result = await likePostAction(postId);
    if (result.error) {
      toast({ variant: "destructive", title: "Error", description: result.error });
    }
  };

  const handleFollow = async (creatorId: string) => {
    if (!user) {
      toast({ title: "Ingia kwanza", description: "Lazima uwe umeingia ili kufuata." });
      return;
    }
    if (user.uid === creatorId) return;

    startTransition(async () => {
      const result = await followUserAction(user.uid, creatorId);
      if (result.success) {
        toast({ title: "Umefuata!", description: "Sasa utapata taarifa za mtumiaji huyu." });
      } else {
        toast({ variant: "destructive", title: "Hitilafu", description: result.error });
      }
    });
  };

  const handleShare = async (post: Post) => {
    const shareUrl = `${window.location.origin}/dashboard?post=${post.id}`;
    const shareData = {
      title: 'WSendy - Angalia Kipaji Hiki!',
      text: `${post.creatorName} amechapisha: "${post.description}"\n\nTazama hapa WSendy:`,
      url: shareUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareUrl);
        toast({ title: "Link Imekopiwa!", description: "Tuma link hii kwa marafiki zako kwenye WhatsApp, Facebook n.k." });
      }
    } catch (err) {
      await navigator.clipboard.writeText(shareUrl);
      toast({ title: "Link Imekopiwa!", description: "Tuma link hii kwa marafiki zako." });
    }
  };

  const handleDownload = (post: Post) => {
    if (!post.url) {
      toast({ title: "Hitilafu", description: "Maudhui haya hayawezi kupakuliwa." });
      return;
    }
    
    toast({ title: "Upakuaji Unaanza", description: "Maudhui yanapakuliwa..." });
    fetch(post.url)
      .then(resp => resp.blob())
      .then(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const extension = post.type === 'video' ? 'mp4' : 'jpg';
        a.download = `wsendy-${post.id}.${extension}`;
        a.click();
      })
      .catch(() => toast({ variant: 'destructive', title: 'Error', description: 'Jaribu tena.' }));
  };

  if (isLoading) {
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
           <h1 className="text-4xl font-black text-primary tracking-tighter italic uppercase text-shadow">WSendy Feed</h1>
           <div className="flex items-center gap-2 text-[10px] text-slate-500 uppercase font-bold tracking-widest">
             <span>Kabonge G&S</span>
             <span className="text-accent flex items-center gap-1 bg-accent/5 px-2 py-0.5 rounded-full">
               <CloudSun className="h-3 w-3" /> {weather.temp} {weather.status}
             </span>
           </div>
        </div>
        {!user && (
          <Button asChild size="sm" variant="default" className="gap-2 shadow-2xl bg-primary rounded-full px-6 font-black animate-bounce">
            <Link href="/login"><LogIn className="h-4 w-4" /> Ingia</Link>
          </Button>
        )}
      </div>

      {!user && (
        <Card className="bg-gradient-to-br from-primary via-primary/90 to-accent border-none p-10 text-center rounded-[3rem] shadow-2xl mb-6 relative overflow-hidden group">
          <Star className="h-16 w-16 text-yellow-400 mx-auto mb-6 animate-spin-slow" />
          <h2 className="text-3xl font-black text-white mb-3 tracking-tight">Karibu WSendy!</h2>
          <p className="text-sm text-white/90 mb-8 font-bold leading-relaxed max-w-sm mx-auto">
            Tazama vipaji vya Tanzania hapa bure. Kuanza kuposti, pakua app sasa!
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Button asChild size="lg" className="rounded-2xl px-10 shadow-2xl bg-white text-primary hover:bg-slate-100 font-black h-16">
              <Link href="/register">Jisajili Bure</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-2xl px-10 border-2 bg-transparent text-white border-white h-16 font-black">
              <Link href="/download">Pakua APK</Link>
            </Button>
          </div>
        </Card>
      )}

      {posts?.map((post) => (
        <Card key={post.id} className="overflow-hidden border-none shadow-2xl rounded-[3rem] bg-white group animate-in fade-in slide-in-from-bottom-5 duration-500">
          <CardHeader className="p-6 flex flex-row items-center gap-4">
            <Avatar className="h-14 w-14 border-4 border-primary/10 shadow-lg">
              <AvatarImage src={`https://picsum.photos/seed/${post.creatorId}/100/100`} alt={post.creatorName} />
              <AvatarFallback className="bg-primary/5 text-primary font-black">{post.creatorName[0]}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col flex-1">
              <span className="font-black text-lg text-slate-900 leading-none">{post.creatorName}</span>
              <span className="text-[10px] text-primary font-black uppercase tracking-widest mt-1">
                Muundaji • {new Date(post.timestamp).toLocaleDateString()}
              </span>
            </div>
            {user && user.uid !== post.creatorId && (
              <Button 
                onClick={() => handleFollow(post.creatorId)} 
                variant="ghost" 
                size="sm" 
                className="rounded-full font-black text-primary hover:bg-primary/5 gap-1"
                disabled={isPending}
              >
                <UserPlus className="h-4 w-4" /> FUATA
              </Button>
            )}
          </CardHeader>
          <CardContent className={cn(
            "p-0 relative aspect-[4/5] flex items-center justify-center overflow-hidden",
            post.type === 'text' ? (post.backgroundColor || 'bg-primary') : 'bg-black'
          )}>
            {post.type === 'text' ? (
              <div className="p-10 text-center text-3xl font-black text-white italic leading-tight drop-shadow-lg">
                {post.description}
              </div>
            ) : post.type === 'image' ? (
              <img
                src={post.url}
                alt={post.description}
                className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-700"
              />
            ) : (
              <video
                src={post.url}
                controls
                playsInline
                muted
                loop
                autoPlay={false}
                className="w-full h-full object-cover"
              />
            )}
          </CardContent>
          <CardFooter className="flex flex-col items-start p-8 gap-5">
            <div className="flex items-center gap-6 w-full">
              <div className="flex items-center gap-2">
                <Button onClick={() => handleLike(post.id)} variant="ghost" size="icon" className="text-slate-600 hover:text-red-500 hover:bg-red-50">
                  <Heart className={cn("h-7 w-7", post.likesCount > 0 && "fill-red-500 text-red-500")} />
                </Button>
                <span className="font-black text-sm">{post.likesCount || 0}</span>
              </div>
              <div className="flex items-center gap-2">
                <Button 
                  onClick={() => setActiveCommentPost(activeCommentPost === post.id ? null : post.id)} 
                  variant="ghost" 
                  size="icon" 
                  className={cn("text-slate-600 hover:text-primary", activeCommentPost === post.id && "text-primary")}
                >
                  <MessageCircle className="h-7 w-7" />
                </Button>
                <span className="font-black text-sm">{post.commentsCount || 0}</span>
              </div>
              <Button onClick={() => handleShare(post)} variant="ghost" size="icon" className="text-slate-600 ml-auto hover:bg-slate-50">
                <Share2 className="h-7 w-7" />
              </Button>
              {post.type !== 'text' && (
                <Button onClick={() => handleDownload(post)} variant="ghost" size="icon" className="text-slate-400 hover:text-primary">
                  <Download className="h-6 w-6" />
                </Button>
              )}
            </div>
            {post.type !== 'text' && (
              <div className="text-base leading-relaxed text-slate-800 font-medium">
                <span className="font-black mr-2 text-primary">{post.creatorName}</span>
                {post.description}
              </div>
            )}
            {activeCommentPost === post.id && (
              <div className="w-full mt-4 border-t pt-4">
                <CommentSection postId={post.id} />
              </div>
            )}
          </CardFooter>
        </Card>
      ))}

      <AdBanner />
    </div>
  );
}
