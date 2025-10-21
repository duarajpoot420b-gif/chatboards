export interface Contact {
  id: string;
  name: string;
  phone: string;
  avatar?: string;
  lastSeen?: string;
}

export interface Message {
  id: string;
  text: string;
  sender: string;
  timestamp: Date;
  isRead: boolean;
}

export interface Chat {
  id: string;
  contactId: string;
  messages: Message[];
  lastMessage?: Message;
}