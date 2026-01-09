import api from './api';
import { FeedingSession, DiaperLog, SleepSession, GrowthEntry } from '../types';

export const trackerService = {
  // Feeding
  async getFeedings(babyId: string, from?: string, to?: string): Promise<{ feedings: FeedingSession[] }> {
    const params = new URLSearchParams({ babyId });
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    const response = await api.get<{ feedings: FeedingSession[] }>(`/api/feeding?${params}`);
    return response.data;
  },

  async createFeeding(data: {
    babyId: string;
    type: 'nursing' | 'bottle' | 'solids';
    startTime: string;
    endTime?: string;
    durationSeconds?: number;
    side?: 'left' | 'right' | 'both';
    quantity?: number;
    notes?: string;
  }): Promise<{ feeding: FeedingSession }> {
    const response = await api.post<{ feeding: FeedingSession }>('/api/feeding', data);
    return response.data;
  },

  async deleteFeeding(id: string): Promise<{ message: string }> {
    const response = await api.delete<{ message: string }>(`/api/feeding/${id}`);
    return response.data;
  },

  // Diaper
  async getDiapers(babyId: string, from?: string, to?: string): Promise<{ diapers: DiaperLog[] }> {
    const params = new URLSearchParams({ babyId });
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    const response = await api.get<{ diapers: DiaperLog[] }>(`/api/diapers?${params}`);
    return response.data;
  },

  async createDiaper(data: {
    babyId: string;
    type: 'wet' | 'dirty' | 'mixed';
    timestamp?: string;
    notes?: string;
  }): Promise<{ diaper: DiaperLog }> {
    const response = await api.post<{ diaper: DiaperLog }>('/api/diapers', data);
    return response.data;
  },

  async deleteDiaper(id: string): Promise<{ message: string }> {
    const response = await api.delete<{ message: string }>(`/api/diapers/${id}`);
    return response.data;
  },

  // Sleep
  async getSleepSessions(babyId: string, from?: string, to?: string): Promise<{ sessions: SleepSession[] }> {
    const params = new URLSearchParams({ babyId });
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    const response = await api.get<{ sessions: SleepSession[] }>(`/api/sleep?${params}`);
    return response.data;
  },

  async createSleep(data: {
    babyId: string;
    startTime: string;
    endTime?: string;
    durationSeconds?: number;
    classification: 'nap' | 'night';
    notes?: string;
  }): Promise<{ session: SleepSession }> {
    const response = await api.post<{ session: SleepSession }>('/api/sleep', data);
    return response.data;
  },

  async deleteSleep(id: string): Promise<{ message: string }> {
    const response = await api.delete<{ message: string }>(`/api/sleep/${id}`);
    return response.data;
  },

  // Growth
  async getGrowthEntries(babyId: string, from?: string, to?: string): Promise<{ entries: GrowthEntry[] }> {
    const params = new URLSearchParams({ babyId });
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    const response = await api.get<{ entries: GrowthEntry[] }>(`/api/growth?${params}`);
    return response.data;
  },

  async createGrowth(data: {
    babyId: string;
    date?: string;
    weightKg?: number;
    heightCm?: number;
    headCircumferenceCm?: number;
    notes?: string;
  }): Promise<{ entry: GrowthEntry }> {
    const response = await api.post<{ entry: GrowthEntry }>('/api/growth', data);
    return response.data;
  },
};