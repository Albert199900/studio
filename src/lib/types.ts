
export type User = {
  id: string;
  name: string;
  avatarUrl: string;
  email: string;
  bio?: string;
  bankDetails?: string;
  mobileMoneyNumber?: string;
};

export type Post = {
  id: string;
  creatorId: string;
  creatorName: string;
  type: 'image' | 'video' | 'text';
  url?: string;
  description: string;
  timestamp: number;
  likesCount: number;
  commentsCount?: number;
  backgroundColor?: string;
};

export type Comment = {
  id: string;
  postId: string;
  userId: string;
  userName: string;
  text: string;
  timestamp: number;
};

export type Message = {
  id: string;
  text: string;
  timestamp: number;
  senderId: string;
  receiverId: string;
  fileUrl?: string;
  fileName?: string;
};
