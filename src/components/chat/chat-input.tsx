'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Paperclip, Send } from 'lucide-react';

export function ChatInput() {
  const [message, setMessage] = useState('');

  const handleSend = () => {
    if (message.trim()) {
      console.log('Sending message:', message);
      setMessage('');
    }
  };

  const handleAttach = () => {
    console.log('Attaching file...');
  };

  return (
    <div className="p-4 border-t bg-background">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="relative"
      >
        <Textarea
          placeholder="Type your message..."
          className="min-h-[48px] rounded-2xl resize-none p-4 pr-24"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
        />
        <div className="absolute top-1/2 -translate-y-1/2 right-4 flex items-center gap-2">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={handleAttach}
          >
            <Paperclip className="size-5" />
            <span className="sr-only">Attach file</span>
          </Button>
          <Button type="submit" size="icon" disabled={!message.trim()}>
            <Send className="size-5" />
            <span className="sr-only">Send</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
