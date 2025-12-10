import api from './api';
import { CryAnalysis, DashboardData } from '../types';

export interface AIAssistantResponse {
  message: string;
  suggestions?: string[];
  navigation?: {
    route: string;
    label: string;
  };
}

export interface GuideResponse {
  answer: string;
  articles?: Array<{
    title: string;
    source: string;
    url: string;
  }>;
}

export const aiService = {
  async analyzeCry(babyId: string, audioFile: File): Promise<{ analysis: CryAnalysis }> {
    const formData = new FormData();
    formData.append('audio', audioFile);
    formData.append('babyId', babyId);
    const response = await api.post<{ analysis: CryAnalysis }>('/api/cry/analyze', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  async askAssistant(babyId: string | undefined, message: string): Promise<AIAssistantResponse> {
    const response = await api.post<AIAssistantResponse>('/api/ai/assistant', {
      babyId,
      message,
    });
    return response.data;
  },

  async askGuide(babyId: string, question: string): Promise<GuideResponse> {
    const response = await api.post<GuideResponse>('/api/guide/ask', {
      babyId,
      question,
    });
    return response.data;
  },

  async getDashboardData(babyId: string): Promise<DashboardData> {
    const response = await api.get<DashboardData>(`/api/ai/dashboard?babyId=${babyId}`);
    return response.data;
  },
};

