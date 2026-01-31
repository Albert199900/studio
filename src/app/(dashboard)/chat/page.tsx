import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MessageCircle } from 'lucide-react';

export default function ChatPage() {
  return (
    <div className="flex flex-1 items-center justify-center">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <CardTitle className="flex items-center justify-center gap-2 text-2xl">
            <MessageCircle className="h-8 w-8 text-primary" />
            <span>Select a Chat</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Please select a contact from the{' '}
            <Link href="/dashboard" className="underline text-primary">
              dashboard
            </Link>{' '}
            to start a conversation.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
