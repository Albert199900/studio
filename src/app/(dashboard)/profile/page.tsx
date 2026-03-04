
'use client';

import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, doc } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Settings, Plus, Grid, List, Wallet, Landmark, Loader2, PlayCircle, Heart } from 'lucide-react';
import { CreatePostDialog } from '@/components/create-post-dialog';
import { Post } from '@/lib/types';
import Link from 'next/link';

export default function ProfilePage() {
  const { user: authUser, loading: authLoading } = useUser();
  const db = useFirestore();

  // Fetch real profile data from Firestore
  const profileRef = useMemoFirebase(() => {
    if (!db || !authUser) return null;
    return doc(db, 'user_profiles', authUser.uid);
  }, [db, authUser]);
  const { data: profile } = useDoc<any>(profileRef);

  // Fetch real user posts from Firestore
  const userPostsQuery = useMemoFirebase(() => {
    if (!db || !authUser) return null;
    return query(
      collection(db, 'posts'),
      where('creatorId', '==', authUser.uid),
      orderBy('timestamp', 'desc')
    );
  }, [db, authUser]);
  const { data: userPosts, isLoading: postsLoading } = useCollection<Post>(userPostsQuery);

  if (authLoading || (authUser && postsLoading)) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!authUser) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-6 text-center px-6">
        <div className="p-6 bg-primary/10 rounded-[3rem]">
          <Loader2 className="h-16 w-16 text-primary/20" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black italic uppercase tracking-tighter">Hujaingia Bado</h2>
          <p className="text-slate-500 font-bold max-w-xs">Tafadhali ingia ili uweze kuona na kusimamia wasifu wako wa WSendy.</p>
        </div>
        <Button asChild size="lg" className="rounded-full px-12 font-black shadow-xl">
          <Link href="/login">Ingia Sasa</Link>
        </Button>
      </div>
    );
  }

  const displayName = profile?.displayName || authUser.displayName || 'Mtumiaji';
  const photoURL = profile?.profilePictureUrl || authUser.photoURL || `https://picsum.photos/seed/${authUser.uid}/200/200`;

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto pb-24">
      {/* Profile Header */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8 border-b border-slate-100 pb-10 pt-4">
        <div className="relative">
          <Avatar className="h-36 w-36 border-4 border-white shadow-2xl rounded-[3rem]">
            <AvatarImage src={photoURL} alt={displayName} data-ai-hint="person portrait" className="object-cover" />
            <AvatarFallback className="text-3xl font-black bg-primary/10 text-primary rounded-[3rem]">{displayName[0]}</AvatarFallback>
          </Avatar>
          <div className="absolute -bottom-2 -right-2 bg-green-500 h-6 w-6 rounded-full border-4 border-white shadow-md"></div>
        </div>
        
        <div className="flex flex-col gap-4 flex-1 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <h1 className="text-4xl font-black italic uppercase tracking-tighter text-slate-900 leading-none">
              {displayName}
            </h1>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="rounded-full font-black border-2 h-10 px-6">
                <Settings className="mr-2 h-4 w-4" /> Edit
              </Button>
              <CreatePostDialog />
            </div>
          </div>
          
          <div className="flex justify-center md:justify-start gap-8 text-sm font-black text-slate-400 uppercase tracking-widest">
            <div className="flex flex-col items-center md:items-start">
              <span className="text-primary text-xl leading-none mb-1">{userPosts?.length || 0}</span>
              <span className="text-[10px]">Posts</span>
            </div>
            <div className="flex flex-col items-center md:items-start border-l border-slate-100 pl-8">
              <span className="text-primary text-xl leading-none mb-1">250</span>
              <span className="text-[10px]">Marafiki</span>
            </div>
            <div className="flex flex-col items-center md:items-start border-l border-slate-100 pl-8">
              <span className="text-primary text-xl leading-none mb-1">1.2k</span>
              <span className="text-[10px]">Views</span>
            </div>
          </div>
          
          <p className="text-slate-600 max-w-md italic font-bold leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
            "{profile?.bio || "Mimi ni muundaji wa maudhui hapa WSendy. Karibu kuona kazi zangu!"}"
          </p>
        </div>
      </div>

      {/* Wallet / Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="rounded-[2.5rem] border-none shadow-2xl bg-white group overflow-hidden relative">
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <Wallet className="h-20 w-20 text-primary" />
          </div>
          <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
            <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Mapato Yangu (Earnings)</CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-4xl font-black text-slate-900">TSh 0</div>
            <p className="text-[10px] font-bold text-primary mt-1 uppercase tracking-widest">Fedha inayoweza kutolewa</p>
            <Button size="lg" className="mt-6 w-full rounded-2xl font-black h-14 shadow-lg bg-primary/5 text-primary hover:bg-primary/10 border-none" variant="ghost" disabled>
              <Landmark className="mr-2 h-5 w-5" /> Omba Kutoa (Withdraw)
            </Button>
          </CardContent>
        </Card>
        
        <Card className="rounded-[2.5rem] border-none shadow-2xl bg-white group overflow-hidden relative">
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <Plus className="h-20 w-20 text-accent" />
          </div>
          <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
            <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Michango ya Mashabiki</CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-4xl font-black text-slate-900">0</div>
            <p className="text-[10px] font-bold text-accent mt-1 uppercase tracking-widest">Watu waliokuchangia leo</p>
            <Button size="lg" className="mt-6 w-full rounded-2xl font-black h-14 shadow-lg border-2 border-accent/20 text-accent hover:bg-accent/5" variant="outline" disabled>
               Ripoti ya Mapato
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Content Tabs */}
      <Tabs defaultValue="grid" className="w-full">
        <div className="flex justify-center mb-8">
          <TabsList className="bg-slate-100/50 p-1.5 rounded-[2rem] h-16 border border-slate-100">
            <TabsTrigger value="grid" className="rounded-[1.5rem] px-12 font-black gap-3 text-sm data-[state=active]:bg-white data-[state=active]:shadow-xl data-[state=active]:text-primary transition-all">
              <Grid className="h-5 w-5" /> Picha & Video
            </TabsTrigger>
            <TabsTrigger value="list" className="rounded-[1.5rem] px-12 font-black gap-3 text-sm data-[state=active]:bg-white data-[state=active]:shadow-xl data-[state=active]:text-primary transition-all">
              <List className="h-5 w-5" /> Orodha
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="grid" className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {userPosts && userPosts.length > 0 ? (
            userPosts.map(post => (
              <div key={post.id} className="aspect-square bg-slate-50 overflow-hidden group relative rounded-[2.5rem] shadow-md border-4 border-white hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-1">
                {post.type === 'image' ? (
                  <img src={post.url} alt={post.description} className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-700" />
                ) : (
                  <div className="w-full h-full relative">
                    <video src={post.url} className="w-full h-full object-cover" muted />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/30 transition-colors">
                      <PlayCircle className="h-14 w-14 text-white/90 drop-shadow-2xl" />
                    </div>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center text-white p-6 text-center">
                   <div className="flex items-center gap-6 mb-3">
                      <div className="flex items-center gap-1.5">
                        <Heart className="h-5 w-5 text-red-500 fill-red-500" />
                        <span className="font-black text-lg">{post.likesCount || 0}</span>
                      </div>
                   </div>
                   <p className="text-[11px] line-clamp-3 font-bold italic leading-relaxed">{post.description}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-24 text-center flex flex-col items-center gap-6 bg-white rounded-[4rem] shadow-inner border-4 border-dashed border-slate-100">
               <div className="p-8 bg-slate-50 rounded-full">
                 <Grid className="h-16 w-16 text-slate-200" />
               </div>
               <div className="space-y-2">
                 <p className="font-black text-xl text-slate-400 italic">Hujachapisha Kipaji Bado</p>
                 <p className="text-xs text-slate-400 font-bold max-w-xs mx-auto">Anza leo kwa kuweka picha au video ili dunia ikuone!</p>
               </div>
               <CreatePostDialog />
            </div>
          )}
        </TabsContent>

        <TabsContent value="list" className="space-y-6">
           {userPosts && userPosts.length > 0 ? (
             userPosts.map(post => (
               <Card key={post.id} className="rounded-[2.5rem] border-none shadow-xl overflow-hidden bg-white hover:shadow-2xl transition-all border-l-8 border-l-primary/10">
                 <div className="flex gap-6 p-6 items-center">
                    <div className="h-24 w-24 rounded-[1.5rem] overflow-hidden bg-slate-100 shrink-0 shadow-inner">
                       {post.type === 'image' ? (
                         <img src={post.url} className="w-full h-full object-cover" alt="Post preview" />
                       ) : (
                         <div className="w-full h-full relative bg-black flex items-center justify-center">
                            <video src={post.url} className="w-full h-full object-cover opacity-60" muted />
                            <PlayCircle className="absolute h-8 w-8 text-white" />
                         </div>
                       )}
                    </div>
                    <div className="flex-1 overflow-hidden space-y-2">
                       <p className="font-black text-slate-900 text-lg leading-tight truncate">{post.description}</p>
                       <div className="flex items-center gap-4">
                          <span className="text-[10px] font-black text-primary bg-primary/5 px-4 py-1.5 rounded-full uppercase tracking-widest border border-primary/10">
                            {new Date(post.timestamp).toLocaleDateString()}
                          </span>
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            {post.type === 'video' ? '🎬 Video' : '📸 Picha'}
                          </span>
                       </div>
                    </div>
                    <Button variant="ghost" size="icon" className="rounded-full h-12 w-12 hover:bg-slate-50">
                       <Settings className="h-5 w-5 text-slate-400" />
                    </Button>
                 </div>
               </Card>
             ))
           ) : (
             <div className="py-24 text-center bg-white rounded-[4rem] border-2 border-dashed border-slate-100">
                <p className="text-slate-300 font-black italic">Orodha yako ni tupu kwa sasa.</p>
             </div>
           )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
