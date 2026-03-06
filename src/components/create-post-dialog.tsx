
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
import { Plus, Loader2, ArrowRight, ArrowLeft, Check, Play, Pause, Square, Download, Upload, AlertCircle, Type, Image as ImageIcon, Video as VideoIcon } from 'lucide-react';
import { createPostAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/firebase';
import { cn } from '@/lib/utils';

const GRADIENTS = [
  'bg-gradient-to-br from-primary to-accent',
  'bg-gradient-to-br from-purple-600 to-blue-500',
  'bg-gradient-to-br from-orange-500 to-red-600',
  'bg-gradient-to-br from-green-400 to-teal-500',
  'bg-gradient-to-br from-pink-500 to-rose-400',
  'bg-slate-900',
];

export function CreatePostDialog() {
  const { user } = useUser();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'type-select' | 'edit' | 'preview'>('type-select');
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const [postData, setPostData] = useState({
    type: 'image' as 'image' | 'video' | 'text',
    url: '', 
    description: '',
    fileName: '',
    backgroundColor: GRADIENTS[0],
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

  const selectPostType = (type: 'image' | 'video' | 'text') => {
    setPostData({ ...postData, type, url: '', fileName: '' });
    setStep('edit');
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  async function handleSubmit() {
    if (!user) {
      toast({ variant: 'destructive', title: 'Ingia kwanza', description: 'Lazima uwe umeingia ili kuposti.' });
      return;
    }

    const formData = new FormData();
    formData.append('type', postData.type);
    formData.append('url', postData.url); 
    formData.append('description', postData.description);
    formData.append('creatorId', user.uid);
    formData.append('creatorName', user.displayName || 'Mtumiaji');
    formData.append('backgroundColor', postData.backgroundColor);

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
          description: 'Maudhui yako yamehifadhiwa na yatachapishwa baada ya ukaguzi wa AI.',
        });
        setOpen(false);
        setStep('type-select');
        setPostData({ type: 'image', url: '', description: '', fileName: '', backgroundColor: GRADIENTS[0] });
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={(val) => {
      setOpen(val);
      if (!val) {
        setStep('type-select');
        setIsPlaying(false);
      }
    }}>
      <DialogTrigger asChild>
        <Button size="sm" className="rounded-full shadow-lg font-black bg-primary">
          <Plus className="mr-2 h-4 w-4" /> Weka Maudhui
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[450px] rounded-[2.5rem] p-0 overflow-hidden border-none shadow-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="p-8 pb-4 bg-primary/5">
          <DialogTitle className="text-2xl font-black italic uppercase tracking-tighter">
            {step === 'type-select' ? 'Chagua Aina' : step === 'edit' ? 'Tengeneza Post' : 'Hakiki Kipaji'}
          </DialogTitle>
          <DialogDescription className="font-bold text-slate-500">
            {step === 'type-select' ? 'Je, unataka kuposti nini leo?' : step === 'edit' ? 'Jaza maelezo ya post yako hapa.' : 'Hakiki video yako hapa kabla ya kuituma.'}
          </DialogDescription>
        </DialogHeader>

        <div className="p-8 pt-0 space-y-6">
          {step === 'type-select' ? (
            <div className="grid grid-cols-1 gap-3 py-4">
              <Button onClick={() => selectPostType('text')} variant="outline" className="h-20 rounded-2xl border-2 flex justify-start gap-4 p-6 hover:bg-primary/5 group">
                <div className="bg-primary/10 p-3 rounded-xl group-hover:bg-primary group-hover:text-white transition-colors">
                  <Type className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <p className="font-black text-lg">Andika Story</p>
                  <p className="text-[10px] text-muted-foreground uppercase">Maandishi pekee yenye rangi</p>
                </div>
              </Button>
              <Button onClick={() => selectPostType('image')} variant="outline" className="h-20 rounded-2xl border-2 flex justify-start gap-4 p-6 hover:bg-primary/5 group">
                <div className="bg-primary/10 p-3 rounded-xl group-hover:bg-primary group-hover:text-white transition-colors">
                  <ImageIcon className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <p className="font-black text-lg">Weka Picha</p>
                  <p className="text-[10px] text-muted-foreground uppercase">Kutoka kwenye simu yako</p>
                </div>
              </Button>
              <Button onClick={() => selectPostType('video')} variant="outline" className="h-20 rounded-2xl border-2 flex justify-start gap-4 p-6 hover:bg-primary/5 group">
                <div className="bg-primary/10 p-3 rounded-xl group-hover:bg-primary group-hover:text-white transition-colors">
                  <VideoIcon className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <p className="font-black text-lg">Weka Video</p>
                  <p className="text-[10px] text-muted-foreground uppercase">Onyesha kipaji chako Live</p>
                </div>
              </Button>
            </div>
          ) : step === 'edit' ? (
            <div className="grid gap-6 py-4">
              {postData.type !== 'text' && (
                <div className="grid gap-3">
                  <Label htmlFor="file" className="text-xs font-black uppercase tracking-widest text-slate-400">Picha au Video (Kutoka Kifaa)</Label>
                  <div className="relative group">
                     <Input 
                      id="file" 
                      type="file" 
                      accept={postData.type === 'image' ? 'image/*' : 'video/*'}
                      onChange={handleFileChange}
                      className="hidden"
                     />
                     <Label 
                      htmlFor="file" 
                      className="flex flex-col items-center justify-center border-4 border-dashed border-primary/20 rounded-[2rem] p-10 cursor-pointer hover:bg-primary/5 hover:border-primary transition-all bg-slate-50"
                     >
                      {postData.url ? (
                        <div className="text-center">
                          <Check className="h-12 w-12 text-primary mx-auto mb-2" />
                          <p className="font-black text-sm text-primary truncate max-w-[200px]">{postData.fileName}</p>
                        </div>
                      ) : (
                        <>
                          <Upload className="h-12 w-12 text-slate-300 mb-4 group-hover:text-primary group-hover:animate-bounce" />
                          <span className="font-black text-slate-500 group-hover:text-primary text-center">Gusa kuchagua {postData.type === 'image' ? 'Picha' : 'Video'}</span>
                        </>
                      )}
                     </Label>
                  </div>
                </div>
              )}

              {postData.type === 'text' && (
                <div className="space-y-3">
                   <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Chagua Rangi ya Background</Label>
                   <div className="flex flex-wrap gap-2">
                      {GRADIENTS.map((grad) => (
                        <button
                          key={grad}
                          onClick={() => setPostData({ ...postData, backgroundColor: grad })}
                          className={cn(
                            "h-10 w-10 rounded-full border-4 transition-all",
                            grad,
                            postData.backgroundColor === grad ? "border-primary scale-110 shadow-lg" : "border-white"
                          )}
                        />
                      ))}
                   </div>
                </div>
              )}

              <div className="grid gap-3">
                <Label htmlFor="description" className="text-xs font-black uppercase tracking-widest text-slate-400">
                  {postData.type === 'text' ? 'Andika Story Yako' : 'Maelezo (Caption)'}
                </Label>
                <Textarea
                  id="description"
                  name="description"
                  value={postData.description}
                  onChange={handleInputChange}
                  placeholder={postData.type === 'text' ? "Unawaza nini leo?..." : "Andika maelezo hapa..."}
                  className={cn(
                    "rounded-2xl border-none p-6 font-bold min-h-[150px] shadow-inner",
                    postData.type === 'text' ? `${postData.backgroundColor} text-white placeholder:text-white/50 text-center text-xl` : "bg-slate-100"
                  )}
                  required
                />
              </div>
            </div>
          ) : (
            <div className="space-y-6 pt-4">
              <div className={cn(
                "rounded-[2.5rem] overflow-hidden border-4 border-white shadow-2xl relative group aspect-[4/5] flex items-center justify-center",
                postData.type === 'text' ? postData.backgroundColor : "bg-black"
              )}>
                {postData.type === 'text' ? (
                  <div className="p-10 text-center text-2xl font-black text-white italic leading-tight">
                    {postData.description}
                  </div>
                ) : postData.type === 'image' ? (
                  <img src={postData.url} alt="Preview" className="max-h-full object-contain" />
                ) : (
                  <video 
                    ref={videoRef}
                    src={postData.url} 
                    className="w-full h-full object-contain" 
                    playsInline
                    muted={false}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                  />
                )}
                
                {postData.type === 'video' && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity">
                     <Button size="icon" variant="secondary" className="rounded-full h-16 w-16 shadow-2xl" onClick={togglePlay}>
                        {isPlaying ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8" />}
                     </Button>
                  </div>
                )}
              </div>
              
              {postData.type !== 'text' && (
                <div className="p-6 bg-slate-50 rounded-[2rem] text-sm italic font-bold border border-slate-100 shadow-sm">
                  "{postData.description}"
                </div>
              )}
            </div>
          )}

          <div className="flex gap-4 pt-4">
            {step === 'type-select' ? null : (
              <Button variant="ghost" className="rounded-full font-black text-slate-400" onClick={() => setStep(step === 'preview' ? 'edit' : 'type-select')}>
                <ArrowLeft className="mr-2 h-4 w-4" /> RUDI
              </Button>
            )}
            
            {step === 'edit' && (
              <Button 
                className="flex-1 rounded-2xl h-16 text-lg font-black shadow-xl bg-primary hover:bg-primary/90" 
                onClick={() => setStep('preview')} 
                disabled={(postData.type !== 'text' && !postData.url) || !postData.description}
              >
                HAKIKI MAUDHUI <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            )}

            {step === 'preview' && (
              <Button className="flex-1 rounded-2xl h-16 font-black shadow-xl bg-primary hover:bg-primary/90" onClick={handleSubmit} disabled={isPending}>
                {isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : 'CHAPISHA SASA'}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
