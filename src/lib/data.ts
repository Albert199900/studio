import type { User, Message } from './types';

export const mockUsers: User[] = [
  { id: '1', name: 'Alice', avatarUrl: 'https://picsum.photos/seed/101/100/100', email: 'alice@example.com' },
  { id: '2', name: 'Bob', avatarUrl: 'https://picsum.photos/seed/102/100/100', email: 'bob@example.com' },
  { id: '3', name: 'Charlie', avatarUrl: 'https://picsum.photos/seed/103/100/100', email: 'charlie@example.com' },
  { id: '4', name: 'Diana', avatarUrl: 'https://picsum.photos/seed/104/100/100', email: 'diana@example.com' },
  { id: '5', name: 'Eve', avatarUrl: 'https://picsum.photos/seed/105/100/100', email: 'eve@example.com' },
];

export const mockCurrentUser: User = {
    id: '0',
    name: 'Sawa Albert',
    avatarUrl: 'https://picsum.photos/seed/100/100/100',
    email: 'albert@wsendy.com'
};

export const mockMessages: Message[] = [
  { id: 'msg1', text: 'Hey, how are you?', timestamp: Date.now() - 100000, senderId: '1', receiverId: '0' },
  { id: 'msg2', text: 'I am good, thanks! How about you?', timestamp: Date.now() - 90000, senderId: '0', receiverId: '1' },
  { id: 'msg3', text: 'Doing great. Working on the new WSendy app.', timestamp: Date.now() - 80000, senderId: '1', receiverId: '0' },
  { id: 'msg4', text: 'Awesome! Sounds exciting.', timestamp: Date.now() - 70000, senderId: '0', receiverId: '1' },
  { id: 'msg5', text: 'Here is the design file.', timestamp: Date.now() - 60000, senderId: '1', receiverId: '0', fileUrl: '#', fileName: 'design_mockup.pdf' },
  { id: 'msg6', text: 'Thanks, I will take a look.', timestamp: Date.now() - 50000, senderId: '0', receiverId: '1' },
  { id: 'msg7', text: 'Let me know what you think!', timestamp: Date.now() - 40000, senderId: '1', receiverId: '0' },
  { id: 'msg8', text: 'For sure. Will review it by EOD.', timestamp: Date.now() - 30000, senderId: '0', receiverId: '1' },
];

export const mockCommunicationsData = mockMessages.map(msg => {
  const sender = msg.senderId === mockCurrentUser.id ? mockCurrentUser.name : mockUsers.find(u => u.id === msg.senderId)?.name || 'Unknown';
  return `${sender}: ${msg.text}${msg.fileName ? ` [File: ${msg.fileName}]` : ''}`;
}).join('\n');
