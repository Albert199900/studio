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
import { Plus, Loader2, Image as ImageIcon, Video } from 'lucide-react';
import { createPostAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

export function CreatePostDialog() {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  async function handleSubmit(formData: FormData) {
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
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="mr-2 h-4 w-4" /> Weka Maudhui
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <form action={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Weka Picha au Video</DialogTitle>
            <DialogDescription>
              Weka maelezo na link ya picha/video yako. AI itakagua kama maudhui ni salama.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="type">Aina ya Maudhui</Label>
              <Select name="type" defaultValue="image">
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
              <Input id="url" name="url" placeholder="https://example.com/image.jpg" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Maelezo (Caption)</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Andika maelezo ya picha yako hapa..."
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isPending} className="w-full">
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Inakagua...
                </>
              ) : (
                'Chapisha sasa'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
