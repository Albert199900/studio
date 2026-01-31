import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { type User } from '@/lib/types';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '../ui/button';

type ChatHeaderProps = {
  user: User;
};

export function ChatHeader({ user }: ChatHeaderProps) {
  return (
    <div className="flex items-center gap-4 p-2 border-b">
      <Button asChild variant="ghost" size="icon" className="md:hidden">
        <Link href="/dashboard">
          <ArrowLeft />
        </Link>
      </Button>
      <Avatar>
        <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="person portrait"/>
        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <p className="font-semibold">{user.name}</p>
        <p className="text-sm text-muted-foreground">Online</p>
      </div>
    </div>
  );
}
