import api from './api';
import { Baby } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const babyService = {
  getBabies: async (): Promise<{ babies: Baby[] }> => {
    const response = await api.get('/api/babies');
    return response.data;
  },

  getBaby: async (id: string): Promise<{ baby: Baby }> => {
    const response = await api.get(`/api/babies/${id}`);
    return response.data;
  },

  createBaby: async (data: { name: string; dob: string; gender?: string; avatarColor?: string }): Promise<{ baby: Baby }> => {
    const response = await api.post('/api/babies', data);
    return response.data;
  },

  updateBaby: async (id: string, data: Partial<{ name: string; dob: string; gender?: string; avatarColor?: string }>): Promise<{ baby: Baby }> => {
    const response = await api.put(`/api/babies/${id}`, data);
    return response.data;
  },

  deleteBaby: async (id: string): Promise<void> => {
    await api.delete(`/api/babies/${id}`);
  },

  uploadPhoto: async (babyId: string, file: File): Promise<{ photoUrl: string }> => {
    const formData = new FormData();
    formData.append('photo', file);
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/api/upload/baby-photo/${babyId}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });
    if (!response.ok) {
      throw new Error('Failed to upload photo');
    }
    return response.json();
  },

  removePhoto: async (babyId: string): Promise<void> => {
    await api.delete(`/api/upload/baby-photo/${babyId}`);
  },
};