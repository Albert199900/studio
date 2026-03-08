'use client';

import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, doc } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Settings, Loader2, User as UserIcon, Grid, List } from 'lucide-react';
import { CreatePostDialog } from '@/components/create-post-dialog';
import { Post } from '@/lib/types';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function ProfilePage() {
  const { user: authUser, loading: authLoading } = useUser();
  const db = useFirestore();

  const profileRef = useMemoFirebase(() => {
    if (!db || !authUser) return null;
    return doc(db, 'user_profiles', authUser.uid);
  }, [db, authUser]);
  const { data: profile } = useDoc<any>(profileRef);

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
    return <div className="flex h-[60vh] items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;
  }

  if (!authUser) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-6 text-center">
        <h2 className="text-2xl font-black uppercase italic text-slate-900">Hujaingia Bado</h2>
        <Button asChild className="rounded-full px-12 font-black shadow-xl h-14 bg-primary"><Link href="/login">Ingia Sasa</Link></Button>
      </div>
    );
  }

  const displayName = profile?.displayName || authUser.displayName || 'Mtumiaji';
  const photoURL = profile?.profilePictureUrl || authUser.photoURL || `https://picsum.photos/seed/${authUser.uid}/200/200`;

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto pb-24">
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8 border-b pb-12 pt-6">
        <Avatar className="h-40 w-40 border-4 border-white shadow-2xl rounded-[3rem]">
          <AvatarImage src={photoURL} className="object-cover" />
          <AvatarFallback className="text-4xl font-black bg-primary/10 text-primary rounded-[3rem]">{displayName[0]}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col gap-5 flex-1 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <h1 className="text-4xl font-black italic uppercase tracking-tighter text-slate-900">{displayName}</h1>
            <div className="flex gap-2">
              <Button asChild size="sm" variant="outline" className="rounded-full font-black border-2"><Link href="/settings/payments"><Settings className="mr-2 h-4 w-4" /> Edit</Link></Button>
              <CreatePostDialog />
            </div>
          </div>
          <div className="flex justify-center md:justify-start gap-10 text-sm font-black text-slate-400 uppercase tracking-widest">
            <div className="flex flex-col items-center md:items-start">
              <span className="text-primary text-2xl leading-none">{userPosts?.length || 0}</span>
              <span className="text-[10px]">Posts</span>
            </div>
            <div className="flex flex-col items-center md:items-start border-l pl-10">
              <span className="text-primary text-2xl leading-none">{profile?.followersCount || 0}</span>
              <span className="text-[10px]">Followers</span>
            </div>
            <div className="flex flex-col items-center md:items-start border-l pl-10">
              <span className="text-primary text-2xl leading-none">{profile?.followingCount || 0}</span>
              <span className="text-[10px]">Following</span>
            </div>
          </div>
          <p className="text-slate-600 italic font-bold text-sm bg-slate-50 p-4 rounded-2xl">{profile?.bio || "Karibu WSendy!"}</p>
        </div>
      </div>

      <Tabs defaultValue="grid" className="w-full">
        <div className="flex justify-center mb-8">
          <TabsList className="bg-slate-100 p-1.5 rounded-full h-16">
            <TabsTrigger value="grid" className="rounded-full px-12 font-black gap-2">Grid</TabsTrigger>
            <TabsTrigger value="list" className="rounded-full px-12 font-black gap-2">Orodha</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="grid" className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {userPosts?.map(post => (
            <div key={post.id} className="aspect-square bg-slate-100 overflow-hidden rounded-[2rem] shadow-md border-4 border-white flex items-center justify-center">
              {post.type === 'image' && post.url && post.url.trim() !== "" ? (
                <img src={post.url} className="w-full h-full object-cover" alt={post.description} />
              ) : post.type === 'video' && post.url && post.url.trim() !== "" ? (
                <video src={post.url} className="w-full h-full object-cover" controls playsInline />
              ) : (
                <div className={cn(
                  "w-full h-full p-4 flex items-center justify-center text-center text-white font-black italic text-[10px] leading-tight",
                  post.backgroundColor || "bg-primary"
                )}>
                  {post.description}
                </div>
              )}
            </div>
          ))}
          {(!userPosts || userPosts.length === 0) && (
            <div className="col-span-full py-20 text-center text-slate-400 font-black italic uppercase tracking-widest border-4 border-dashed rounded-[3rem] border-slate-100">
              Hakuna maudhui bado
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}