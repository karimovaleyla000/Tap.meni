export type ItemType = "pet" | "key" | "bag" | "wallet" | "electronics" | "documents" | "bicycle" | "laptop" | "stroller" | "other";

export interface Profile {
  user_id: string;
  display_name: string;
  email_notifications: boolean;
  consented_at: string | null;
  deletion_requested_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Item {
  id: string;
  owner_id: string;
  code: string;
  name: string;
  type: ItemType;
  note: string | null;
  photo_path: string | null;
  phone: string | null;
  show_call: boolean;
  show_whatsapp: boolean;
  breed: string | null;
  color: string | null;
  age_text: string | null;
  temperament: string | null;
  is_active: boolean;
  is_lost: boolean;
  lost_date: string | null;
  lost_message: string | null;
  reward_note: string | null;
  scan_count: number;
  created_at: string;
  updated_at: string;
}

export interface ItemWithMeta extends Item {
  unread_count?: number;
  photo_url?: string | null;
}

export type ConversationStatus = "open" | "closed" | "reported";

export interface Conversation {
  id: string;
  item_id: string;
  token_hash: string;
  finder_name: string | null;
  status: ConversationStatus;
  last_notified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender: "owner" | "finder";
  body: string;
  latitude: number | null;
  longitude: number | null;
  read_at: string | null;
  created_at: string;
}
