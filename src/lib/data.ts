
import type { User, Message, Post } from './types';

export const mockUsers: User[] = [
  { id: '1', name: 'Alice', avatarUrl: 'https://picsum.photos/seed/101/100/100', email: 'alice@example.com' },
  { id: '2', name: 'Bob', avatarUrl: 'https://picsum.photos/seed/102/100/100', email: 'bob@example.com' },
  { id: '3', name: 'Charlie', avatarUrl: 'https://picsum.photos/seed/103/100/100', email: 'charlie@example.com' },
  { id: '4', name: 'Diana', avatarUrl: 'https://picsum.photos/seed/104/100/100', email: 'diana@example.com' },
];

export const mockCurrentUser: User = {
    id: '0',
    name: 'Sawa Albert',
    avatarUrl: 'https://picsum.photos/seed/100/100/100',
    email: 'albert@wsendy.com',
    bio: 'Muundaji wa maudhui na teknolojia.',
    bankDetails: 'NMB Bank: 0123456789',
    mobileMoneyNumber: '0755050494'
};

export const mockPosts: Post[] = [
  {
    id: 'p1',
    creatorId: '1',
    creatorName: 'Alice',
    type: 'image',
    url: 'https://picsum.photos/seed/post1/800/600',
    description: 'Habari za asubuhi! Angalia picha hii nzuri.',
    timestamp: Date.now() - 1000000,
    likesCount: 15
  },
  {
    id: 'p2',
    creatorId: '2',
    creatorName: 'Bob',
    type: 'video',
    url: 'https://www.w3schools.com/html/mov_bbb.mp4',
    description: 'Video yangu mpya ya leo!',
    timestamp: Date.now() - 500000,
    likesCount: 42
  },
  {
    id: 'p3',
    creatorId: '0',
    creatorName: 'Sawa Albert',
    type: 'image',
    url: 'https://picsum.photos/seed/post3/800/600',
    description: 'Leo nimefurahi sana kuanza kazi na Kabonge General.',
    timestamp: Date.now() - 200000,
    likesCount: 100
  }
];

export const mockMessages: Message[] = [
  { id: 'msg1', text: 'Hey, how are you?', timestamp: Date.now() - 100000, senderId: '1', receiverId: '0' },
  { id: 'msg2', text: 'I am good, thanks! How about you?', timestamp: Date.now() - 90000, senderId: '0', receiverId: '1' },
];

export const mockCommunicationsData = mockMessages.map(msg => {
  const sender = msg.senderId === mockCurrentUser.id ? mockCurrentUser.name : mockUsers.find(u => u.id === msg.senderId)?.name || 'Unknown';
  return `${sender}: ${msg.text}${msg.fileName ? ` [File: ${msg.fileName}]` : ''}`;
}).join('\n');
