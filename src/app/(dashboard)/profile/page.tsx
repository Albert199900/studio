'use client';

import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, doc } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Settings, Plus, Grid, List, Wallet, Landmark, Loader2, PlayCircle, Heart, User as UserIcon } from 'lucide-react';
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
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!authUser) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-6 text-center px-6">
        <div className="p-8 bg-primary/5 rounded-[3rem]">
          <UserIcon className="h-16 w-16 text-primary/20" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black italic uppercase tracking-tighter">Hujaingia Bado</h2>
          <p className="text-slate-500 font-bold max-w-xs">Tafadhali ingia ili kuona wasifu wako.</p>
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
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8 border-b border-slate-100 pb-12 pt-6">
        <div className="relative">
          <Avatar className="h-40 w-40 border-4 border-white shadow-2xl rounded-[3rem]">
            <AvatarImage src={photoURL} alt={displayName} className="object-cover" />
            <AvatarFallback className="text-4xl font-black bg-primary/10 text-primary rounded-[3rem]">{displayName[0]}</AvatarFallback>
          </Avatar>
          <div className="absolute -bottom-2 -right-2 bg-green-500 h-6 w-6 rounded-full border-4 border-white shadow-md"></div>
        </div>
        
        <div className="flex flex-col gap-5 flex-1 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <h1 className="text-4xl font-black italic uppercase tracking-tighter text-slate-900 leading-none">
              {displayName}
            </h1>
            <div className="flex gap-2">
              <Button asChild size="sm" variant="outline" className="rounded-full font-black border-2 h-10 px-6 hover:bg-slate-50">
                <Link href="/settings/payments"><Settings className="mr-2 h-4 w-4" /> Edit</Link>
              </Button>
              <CreatePostDialog />
            </div>
          </div>
          
          <div className="flex justify-center md:justify-start gap-10 text-sm font-black text-slate-400 uppercase tracking-widest">
            <div className="flex flex-col items-center md:items-start">
              <span className="text-primary text-2xl leading-none mb-1">{userPosts?.length || 0}</span>
              <span className="text-[10px]">Posts</span>
            </div>
            <div className="flex flex-col items-center md:items-start border-l border-slate-100 pl-10">
              <span className="text-primary text-2xl leading-none mb-1">250</span>
              <span className="text-[10px]">Friends</span>
            </div>
            <div className="flex flex-col items-center md:items-start border-l border-slate-100 pl-10">
              <span className="text-primary text-2xl leading-none mb-1">1.2k</span>
              <span className="text-[10px]">Views</span>
            </div>
          </div>
          
          <div className="bg-slate-50 p-5 rounded-[2rem] border border-slate-100 shadow-sm">
             <p className="text-slate-600 italic font-bold leading-relaxed text-sm">
               "{profile?.bio || "Karibu kuona vipaji vyangu hapa WSendy. Like na comment kazi zangu!"}"
             </p>
          </div>
        </div>
      </div>

      {/* Wallet Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="rounded-[2.5rem] border-none shadow-xl bg-white group overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Mapato (Earnings)</CardTitle>
            <Wallet className="h-5 w-5 text-primary opacity-20" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-slate-900 leading-none">TSh 0</div>
            <p className="text-[10px] font-bold text-primary mt-2 uppercase tracking-widest">Inaweza kutolewa</p>
            <Button asChild size="lg" className="mt-6 w-full rounded-2xl font-black h-14 bg-primary/5 text-primary hover:bg-primary/10 border-none" variant="ghost">
              <Link href="/settings/payments"><Landmark className="mr-2 h-5 w-5" /> Omba Kutoa</Link>
            </Button>
          </CardContent>
        </Card>
        
        <Card className="rounded-[2.5rem] border-none shadow-xl bg-white group overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Support Leo</CardTitle>
            <Heart className="h-5 w-5 text-red-500 opacity-20" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-slate-900 leading-none">0</div>
            <p className="text-[10px] font-bold text-red-500 mt-2 uppercase tracking-widest">Watu waliochangia</p>
            <Button size="lg" className="mt-6 w-full rounded-2xl font-black h-14 border-2 border-red-500/10 text-red-500 hover:bg-red-50" variant="outline" disabled>
               Ripoti ya Support
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Content Tabs */}
      <Tabs defaultValue="grid" className="w-full">
        <div className="flex justify-center mb-8">
          <TabsList className="bg-slate-100/50 p-1.5 rounded-full h-16 border border-slate-100">
            <TabsTrigger value="grid" className="rounded-full px-12 font-black gap-3 text-xs data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-primary">
              <Grid className="h-4 w-4" /> Grid
            </TabsTrigger>
            <TabsTrigger value="list" className="rounded-full px-12 font-black gap-3 text-xs data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-primary">
              <List className="h-4 w-4" /> Orodha
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="grid" className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {userPosts && userPosts.length > 0 ? (
            userPosts.map(post => (
              <div key={post.id} className="aspect-square bg-slate-100 overflow-hidden group relative rounded-[2.5rem] shadow-md border-4 border-white hover:shadow-2xl transition-all duration-500">
                {post.type === 'image' ? (
                  <img src={post.url} alt={post.description} className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-700" />
                ) : (
                  <div className="w-full h-full relative">
                    <video src={post.url} className="w-full h-full object-cover" muted />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/30">
                      <PlayCircle className="h-14 w-14 text-white/90 drop-shadow-2xl" />
                    </div>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-end p-6 text-white">
                   <div className="flex items-center gap-1.5 mb-2">
                      <Heart className="h-4 w-4 text-red-500 fill-red-500" />
                      <span className="font-black text-sm">{post.likesCount || 0}</span>
                   </div>
                   <p className="text-[10px] line-clamp-2 font-bold italic text-center leading-tight">{post.description}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-24 text-center bg-white rounded-[4rem] border-4 border-dashed border-slate-100 flex flex-col items-center gap-6">
               <div className="p-8 bg-slate-50 rounded-full">
                 <Grid className="h-16 w-16 text-slate-200" />
               </div>
               <p className="font-black text-xl text-slate-400 italic">Hujachapisha Kipaji Bado</p>
               <CreatePostDialog />
            </div>
          )}
        </TabsContent>

        <TabsContent value="list" className="space-y-6">
           {userPosts?.map(post => (
             <Card key={post.id} className="rounded-[2.5rem] border-none shadow-lg overflow-hidden bg-white hover:shadow-xl transition-all">
               <div className="flex gap-6 p-6 items-center">
                  <div className="h-24 w-24 rounded-[1.5rem] overflow-hidden bg-slate-100 shrink-0">
                     {post.type === 'image' ? (
                       <img src={post.url} className="w-full h-full object-cover" alt="Post preview" />
                     ) : (
                       <div className="w-full h-full relative bg-black flex items-center justify-center">
                          <video src={post.url} className="w-full h-full object-cover opacity-60" muted />
                          <PlayCircle className="absolute h-8 w-8 text-white" />
                       </div>
                     )}
                  </div>
                  <div className="flex-1 overflow-hidden">
                     <p className="font-black text-slate-900 text-lg leading-tight truncate">{post.description}</p>
                     <div className="flex items-center gap-4 mt-2">
                        <span className="text-[10px] font-black text-primary bg-primary/5 px-4 py-1.5 rounded-full uppercase tracking-widest">
                          {new Date(post.timestamp).toLocaleDateString()}
                        </span>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          {post.type === 'video' ? '🎬 Video' : '📸 Picha'}
                        </span>
                     </div>
                  </div>
               </div>
             </Card>
           ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
