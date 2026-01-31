import { cn } from '@/lib/utils';
import { type Message } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';
import { Paperclip, FileText } from 'lucide-react';

type MessageBubbleProps = {
  message: Message;
  isCurrentUser: boolean;
};

export function MessageBubble({ message, isCurrentUser }: MessageBubbleProps) {
  return (
    <div
      className={cn(
        'flex w-max max-w-[75%] flex-col gap-2 rounded-lg px-3 py-2 text-sm',
        isCurrentUser
          ? 'ml-auto bg-primary text-primary-foreground'
          : 'bg-muted'
      )}
    >
      {message.fileUrl && (
        <a
          href={message.fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            'flex items-center gap-2 p-2 rounded-md',
            isCurrentUser
              ? 'bg-primary-foreground/10 hover:bg-primary-foreground/20'
              : 'bg-background hover:bg-accent'
          )}
        >
          {message.fileName?.match(/\.(jpeg|jpg|png|gif)$/i) ? (
             <Paperclip className="h-6 w-6" />
          ) : (
             <FileText className="h-6 w-6" />
          )}

          <div className="flex flex-col">
            <span className="font-medium">{message.fileName || 'Attached File'}</span>
            <span className="text-xs">Click to view</span>
          </div>
        </a>
      )}
      {message.text && <p>{message.text}</p>}
      <p
        className={cn(
          'text-xs self-end',
          isCurrentUser ? 'text-primary-foreground/80' : 'text-muted-foreground'
        )}
      >
        {formatDistanceToNow(message.timestamp, { addSuffix: true })}
      </p>
    </div>
  );
}
