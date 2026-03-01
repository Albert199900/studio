'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Loader2, Image as ImageIcon, Video, ArrowRight, ArrowLeft, Check } from 'lucide-react';
import { createPostAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

export function CreatePostDialog() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'edit' | 'preview'>('edit');
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const [postData, setPostData] = useState({
    type: 'image' as 'image' | 'video',
    url: '',
    description: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setPostData({ ...postData, [e.target.name]: e.target.value });
  };

  const handleTypeChange = (value: string) => {
    setPostData({ ...postData, type: value as 'image' | 'video' });
  };

  async function handleSubmit() {
    const formData = new FormData();
    formData.append('type', postData.type);
    formData.append('url', postData.url);
    formData.append('description', postData.description);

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
          description: 'Maudhui yako yamechapishwa baada ya AI kukagua kuwa ni salama.',
        });
        setOpen(false);
        setStep('edit');
        setPostData({ type: 'image', url: '', description: '' });
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={(val) => {
      setOpen(val);
      if (!val) setStep('edit');
    }}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="mr-2 h-4 w-4" /> Weka Maudhui
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{step === 'edit' ? 'Weka Picha au Video' : 'Hakiki Maudhui Yako'}</DialogTitle>
          <DialogDescription>
            {step === 'edit' 
              ? 'Weka maelezo na link ya picha/video yako. Hatua inayofuata utahakiki.' 
              : 'Hivi ndivyo picha/video yako itakavyoonekana. Unaweza kurudi nyuma kuedit.'}
          </DialogDescription>
        </DialogHeader>

        {step === 'edit' ? (
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="type">Aina ya Maudhui</Label>
              <Select name="type" value={postData.type} onValueChange={handleTypeChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Chagua aina" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="image">
                    <div className="flex items-center gap-2">
                      <ImageIcon className="h-4 w-4" /> Picha
                    </div>
                  </SelectItem>
                  <SelectItem value="video">
                    <div className="flex items-center gap-2">
                      <Video className="h-4 w-4" /> Video
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="url">URL ya Picha/Video</Label>
              <Input 
                id="url" 
                name="url" 
                value={postData.url} 
                onChange={handleInputChange}
                placeholder="https://example.com/image.jpg" 
                required 
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Maelezo (Caption)</Label>
              <Textarea
                id="description"
                name="description"
                value={postData.description}
                onChange={handleInputChange}
                placeholder="Andika maelezo ya picha yako hapa..."
                required
              />
            </div>
          </div>
        ) : (
          <div className="py-4 space-y-4">
            <div className="rounded-lg overflow-hidden border bg-black aspect-video flex items-center justify-center">
              {postData.type === 'image' ? (
                <img 
                  src={postData.url} 
                  alt="Preview" 
                  className="max-h-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://placehold.co/400x300?text=Picha+Haikupatikana';
                  }}
                />
              ) : (
                <video src={postData.url} className="w-full" controls />
              )}
            </div>
            <div className="p-3 bg-muted rounded-md text-sm italic">
              "{postData.description}"
            </div>
            <div className="text-[10px] text-muted-foreground flex items-center gap-1">
              <Check className="h-3 w-3 text-green-500" /> AI itakagua maelezo haya kabla ya kuruhusu.
            </div>
          </div>
        )}

        <DialogFooter className="flex flex-row gap-2">
          {step === 'edit' ? (
            <Button 
              className="w-full" 
              onClick={() => setStep('preview')} 
              disabled={!postData.url || !postData.description}
            >
              Kuhakiki <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <>
              <Button variant="outline" className="flex-1" onClick={() => setStep('edit')} disabled={isPending}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Edit
              </Button>
              <Button className="flex-1" onClick={handleSubmit} disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Inakagua...
                  </>
                ) : (
                  'Chapisha'
                )}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
