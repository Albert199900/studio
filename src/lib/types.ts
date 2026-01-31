export type User = {
  id: string;
  name: string;
  avatarUrl: string;
  email: string;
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
