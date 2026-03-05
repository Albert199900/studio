'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { Radio, Users, StopCircle, Camera, MessageSquare, Heart, Share2, DollarSign, AlertCircle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useUser } from '@/firebase';
import Link from 'next/link';

export default function LivePage() {
  const { user } = useUser();
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLive, setIsLive] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [viewerCount, setViewerCount] = useState(0);

  const startLive = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setHasCameraPermission(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsLive(true);
      setViewerCount(Math.floor(Math.random() * 50) + 1);
      toast({
        title: "Uko Live sasa!",
        description: "Mashabiki wako wanaanza kuingia.",
      });
    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      toast({
        variant: 'destructive',
        title: 'Camera Access Denied',
        description: 'Tafadhali ruhusu kamera na mic kwenye kivinjari chako.',
      });
    }
  };

  const stopLive = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsLive(false);
    setViewerCount(0);
    toast({ title: "Live Imemalizika", description: "Asante kwa kuonyesha kipaji chako!" });
  };

  const handleShareLive = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    toast({
      title: "Live Link Imekopiwa!",
      description: "Tuma link hii kwa marafiki waje kukuona Live!",
    });
  };

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto py-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black italic uppercase tracking-tighter text-primary">Go Live</h1>
          <p className="text-muted-foreground font-bold text-sm">Onyesha dunia kipaji chako sasa hivi!</p>
        </div>
        <div className="flex items-center gap-3">
           <Button onClick={handleShareLive} variant="outline" className="rounded-full border-2 font-black">
              <Share2 className="mr-2 h-4 w-4" /> SHARE LIVE
           </Button>
           {isLive && (
            <Button onClick={stopLive} variant="destructive" className="rounded-full px-8 font-black shadow-xl animate-pulse">
              <StopCircle className="mr-2 h-5 w-5" /> MALIZA LIVE
            </Button>
           )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-black text-white relative overflow-hidden aspect-[16/9] flex items-center justify-center border-none shadow-[0_20px_50px_rgba(0,0,0,0.3)] rounded-[2.5rem]">
            <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
            
            {!isLive && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-10 p-8 text-center">
                <div className="p-6 bg-primary/20 rounded-full mb-6">
                  <Camera className="h-16 w-16 text-primary animate-pulse" />
                </div>
                <h3 className="text-2xl font-black mb-2 italic">Tayari kwa Ajili ya Mashabiki?</h3>
                <p className="text-slate-400 mb-8 max-w-xs font-bold">Kila mtu kwenye WSendy ataweza kukuona na kuchat nawe.</p>
                <Button onClick={startLive} size="lg" className="rounded-full bg-red-600 hover:bg-red-700 px-12 h-16 text-xl font-black shadow-2xl">
                  <Radio className="mr-2 h-6 w-6" />
                  ANZA LIVE SASA
                </Button>
              </div>
            )}

            {isLive && (
              <div className="absolute top-6 left-6 flex flex-wrap gap-3 z-20">
                <span className="bg-red-600 px-4 py-1.5 rounded-full text-xs font-black animate-pulse shadow-xl">LIVE</span>
                <span className="bg-black/60 backdrop-blur-md px-4 py-1.5 rounded-full text-xs flex items-center gap-2 font-black">
                  <Users className="h-4 w-4 text-primary" /> {viewerCount} Wanaona
                </span>
              </div>
            )}
            
            {isLive && (
              <div className="absolute bottom-6 right-6 z-20 flex flex-col gap-3">
                <Button asChild className="rounded-full bg-yellow-400 text-black hover:bg-yellow-500 font-black shadow-2xl">
                   <Link href="/donate">
                      <DollarSign className="mr-1 h-4 w-4" /> DONATE
                   </Link>
                </Button>
                <Button size="icon" variant="secondary" className="rounded-full h-12 w-12 shadow-2xl bg-white/20 backdrop-blur-md border-none ml-auto">
                  <Heart className="h-6 w-6 text-red-500 fill-red-500" />
                </Button>
              </div>
            )}
          </Card>

          {hasCameraPermission === false && (
            <Alert variant="destructive" className="rounded-2xl border-none shadow-xl bg-red-50">
              <AlertCircle className="h-5 w-5" />
              <AlertTitle className="font-black">Ruhusa Inahitajika</AlertTitle>
              <AlertDescription className="font-bold">
                Tafadhali ruhusu matumizi ya kamera na maikrofoni kwenye mipangilio ya simu/kivinjari chako.
              </AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-2 gap-4">
             <Card className="p-6 rounded-[2rem] border-none shadow-lg bg-white flex flex-col items-center text-center">
                <DollarSign className="h-8 w-8 text-primary mb-2" />
                <h4 className="font-black text-xs uppercase tracking-widest text-slate-400">Mapato ya Leo</h4>
                <p className="text-2xl font-black text-slate-900">TSh 0</p>
             </Card>
             <Card className="p-6 rounded-[2rem] border-none shadow-lg bg-white flex flex-col items-center text-center">
                <Heart className="h-8 w-8 text-red-500 mb-2" />
                <h4 className="font-black text-xs uppercase tracking-widest text-slate-400">Likes (Zilizopendwa)</h4>
                <p className="text-2xl font-black text-slate-900">0</p>
             </Card>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <Card className="rounded-[2rem] shadow-xl border-none bg-white h-full flex flex-col overflow-hidden">
            <CardHeader className="p-6 border-b bg-slate-50/50">
              <CardTitle className="text-lg font-black flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" /> Chat ya Live
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 p-6 overflow-y-auto space-y-4 min-h-[300px]">
               {isLive ? (
                 <>
                   <div className="flex items-start gap-3">
                     <Avatar className="h-8 w-8">
                       <AvatarImage src="https://picsum.photos/seed/1/40/40" />
                       <AvatarFallback>A</AvatarFallback>
                     </Avatar>
                     <div className="bg-slate-100 p-3 rounded-2xl rounded-tl-none">
                       <p className="text-[10px] font-black text-primary">Alice Tanzania</p>
                       <p className="text-xs font-bold">Kazi nzuri sana kaka! 🔥</p>
                     </div>
                   </div>
                   <div className="flex items-start gap-3">
                     <Avatar className="h-8 w-8">
                       <AvatarImage src="https://picsum.photos/seed/2/40/40" />
                       <AvatarFallback>B</AvatarFallback>
                     </Avatar>
                     <div className="bg-slate-100 p-3 rounded-2xl rounded-tl-none">
                       <p className="text-[10px] font-black text-primary">Bob Vipaji</p>
                       <p className="text-xs font-bold">Wewe ni fundi! 🎤</p>
                     </div>
                   </div>
                 </>
               ) : (
                 <div className="h-full flex flex-col items-center justify-center text-center opacity-30 py-12">
                   <MessageSquare className="h-12 w-12 mb-2" />
                   <p className="text-xs font-black">Chat itaanza utakapoenda Live</p>
                 </div>
               )}
            </CardContent>
            {isLive && (
              <div className="p-4 border-t bg-slate-50">
                <div className="flex gap-2">
                  <input placeholder="Andika kitu..." className="flex-1 bg-white border-none rounded-full px-4 text-xs font-bold shadow-sm h-10 focus:ring-2 focus:ring-primary" />
                  <Button size="icon" className="rounded-full h-10 w-10 bg-primary">
                    <Radio className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </Card>
          
          <Button asChild variant="secondary" className="rounded-2xl h-14 font-black shadow-lg">
             <Link href="/donate">
                <DollarSign className="mr-2 h-5 w-5 text-primary" /> MCHANGIE MUUNDAJI
             </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
