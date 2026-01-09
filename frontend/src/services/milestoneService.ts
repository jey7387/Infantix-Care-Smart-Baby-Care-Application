import api from './api';

export interface Milestone {
  id: string;
  title: string;
  description: string;
  category: 'Motor' | 'Cognitive' | 'Social' | 'Communication' | 'Health';
  completed?: boolean;
  completedAt?: string | null;
  status?: 'past' | 'current' | 'upcoming';
  isCustom?: boolean;
}

export interface AgeGroup {
  ageGroup: string;
  displayName: string;
  milestones: Milestone[];
  progress?: {
    completed: number;
    total: number;
    percentage: number;
  };
  isCurrent?: boolean;
  isPast?: boolean;
  isUpcoming?: boolean;
}

export interface MilestonesResponse {
  milestones: AgeGroup[];
  currentAgeGroup: string;
  babyAge: {
    months: number;
    years: number;
    display: string;
  };
}

export const milestoneService = {
  async getMilestones(babyId: string): Promise<MilestonesResponse> {
    const response = await api.get<MilestonesResponse>(`/api/milestones?babyId=${babyId}`);
    return response.data;
  },

  async toggleMilestone(
    babyId: string,
    milestoneId: string,
    completed: boolean,
    ageGroup: string
  ): Promise<{ milestone: any }> {
    const response = await api.post('/api/milestones/check', {
      babyId,
      milestoneId,
      completed,
      ageGroup,
    });
    return response.data;
  },

  async createCustomMilestone(data: {
    babyId: string;
    title: string;
    date: string;
    category?: string;
    notes?: string;
    ageGroup: string;
  }): Promise<{ milestone: any }> {
    const response = await api.post('/api/milestones/custom', data);
    return response.data;
  },

  async deleteCustomMilestone(milestoneId: string): Promise<void> {
    await api.delete(`/api/milestones/custom/${milestoneId}`);
  },
};