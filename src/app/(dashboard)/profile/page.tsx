
'use client';

import { mockCurrentUser, mockPosts } from '@/lib/data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Settings, Plus, Grid, List } from 'lucide-react';

export default function ProfilePage() {
  const userPosts = mockPosts.filter(p => p.creatorId === mockCurrentUser.id);

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8 border-b pb-8">
        <Avatar className="h-32 w-32 border-4 border-primary">
          <AvatarImage src={mockCurrentUser.avatarUrl} alt={mockCurrentUser.name} data-ai-hint="person portrait" />
          <AvatarFallback>{mockCurrentUser.name[0]}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col gap-4 flex-1 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <h1 className="text-3xl font-bold">{mockCurrentUser.name}</h1>
            <div className="flex gap-2">
              <Button size="sm" variant="outline">
                <Settings className="mr-2 h-4 w-4" /> Badilisha Wasifu
              </Button>
              <Button size="sm">
                <Plus className="mr-2 h-4 w-4" /> Weka Maudhui
              </Button>
            </div>
          </div>
          <div className="flex justify-center md:justify-start gap-6 text-sm">
            <span><strong>{userPosts.length}</strong> Posts</span>
            <span><strong>250</strong> Marafiki</span>
            <span><strong>1.2k</strong> Watazamaji</span>
          </div>
          <p className="text-muted-foreground max-w-md">{mockCurrentUser.bio}</p>
        </div>
      </div>

      <Tabs defaultValue="grid" className="w-full">
        <div className="flex justify-center mb-4">
          <TabsList>
            <TabsTrigger value="grid"><Grid className="h-4 w-4" /></TabsTrigger>
            <TabsTrigger value="list"><List className="h-4 w-4" /></TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="grid" className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {userPosts.map(post => (
            <div key={post.id} className="aspect-square bg-muted overflow-hidden group relative">
              <img src={post.url} alt={post.description} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                 <span className="flex items-center gap-1 font-bold">❤️ {post.likesCount}</span>
              </div>
            </div>
          ))}
        </TabsContent>
        <TabsContent value="list">
          <div className="flex flex-col gap-4">
             <p className="text-center text-muted-foreground">Muonekano wa orodha unakuja hivi karibuni...</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
