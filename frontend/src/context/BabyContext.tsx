import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Baby } from '../types';
import { babyService } from '../services/babyService';
import { useAuth } from './AuthContext';

interface BabyContextType {
  selectedBaby: Baby | null;
  babies: Baby[];
  setSelectedBaby: (baby: Baby | null) => void;
  refreshBabies: () => Promise<void>;
  loading: boolean;
}

const BabyContext = createContext<BabyContextType | undefined>(undefined);

export const BabyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [babies, setBabies] = useState<Baby[]>([]);
  const [selectedBaby, setSelectedBabyState] = useState<Baby | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshBabies = async () => {
    if (!user) return;
    try {
      const { babies } = await babyService.getBabies();
      setBabies(babies);
      
      // Restore selected baby from localStorage or select first
      const storedBabyId = localStorage.getItem('selectedBabyId');
      const baby = storedBabyId 
        ? babies.find(b => b.id === storedBabyId) || babies[0] || null
        : babies[0] || null;
      setSelectedBabyState(baby);
      if (baby) {
        localStorage.setItem('selectedBabyId', baby.id);
      }
    } catch (error) {
      console.error('Failed to fetch babies:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      refreshBabies();
    }
  }, [user]);

  const setSelectedBaby = (baby: Baby | null) => {
    setSelectedBabyState(baby);
    if (baby) {
      localStorage.setItem('selectedBabyId', baby.id);
    } else {
      localStorage.removeItem('selectedBabyId');
    }
  };

  return (
    <BabyContext.Provider value={{ selectedBaby, babies, setSelectedBaby, refreshBabies, loading }}>
      {children}
    </BabyContext.Provider>
  );
};

export const useBaby = () => {
  const context = useContext(BabyContext);
  if (!context) {
    throw new Error('useBaby must be used within BabyProvider');
  }
  return context;
};

