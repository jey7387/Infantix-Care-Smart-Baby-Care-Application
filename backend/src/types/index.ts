import { Request } from 'express';
import { JwtPayload } from 'jsonwebtoken';

export interface AuthRequest extends Request {
  userId?: string;
  user?: {
    id: string;
    email: string;
    name: string;
  };
}

export interface JWTPayload extends JwtPayload {
  userId: string;
  email: string;
}

export interface FeedingSessionInput {
  babyId: string;
  type: 'nursing' | 'bottle' | 'solids';
  startTime: string;
  endTime?: string;
  durationSeconds?: number;
  notes?: string;
}

export interface DiaperLogInput {
  babyId: string;
  type: 'wet' | 'dirty' | 'mixed';
  timestamp?: string;
  notes?: string;
}

export interface SleepSessionInput {
  babyId: string;
  startTime: string;
  endTime?: string;
  durationSeconds?: number;
  classification: 'nap' | 'night';
  notes?: string;
}

export interface GrowthEntryInput {
  babyId: string;
  date?: string;
  weightKg?: number;
  heightCm?: number;
  headCircumferenceCm?: number;
  notes?: string;
}

export interface CryAnalysisInput {
  babyId: string;
  audioMeta?: {
    filename?: string;
    duration?: number;
  };
}

export interface ReminderInput {
  babyId: string;
  type: 'feeding' | 'sleep' | 'vaccination' | 'custom';
  config: {
    frequency?: string;
    time?: string;
    message?: string;
    date?: string;
    hours?: number;
  };
  isActive?: boolean;
}

export interface GuideQuestionInput {
  babyId: string;
  question: string;
}

export interface AIAssistantInput {
  babyId?: string;
  message: string;
  context?: string;
}

