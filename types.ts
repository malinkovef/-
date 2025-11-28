export enum MessageSender {
  Me = 'me',
  Other = 'other'
}

export interface Message {
  id: string;
  text: string;
  sender: MessageSender;
  timestamp: Date;
}

export interface User {
  id: string;
  name: string;
  avatar: string;
  bio: string;
  age: number;
  location: string;
  isOnline: boolean;
}

export interface ChatSession {
  userId: string;
  user: User;
  lastMessage: string;
  unreadCount: number;
  messages: Message[];
  updatedAt: Date;
}

export enum AppView {
  ChatList = 'chatList',
  ChatRoom = 'chatRoom',
  Discover = 'discover',
  Settings = 'settings'
}