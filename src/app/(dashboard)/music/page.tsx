'use client';

import { useMemoFirebase, useCollection, useFirestore } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlayCircle, Music, Star, Volume2, Headphones, Radio, Loader2 } from 'lucide-react';
import { Post } from '@/lib/types';
import { AdBanner } from '@/components/ad-banner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function MusicPage() {
  const db = useFirestore();

  const musicPostsQuery = useMemoFirebase(() => {
    if (!db) return null;
    // Tunatafuta video na picha ambazo mara nyingi ni za muziki au talanta za sauti
    return query(
      collection(db, 'posts'),
      where('type', 'in', ['video', 'image']),
      orderBy('timestamp', 'desc')
    );
  }, [db]);

  const { data: posts, isLoading } = useCollection<Post>(musicPostsQuery);

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto py-4">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-primary">WSendy Music</h1>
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
          <Card key={post.id} className="rounded-[2rem] border-none shadow-xl bg-white overflow-hidden group hover:shadow-2xl transition-all">
            <div className="relative aspect-square bg-slate-100">
               {post.type === 'video' ? (
                 <video src={post.url} className="w-full h-full object-cover" muted />
               ) : (
                 <img src={post.url} alt={post.description} className="w-full h-full object-cover" />
               )}
               <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                  <PlayCircle className="h-16 w-16 text-white drop-shadow-2xl opacity-80 group-hover:opacity-100 transition-all scale-90 group-hover:scale-110" />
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

        {!posts || posts.length === 0 && (
          <div className="col-span-full py-20 text-center bg-white rounded-[3rem] border-4 border-dashed border-slate-100">
             <Music className="h-16 w-16 mx-auto mb-4 text-slate-200" />
             <p className="font-black text-slate-400 italic">Bado hakuna muziki uliopostiwa. Kuwa wa kwanza!</p>
          </div>
        )}
      </div>

      <AdBanner />
    </div>
  );
}
