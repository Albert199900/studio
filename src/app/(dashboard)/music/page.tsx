'use client';

import { useMemoFirebase, useCollection, useFirestore } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlayCircle, Music, Star, Volume2, Headphones, Radio, Loader2, PauseCircle, SkipForward, SkipBack, X } from 'lucide-react';
import { Post } from '@/lib/types';
import { AdBanner } from '@/components/ad-banner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

export default function MusicPage() {
  const db = useFirestore();
  const [playingPost, setPlayingPost] = useState<Post | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | HTMLVideoElement | null>(null);

  const musicPostsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(
      collection(db, 'posts'),
      where('type', 'in', ['video', 'image']),
      orderBy('timestamp', 'desc')
    );
  }, [db]);

  const { data: posts, isLoading } = useCollection<Post>(musicPostsQuery);

  const handlePlay = (post: Post) => {
    if (!post.url || post.url.trim() === "") return;
    if (playingPost?.id === post.id) {
      setIsPlaying(!isPlaying);
    } else {
      setPlayingPost(post);
      setIsPlaying(true);
    }
  };

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, playingPost]);

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto py-4 pb-32">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-primary">WSendy Muziki</h1>
        <p className="text-muted-foreground font-bold text-sm">Sikiliza vipaji vya sauti na muziki kutoka Tanzania nzima.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="md:col-span-2 lg:col-span-3 bg-gradient-to-br from-primary to-accent border-none rounded-[3rem] p-10 shadow-2xl overflow-hidden relative group">
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
             <div className="bg-white/20 p-8 rounded-[2.5rem] backdrop-blur-xl border border-white/20 shadow-2xl animate-pulse">
                <Headphones className="h-24 w-24 text-white" />
             </div>
             <div className="space-y-4 text-center md:text-left">
                <h2 className="text-4xl font-black text-white italic uppercase tracking-tight">Kanda ya Muziki</h2>
                <p className="text-white/80 font-bold max-w-md">Kila video ya kipaji hapa ni burudani tosha. Gusa kucheza na kusupport wasanii wetu wa ndani.</p>
                <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                   <div className="bg-white/10 px-4 py-2 rounded-full text-[10px] font-black uppercase text-white tracking-widest border border-white/10 flex items-center gap-2">
                      <Radio className="h-3 w-3" /> Live Sasa
                   </div>
                   <div className="bg-white/10 px-4 py-2 rounded-full text-[10px] font-black uppercase text-white tracking-widest border border-white/10 flex items-center gap-2">
                      <Star className="h-3 w-3 text-yellow-400" /> Top Talents
                   </div>
                </div>
             </div>
          </div>
          <Music className="absolute -bottom-10 -right-10 h-64 w-64 text-white/5 rotate-12 group-hover:scale-110 transition-transform duration-1000" />
        </Card>

        {posts?.map((post) => (
          <Card key={post.id} 
            className={cn(
              "rounded-[2rem] border-none shadow-xl bg-white overflow-hidden group hover:shadow-2xl transition-all cursor-pointer",
              playingPost?.id === post.id && "ring-4 ring-primary ring-offset-4"
            )}
            onClick={() => handlePlay(post)}
          >
            <div className="relative aspect-square bg-slate-100">
               {post.type === 'video' && post.url && post.url.trim() !== "" ? (
                 <video src={post.url} className="w-full h-full object-cover" muted playsInline />
               ) : post.url && post.url.trim() !== "" ? (
                 <img src={post.url} alt={post.description} className="w-full h-full object-cover" />
               ) : (
                 <div className="w-full h-full bg-primary/10 flex items-center justify-center">
                    <Music className="h-12 w-12 text-primary/20" />
                 </div>
               )}
               <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                  {playingPost?.id === post.id && isPlaying ? (
                    <PauseCircle className="h-20 w-20 text-white drop-shadow-2xl" />
                  ) : (
                    <PlayCircle className="h-16 w-16 text-white drop-shadow-2xl opacity-80 group-hover:opacity-100 transition-all scale-90 group-hover:scale-110" />
                  )}
               </div>
               <div className="absolute top-4 left-4">
                  <span className="bg-primary px-3 py-1 rounded-full text-[9px] font-black text-white uppercase tracking-widest shadow-lg">
                    {post.type === 'video' ? '🎬 Music Video' : '📸 Cover Art'}
                  </span>
               </div>
            </div>
            <CardHeader className="p-6">
               <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10 border-2 border-primary/10">
                     <AvatarImage src={`https://picsum.photos/seed/${post.creatorId}/50/50`} />
                     <AvatarFallback>{post.creatorName[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                     <CardTitle className="text-base font-black text-slate-900 leading-none">{post.creatorName}</CardTitle>
                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Msanii wa WSendy</p>
                  </div>
               </div>
               <p className="text-xs font-bold text-slate-600 mt-4 line-clamp-2 italic leading-relaxed">
                 "{post.description}"
               </p>
            </CardHeader>
          </Card>
        ))}

        {(!posts || posts.length === 0) && !isLoading && (
          <div className="col-span-full py-20 text-center bg-white rounded-[3rem] border-4 border-dashed border-slate-100">
             <Music className="h-16 w-16 mx-auto mb-4 text-slate-200" />
             <p className="font-black text-slate-400 italic">Bado hakuna muziki uliopostiwa. Kuwa wa kwanza!</p>
          </div>
        )}
      </div>

      <AdBanner />

      {playingPost && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 w-[95%] max-w-2xl z-50 animate-in slide-in-from-bottom-10 duration-500">
          <Card className="bg-white/95 backdrop-blur-xl border-none shadow-[0_20px_60px_rgba(0,0,0,0.15)] rounded-[2.5rem] p-4 flex items-center gap-4 overflow-hidden relative">
            {playingPost.type === 'video' ? (
              <video ref={audioRef as any} src={playingPost.url} className="hidden" />
            ) : (
              <audio ref={audioRef as any} src={playingPost.url} className="hidden" />
            )}
            
            <div className="h-16 w-16 rounded-2xl bg-primary/10 overflow-hidden shrink-0 shadow-lg border-2 border-white">
              <img 
                src={playingPost.type === 'video' ? `https://picsum.photos/seed/${playingPost.id}/100/100` : (playingPost.url || '')} 
                className="h-full w-full object-cover" 
                alt="playing"
              />
            </div>
            
            <div className="flex flex-col flex-1 overflow-hidden">
              <p className="font-black text-slate-900 text-sm truncate uppercase tracking-tight">{playingPost.creatorName}</p>
              <p className="text-[10px] font-bold text-primary truncate italic uppercase tracking-widest">{playingPost.description}</p>
            </div>

            <div className="flex items-center gap-3 pr-2">
              <Button onClick={() => setIsPlaying(!isPlaying)} size="icon" className="h-14 w-14 rounded-full bg-primary shadow-xl hover:scale-105 transition-all">
                {isPlaying ? <PauseCircle className="h-8 w-8" /> : <PlayCircle className="h-8 w-8" />}
              </Button>
              <Button onClick={() => setPlayingPost(null)} variant="ghost" size="icon" className="rounded-full text-slate-300">
                <X className="h-5 w-5" />
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}