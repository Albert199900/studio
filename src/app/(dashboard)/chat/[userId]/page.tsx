import { notFound } from 'next/navigation';
import { mockUsers, mockMessages } from '@/lib/data';
import { ChatHeader } from '@/components/chat/chat-header';
import { ChatMessages } from '@/components/chat/chat-messages';
import { ChatInput } from '@/components/chat/chat-input';
import { AdBanner } from '@/components/ad-banner';
import { Card } from '@/components/ui/card';

export default function ChatPage({ params }: { params: { userId: string } }) {
  const user = mockUsers.find((u) => u.id === params.userId);

  if (!user) {
    notFound();
  }

  // Filter messages for the current conversation
  const conversationMessages = mockMessages.filter(
    (msg) =>
      (msg.senderId === '0' && msg.receiverId === user.id) ||
      (msg.senderId === user.id && msg.receiverId === '0')
  );

  return (
    <div className="flex h-[calc(100vh-6rem)] flex-col">
      <Card className="flex flex-col h-full">
        <ChatHeader user={user} />
        <ChatMessages messages={conversationMessages} />
        <ChatInput />
      </Card>
      <div className="mt-4">
        <AdBanner />
      </div>
    </div>
  );
}
