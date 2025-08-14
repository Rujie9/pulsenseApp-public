export interface Message {
  id: number;
  conversation_id: number;
  sender_id: string;
  message: string;
  sent_at: string;
  status: "sent" | "delivered" | "read";
  file_url?: string;
  file_type?: string;
  file_name?: string;
}

export interface Conversation {
  id: number;
  created_at: string;
  updated_at: string;
  is_group: boolean;
  title?: string;
}

export interface ConversationMember {
  id: number;
  conversation_id: number;
  user_id: string;
  joined_at: string;
}

export interface UserContact {
  id: number;
  user_id: string;
  contact_id: string;
  type: "friend" | "blocked";
  status: "pending" | "accepted" | "declined";
  note?: string;
  created_at: string;
  updated_at: string;
}

export interface ConversationWithDetails extends Conversation {
  members: ConversationMember[];
  lastMessage?: Message;
  unreadCount: number;
  otherUser?: {
    user_id: string;
    name: string;
    user_name: string;
    email: string;
  };
}

export interface ContactWithDetails extends UserContact {
  contact_user: {
    user_id: string;
    name: string;
    user_name: string;
    email: string;
  };
}

export interface ChatUser {
  user_id: string;
  name: string;
  user_name: string;
  email: string;
  avatar?: string;
  isOnline?: boolean;
  lastSeen?: string;
  contactStatus?: "friend" | "pending" | "blocked" | null;
}
