
'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { Radio, Users, StopCircle } from 'lucide-react';

export default function LivePage() {
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLive, setIsLive] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);

  const startLive = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setHasCameraPermission(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsLive(true);
      toast({
        title: "Uko Live sasa!",
        description: "Watazamaji wako wanaweza kukuona.",
      });
    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      toast({
        variant: 'destructive',
        title: 'Camera Access Denied',
        description: 'Tafadhali ruhusu camera kwenye browser yako ili uende live.',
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
  };

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold">Go Live</h1>
        <p className="text-muted-foreground">Onyesha dunia kipaji chako kwa wakati huu.</p>
      </div>

      <Card className="bg-black text-white relative overflow-hidden aspect-video flex items-center justify-center border-none shadow-2xl">
        <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
        
        {!isLive && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-10">
            <Button onClick={startLive} size="lg" className="rounded-full bg-red-600 hover:bg-red-700">
              <Radio className="mr-2 h-5 w-5" />
              Anza Kwenda Live sasa
            </Button>
          </div>
        )}

        {isLive && (
          <div className="absolute top-4 left-4 flex gap-2 z-20">
            <span className="bg-red-600 px-3 py-1 rounded-md text-xs font-bold animate-pulse">LIVE</span>
            <span className="bg-black/40 px-3 py-1 rounded-md text-xs flex items-center gap-1">
              <Users className="h-3 w-3" /> 0
            </span>
          </div>
        )}

        {isLive && (
          <div className="absolute bottom-4 right-4 z-20">
            <Button onClick={stopLive} variant="destructive" size="sm">
              <StopCircle className="mr-2 h-4 w-4" /> Maliza
            </Button>
          </div>
        )}
      </Card>

      {hasCameraPermission === false && (
        <Alert variant="destructive">
          <AlertTitle>Camera Access Required</AlertTitle>
          <AlertDescription>
            Ruhusu kamera ili uweze kutumia sehemu hii ya Live.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Maelezo ya Live</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Weka kichwa cha habari na mada ya mazungumzo yako hapa ili watazamaji wajue unachoongelea.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Chat ya Live</CardTitle>
          </CardHeader>
          <CardContent>
             <p className="text-sm text-muted-foreground italic">Hakuna maoni yoyote bado...</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
