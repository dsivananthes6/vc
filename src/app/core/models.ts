export interface User {
  id: string;
  name: string;
  avatar: string;
  status: 'online' | 'away' | 'busy' | 'dnd' | 'offline';
  title?: string;
}

export interface Message {
  id: string;
  senderId: string;
  content: string;
  timestamp: Date;
  reactions?: Reaction[];
  isRead?: boolean;
  type?: 'text' | 'card' | 'system';
  card?: AdaptiveCard;
}

export interface Reaction {
  emoji: string;
  users: string[];
}

export interface Conversation {
  id: string;
  name: string;
  type: 'group' | 'direct' | 'bot';
  members: string[];
  messages: Message[];
  avatar?: string;
  lastActivity?: Date;
  unreadCount?: number;
  isTyping?: boolean;
}

export interface Team {
  id: string;
  name: string;
  icon: string;
  channels: Channel[];
  members: string[];
}

export interface Channel {
  id: string;
  name: string;
  description?: string;
  messages: Message[];
  unreadCount?: number;
}

export interface Meeting {
  id: string;
  title: string;
  startTime: Date;
  endTime: Date;
  attendees: string[];
  color: string;
  isOnline: boolean;
  organizer: string;
}

export interface AppItem {
  id: string;
  name: string;
  icon: string;
  description: string;
  color: string;
}

export interface PlannerTask {
  id: string;
  title: string;
  assignee: string;
  priority: 'urgent' | 'high' | 'medium' | 'low';
  status: 'todo' | 'inprogress' | 'done';
  dueDate?: Date;
  labels?: string[];
}

export interface ApprovalItem {
  id: string;
  title: string;
  requester: string;
  status: 'pending' | 'approved' | 'rejected';
  date: Date;
  type: string;
}

export interface AdaptiveCard {
  type: 'hero' | 'list' | 'action';
  title?: string;
  subtitle?: string;
  body?: string;
  items?: string[];
  actions?: { label: string; type: string }[];
  imageIcon?: string;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  lastModified: Date;
  color: string;
}

export interface FormItem {
  id: string;
  question: string;
  type: 'choice' | 'text' | 'rating';
  options?: string[];
  responses?: number[];
  totalResponses?: number;
}

export interface ToolIntegration {
  id: string;
  name: string;
  icon: string;
  color: string;
  url: string;
  authType: 'api_token' | 'oauth2' | 'basic';
  credentials: {
    username?: string;
    token?: string;
    clientId?: string;
    clientSecret?: string;
  };
  status: 'connected' | 'disconnected' | 'verifying';
  suggestedQuestions: string[];
}

