'use client';

import { useState, useTransition, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Loader2, ArrowRight, ArrowLeft, Check, Play, Pause, Square, Download, Upload, AlertCircle } from 'lucide-react';
import { createPostAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/firebase';

export function CreatePostDialog() {
  const { user } = useUser();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'edit' | 'preview'>('edit');
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const [postData, setPostData] = useState({
    type: 'image' as 'image' | 'video',
    url: '', 
    description: '',
    fileName: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setPostData({ ...postData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      const type = file.type.startsWith('video') ? 'video' : 'image';
      setPostData({ ...postData, url, type, fileName: file.name });
    }
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const stopVideo = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  };

  const downloadMedia = () => {
    if (!postData.url) return;
    const a = document.createElement('a');
    a.href = postData.url;
    a.download = postData.fileName || (postData.type === 'image' ? 'wsendy-photo.jpg' : 'wsendy-video.mp4');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast({ title: "Inapakua...", description: "Faili lako linahifadhiwa kwenye kifaa chako." });
  };

  async function handleSubmit() {
    if (!user) {
      toast({ variant: 'destructive', title: 'Ingia kwanza', description: 'Lazima uwe umeingia ili kuposti.' });
      return;
    }

    const formData = new FormData();
    formData.append('type', postData.type);
    formData.append('url', postData.url); // Katika production, hapa ingeenda link ya Firebase Storage
    formData.append('description', postData.description);
    formData.append('creatorId', user.uid);
    formData.append('creatorName', user.displayName || 'Mtumiaji');

    startTransition(async () => {
      const result = await createPostAction(formData);
      if (result.error) {
        toast({
          variant: 'destructive',
          title: 'Imeshindikana',
          description: result.error,
        });
      } else {
        toast({
          title: 'Hongera!',
          description: 'Maudhui yako yamehifadhiwa kwenye database baada ya AI kukagua kuwa ni salama.',
        });
        setOpen(false);
        setStep('edit');
        setPostData({ type: 'image', url: '', description: '', fileName: '' });
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={(val) => {
      setOpen(val);
      if (!val) {
        setStep('edit');
        setIsPlaying(false);
      }
    }}>
      <DialogTrigger asChild>
        <Button size="sm" className="rounded-full shadow-lg font-black bg-primary">
          <Plus className="mr-2 h-4 w-4" /> Weka Maudhui
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[450px] rounded-[2.5rem] p-0 overflow-hidden border-none shadow-2xl">
        <DialogHeader className="p-8 pb-4 bg-primary/5">
          <DialogTitle className="text-2xl font-black italic uppercase tracking-tighter">
            {step === 'edit' ? 'Tengeneza Post' : 'Hakiki Kipaji'}
          </DialogTitle>
          <DialogDescription className="font-bold text-slate-500">
            {step === 'edit' 
              ? 'Chagua picha au video kutoka kwenye simu yako.' 
              : 'Hivi ndivyo maudhui yako yatakavyoonekana.'}
          </DialogDescription>
        </DialogHeader>

        <div className="p-8 pt-0 space-y-6">
          {step === 'edit' ? (
            <div className="grid gap-6 py-4">
              <div className="grid gap-3">
                <Label htmlFor="file" className="text-xs font-black uppercase tracking-widest text-slate-400">Picha au Video (Kutoka Kifaa)</Label>
                <div className="relative group">
                   <Input 
                    id="file" 
                    type="file" 
                    accept="image/*,video/*"
                    onChange={handleFileChange}
                    className="hidden"
                   />
                   <Label 
                    htmlFor="file" 
                    className="flex flex-col items-center justify-center border-4 border-dashed border-primary/20 rounded-[2rem] p-10 cursor-pointer hover:bg-primary/5 hover:border-primary transition-all group-active:scale-95 bg-slate-50"
                   >
                    {postData.url ? (
                      <div className="text-center">
                        <Check className="h-12 w-12 text-primary mx-auto mb-2" />
                        <p className="font-black text-sm text-primary truncate max-w-[200px]">{postData.fileName}</p>
                        <p className="text-[10px] text-slate-400 uppercase">Gusa kubadilisha</p>
                      </div>
                    ) : (
                      <>
                        <Upload className="h-12 w-12 text-slate-300 mb-4 group-hover:text-primary group-hover:animate-bounce" />
                        <span className="font-black text-slate-500 group-hover:text-primary text-center">Gusa hapa kuchagua picha/video kutoka simu yako</span>
                      </>
                    )}
                   </Label>
                </div>
              </div>
              <div className="grid gap-3">
                <Label htmlFor="description" className="text-xs font-black uppercase tracking-widest text-slate-400">Maelezo (Caption)</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={postData.description}
                  onChange={handleInputChange}
                  placeholder="Andika maelezo ya kipaji chako hapa..."
                  className="rounded-2xl border-none bg-slate-100 p-4 font-medium focus:ring-2 focus:ring-primary min-h-[100px]"
                  required
                />
              </div>
            </div>
          ) : (
            <div className="space-y-6 pt-4">
              <div className="rounded-[2rem] overflow-hidden border-4 border-slate-100 bg-black aspect-[4/5] flex items-center justify-center relative group">
                {postData.type === 'image' ? (
                  <img 
                    src={postData.url} 
                    alt="Preview" 
                    className="max-h-full object-contain"
                  />
                ) : (
                  <video 
                    ref={videoRef}
                    src={postData.url} 
                    className="w-full h-full object-contain" 
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                  />
                )}
                
                {postData.type === 'video' && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity">
                     <div className="flex gap-4">
                        <Button size="icon" variant="secondary" className="rounded-full h-14 w-14 shadow-2xl" onClick={togglePlay}>
                          {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                        </Button>
                        <Button size="icon" variant="destructive" className="rounded-full h-14 w-14 shadow-2xl" onClick={stopVideo}>
                          <Square className="h-6 w-6" />
                        </Button>
                     </div>
                  </div>
                )}
              </div>
              
              <div className="flex items-center justify-between gap-2">
                <div className="p-4 bg-slate-50 rounded-2xl text-sm italic font-medium flex-1 border border-slate-100">
                  "{postData.description}"
                </div>
                <Button size="icon" variant="outline" className="rounded-full h-12 w-12 border-2 border-primary text-primary hover:bg-primary/5 shrink-0" onClick={downloadMedia}>
                  <Download className="h-5 w-5" />
                </Button>
              </div>

              <div className="text-[10px] font-black text-slate-400 flex items-center gap-2 bg-green-50 p-3 rounded-xl border border-green-100">
                <Check className="h-4 w-4 text-green-500" /> 
                <span className="uppercase tracking-widest">Database itahifadhi maudhui haya baada ya AI kukagua.</span>
              </div>
            </div>
          )}

          <div className="flex gap-4 pt-4">
            {step === 'edit' ? (
              <Button 
                className="w-full rounded-2xl h-16 text-lg font-black shadow-xl bg-primary hover:bg-primary/90" 
                onClick={() => setStep('preview')} 
                disabled={!postData.url || !postData.description}
              >
                HAKIKI MAUDHUI <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            ) : (
              <>
                <Button variant="outline" className="flex-1 rounded-2xl h-16 border-2 font-black" onClick={() => setStep('edit')} disabled={isPending}>
                  <ArrowLeft className="mr-2 h-5 w-5" /> EDIT
                </Button>
                <Button className="flex-1 rounded-2xl h-16 font-black shadow-xl bg-primary hover:bg-primary/90" onClick={handleSubmit} disabled={isPending}>
                  {isPending ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" /> KUCHAPISHA...
                    </>
                  ) : (
                    'CHAPISHA SASA'
                  )}
                </Button>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
