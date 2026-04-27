import { Request } from 'express';

export interface AuthPayload {
  userId:    string;
  email:     string;
  role:      'STUDENT' | 'ADMIN';
  sectionId: string | null;
}

export interface AuthRequest extends Request {
  user: AuthPayload;
}

export type Theme = 'SPRING' | 'FANTASY' | 'NIGHT' | 'AUTUMN';

export interface Section {
  id:         string;
  name:       string;
  code:       string;
  theme:      Theme;
  created_at: Date;
}

export interface User {
  id:           string;
  name:         string;
  email:        string;
  role:         'STUDENT' | 'ADMIN';
  section_id:   string | null;
  flower_color: string;
  created_at:   Date;
}

export interface Message {
  id:                     string;
  sender_id:              string | null;
  receiver_id:            string;
  content:                string;
  is_anonymous:           number;
  is_featured:            number;
  time_capsule_unlock_at: Date | null;
  created_at:             Date;
}

export interface Reaction {
  id:         string;
  message_id: string;
  user_id:    string;
  emoji:      string;
  created_at: Date;
}

export type Badge = 'MOST_LOVED' | 'FEATURED' | 'NEW_BLOOM' | 'STORYTELLER';

export interface FlowerData {
  userId:       string;
  name:         string;
  flowerColor:  string;
  messageCount: number;
  joinedAt:     string;
  badges:       Badge[];
}
