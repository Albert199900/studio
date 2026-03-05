
'use client';

import { useState, useTransition } from 'react';
import { useMemoFirebase, useCollection, useFirestore, useUser } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Send, Smile } from 'lucide-react';
import { addCommentAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

const EMOJIS = ['🔥', '👏', '🙌', '❤️', '🤩', '🎯', '💯', '🙏', '🇹🇿', '🦁'];

export function CommentSection({ postId }: { postId: string }) {
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [commentText, setCommentText] = useState('');
  const [isPending, startTransition] = useTransition();

  const commentsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(
      collection(db, 'posts', postId, 'comments'),
      orderBy('timestamp', 'desc'),
      limit(50)
    );
  }, [db, postId]);

  const { data: comments, isLoading } = useCollection(commentsQuery);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!user) {
      toast({ title: "Ingia kwanza", description: "Lazima uwe umeingia ili kuweka maoni." });
      return;
    }
    if (!commentText.trim()) return;

    startTransition(async () => {
      const result = await addCommentAction(
        postId, 
        user.uid, 
        user.displayName || 'Mtumiaji', 
        commentText,
        user.photoURL || undefined
      );
      if (result.error) {
        toast({ variant: 'destructive', title: 'Error', description: result.error });
      } else {
        setCommentText('');
      }
    });
  };

  const addEmoji = (emoji: string) => {
    setCommentText(prev => prev + emoji);
  };

  return (
    <div className="space-y-4">
      <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Maoni ({comments?.length || 0})</h4>
      
      {/* Input Area */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Input 
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Andika maoni yako..."
            className="rounded-full bg-slate-50 border-none px-6 font-bold text-sm h-12 pr-12"
          />
          <Popover>
            <PopoverTrigger asChild>
              <Button type="button" variant="ghost" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full text-slate-400 hover:text-primary">
                <Smile className="h-5 w-5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-2 rounded-2xl border-primary/10 shadow-2xl" side="top">
              <div className="grid grid-cols-5 gap-1">
                {EMOJIS.map(emoji => (
                  <button 
                    key={emoji} 
                    onClick={() => addEmoji(emoji)}
                    className="h-10 w-10 flex items-center justify-center text-xl hover:bg-slate-50 rounded-lg transition-colors"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        </div>
        <Button 
          type="submit" 
          disabled={isPending || !commentText.trim()} 
          className="rounded-full h-12 px-6 font-black bg-primary shadow-lg"
        >
          {isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
        </Button>
      </form>

      {/* Comments List */}
      <div className="space-y-4 mt-6 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
        {isLoading && <Loader2 className="h-6 w-6 animate-spin text-primary mx-auto" />}
        
        {comments?.map((comment) => (
          <div key={comment.id} className="flex gap-3 animate-in fade-in slide-in-from-left-2 duration-300">
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarImage src={comment.userAvatar || `https://picsum.photos/seed/${comment.userId}/40/40`} />
              <AvatarFallback className="text-[10px] font-black">{comment.userName[0]}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col flex-1">
              <div className="bg-slate-50 p-3 rounded-2xl rounded-tl-none shadow-sm">
                <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-1">{comment.userName}</p>
                <p className="text-xs font-bold text-slate-800 leading-relaxed">{comment.text}</p>
              </div>
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1 ml-2">
                {formatDistanceToNow(comment.timestamp, { addSuffix: true })}
              </span>
            </div>
          </div>
        ))}

        {!isLoading && comments?.length === 0 && (
          <p className="text-center text-[10px] font-black text-slate-300 italic uppercase tracking-widest py-4">
            Kuwa wa kwanza kutoa maoni!
          </p>
        )}
      </div>
    </div>
  );
}
