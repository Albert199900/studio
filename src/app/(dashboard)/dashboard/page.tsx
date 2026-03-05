'use client';

import { useMemoFirebase, useCollection, useFirestore, useUser } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Heart, MessageCircle, Share2, Loader2, LogIn, PlayCircle, Star, Download, CloudSun } from 'lucide-react';
import Link from 'next/link';
import { Post } from '@/lib/types';
import { useEffect, useState } from 'react';
import { AdBanner } from '@/components/ad-banner';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { likePostAction } from '@/app/actions';
import { CommentSection } from '@/components/comment-section';

export default function DashboardPage() {
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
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

  const handleShare = async (post: Post) => {
    const shareUrl = `${window.location.origin}/dashboard?post=${post.id}`;
    const shareData = {
      title: 'WSendy - Angalia Kipaji Hiki!',
      text: `${post.creatorName} amechapisha: "${post.description}"\n\nTazama hapa WSendy:`,
      url: shareUrl,
    };

    try {
      if (navigator.share) {
        // navigator.share inahitaji user gesture na ruhusa za browser
        await navigator.share(shareData);
      } else {
        throw new Error('Native share not supported');
      }
    } catch (err) {
      // Fallback kwa desktop au browser inayozuia ruhusa (kama NotAllowedError)
      try {
        await navigator.clipboard.writeText(shareUrl);
        toast({ 
          title: "Link Imekopiwa!", 
          description: "Sasa unaweza kuituma kwa marafiki zako kwenye WhatsApp, Facebook, TikTok au Instagram." 
        });
      } catch (clipboardErr) {
        toast({ variant: 'destructive', title: "Hitilafu", description: "Imeshindwa kukopi link." });
      }
    }
  };

  const handleDownload = (post: Post) => {
    if (!post.url) {
      toast({ title: "Hitilafu", description: "Maudhui haya hayawezi kupakuliwa." });
      return;
    }
    
    toast({ title: "Upakuaji Unaanza", description: "Maudhui yanapakuliwa kwenye kifaa chako..." });

    fetch(post.url)
      .then(resp => resp.blob())
      .then(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        const extension = post.type === 'video' ? 'mp4' : 'jpg';
        a.download = `wsendy-${post.id}.${extension}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
      })
      .catch(() => {
        toast({ variant: 'destructive', title: 'Upakuaji Umefeli', description: 'Jaribu tena baadae.' });
      });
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
           <h1 className="text-4xl font-black text-primary tracking-tighter italic uppercase">WSendy Feed</h1>
           <div className="flex items-center gap-2 text-[10px] text-slate-500 uppercase font-bold tracking-widest">
             <span>Kabonge G&S</span>
             <span className="text-accent flex items-center gap-1 bg-accent/5 px-2 py-0.5 rounded-full">
               <CloudSun className="h-3 w-3" /> {weather.temp} {weather.status}
             </span>
           </div>
        </div>
        <div className="flex gap-2">
          <Button asChild size="sm" variant="outline" className="rounded-full border-primary border-2 text-primary font-black hidden md:flex shadow-md">
            <Link href="/download"><Download className="h-4 w-4 mr-1" /> APK</Link>
          </Button>
          {!user && (
            <Button asChild size="sm" variant="default" className="gap-2 shadow-2xl bg-primary rounded-full px-6 font-black animate-bounce">
              <Link href="/login"><LogIn className="h-4 w-4" /> Ingia</Link>
            </Button>
          )}
        </div>
      </div>

      {!user && (
        <Card className="bg-gradient-to-br from-primary via-primary/90 to-accent border-none p-10 text-center rounded-[3rem] shadow-2xl mb-6 relative overflow-hidden group">
          <Star className="h-16 w-16 text-yellow-400 mx-auto mb-6 animate-spin-slow" />
          <h2 className="text-3xl font-black text-white mb-3 tracking-tight">Karibu WSendy!</h2>
          <p className="text-sm text-white/90 mb-8 font-bold leading-relaxed max-w-sm mx-auto">
            Tazama vipaji vya Tanzania hapa bure kwenye mitandao yote. Kujiunga na kuanza kuposti, pakua app sasa!
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Button asChild size="lg" className="rounded-2xl px-10 shadow-2xl bg-white text-primary hover:bg-slate-100 font-black text-lg h-16">
              <Link href="/register">Jisajili Bure</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-2xl px-10 border-2 bg-transparent text-white border-white hover:bg-white/10 font-black text-lg h-16">
              <Link href="/download">Pakua APK</Link>
            </Button>
          </div>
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
                Muundaji • {new Date(post.timestamp).toLocaleDateString()}
              </span>
            </div>
            {post.type !== 'text' && (
              <Button onClick={() => handleDownload(post)} variant="ghost" size="icon" className="ml-auto rounded-full text-slate-400 hover:text-primary">
                <Download className="h-5 w-5" />
              </Button>
            )}
          </CardHeader>
          <CardContent className={cn(
            "p-0 relative aspect-[4/5] flex items-center justify-center",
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
                autoPlay={false}
                muted
                className="w-full h-full object-cover"
              />
            )}
          </CardContent>
          <CardFooter className="flex flex-col items-start p-8 gap-5">
            <div className="flex items-center gap-6 w-full">
              <div className="flex items-center gap-2">
                <Button onClick={() => handleLike(post.id)} variant="ghost" size="icon" className="text-slate-600 hover:text-red-500 hover:bg-red-50 transition-all">
                  <Heart className={cn("h-7 w-7", post.likesCount > 0 && "fill-red-500 text-red-500")} />
                </Button>
                <span className="font-black text-sm">{post.likesCount || 0}</span>
              </div>
              <div className="flex items-center gap-2">
                <Button 
                  onClick={() => setActiveCommentPost(activeCommentPost === post.id ? null : post.id)} 
                  variant="ghost" 
                  size="icon" 
                  className={cn("text-slate-600 hover:text-primary hover:bg-primary/5 transition-all", activeCommentPost === post.id && "text-primary bg-primary/5")}
                >
                  <MessageCircle className="h-7 w-7" />
                </Button>
                <span className="font-black text-sm">{post.commentsCount || 0}</span>
              </div>
              <Button onClick={() => handleShare(post)} variant="ghost" size="icon" className="text-slate-600 ml-auto hover:bg-slate-50">
                <Share2 className="h-7 w-7" />
              </Button>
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

      {(!posts || posts.length === 0) && !isLoading && (
        <Card className="p-16 text-center text-muted-foreground border-dashed border-2 rounded-[3rem] bg-slate-50">
          <PlayCircle className="h-16 w-16 mx-auto mb-4 opacity-10" />
          <p className="font-black">Hakuna posts zozote kwa sasa. Kuwa wa kwanza!</p>
        </Card>
      )}
    </div>
  );
}