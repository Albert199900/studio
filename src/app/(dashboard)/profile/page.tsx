'use client';

import { mockCurrentUser, mockPosts } from '@/lib/data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Settings, Plus, Grid, List, Wallet, Landmark } from 'lucide-react';
import { CreatePostDialog } from '@/components/create-post-dialog';

export default function ProfilePage() {
  const userPosts = mockPosts.filter(p => p.creatorId === mockCurrentUser.id);

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8 border-b pb-8">
        <Avatar className="h-32 w-32 border-4 border-primary shadow-xl">
          <AvatarImage src={mockCurrentUser.avatarUrl} alt={mockCurrentUser.name} data-ai-hint="person portrait" />
          <AvatarFallback>{mockCurrentUser.name[0]}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col gap-4 flex-1 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <h1 className="text-3xl font-bold">{mockCurrentUser.name}</h1>
            <div className="flex gap-2">
              <Button size="sm" variant="outline">
                <Settings className="mr-2 h-4 w-4" /> Edit
              </Button>
              <CreatePostDialog />
            </div>
          </div>
          <div className="flex justify-center md:justify-start gap-6 text-sm">
            <span><strong>{userPosts.length}</strong> Posts</span>
            <span><strong>250</strong> Marafiki</span>
            <span><strong>1.2k</strong> Watazamaji</span>
          </div>
          <p className="text-muted-foreground max-w-md italic">"{mockCurrentUser.bio}"</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-primary/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Mapato Yangu (Earnings)</CardTitle>
            <Wallet className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">TSh 125,000</div>
            <p className="text-xs text-muted-foreground mt-1">Fedha zinazoweza kutolewa</p>
            <Button size="sm" className="mt-4 w-full" variant="secondary">
              <Landmark className="mr-2 h-4 w-4" /> Omba Kutoa (Withdraw)
            </Button>
          </CardContent>
        </Card>
        
        <Card className="bg-accent/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Michango ya Mashabiki</CardTitle>
            <Plus className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">128</div>
            <p className="text-xs text-muted-foreground mt-1">Watu waliokuchangia mwezi huu</p>
            <Button size="sm" className="mt-4 w-full" variant="outline">Angalia Ripoti</Button>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="grid" className="w-full">
        <div className="flex justify-center mb-4 border-b">
          <TabsList className="bg-transparent">
            <TabsTrigger value="grid" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-8">
              <Grid className="h-4 w-4 mr-2" /> Posts
            </TabsTrigger>
            <TabsTrigger value="list" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-8">
              <List className="h-4 w-4 mr-2" /> List View
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="grid" className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {userPosts.map(post => (
            <div key={post.id} className="aspect-square bg-muted overflow-hidden group relative rounded-md shadow-sm">
              <img src={post.url} alt={post.description} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                 <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1 font-bold">❤️ {post.likesCount}</span>
                    <span className="flex items-center gap-1 font-bold">💬 12</span>
                 </div>
              </div>
            </div>
          ))}
        </TabsContent>
        <TabsContent value="list">
          <div className="flex flex-col gap-4 py-8 items-center text-muted-foreground">
             <List className="h-12 w-12 opacity-20" />
             <p>Muonekano wa orodha unakuja hivi karibuni...</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
