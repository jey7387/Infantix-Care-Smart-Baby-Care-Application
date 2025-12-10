import api from './api';
import { Baby } from '../types';

export const babyService = {
  async getBabies(): Promise<{ babies: Baby[] }> {
    const response = await api.get<{ babies: Baby[] }>('/api/babies');
    return response.data;
  },

  async getBaby(id: string): Promise<{ baby: Baby }> {
    const response = await api.get<{ baby: Baby }>(`/api/babies/${id}`);
    return response.data;
  },

  async createBaby(data: {
    name: string;
    dob: string;
    gender?: string;
    avatarColor?: string;
  }): Promise<{ baby: Baby }> {
    const response = await api.post<{ baby: Baby }>('/api/babies', data);
    return response.data;
  },

  async updateBaby(id: string, data: Partial<Baby>): Promise<{ baby: Baby }> {
    const response = await api.put<{ baby: Baby }>(`/api/babies/${id}`, data);
    return response.data;
  },

  async deleteBaby(id: string): Promise<void> {
    await api.delete(`/api/babies/${id}`);
  },
};

