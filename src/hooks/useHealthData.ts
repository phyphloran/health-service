import { useState, useEffect, useCallback } from 'react';
import type { HealthData, GlucoseEntry, WeightEntry, GlycemicEntry } from '../types';
import { STORAGE_KEY } from '../constants';

const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

const getInitialData = (): HealthData => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return { glucose: [], weight: [], glycemic: [] };
    }
  }
  return { glucose: [], weight: [], glycemic: [] };
};

export const useHealthData = () => {
  const [data, setData] = useState<HealthData>(getInitialData);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const addGlucose = useCallback((entry: Omit<GlucoseEntry, 'id'>) => {
    setData(prev => ({
      ...prev,
      glucose: [{ ...entry, id: generateId() }, ...prev.glucose],
    }));
  }, []);

  const addWeight = useCallback((entry: Omit<WeightEntry, 'id'>) => {
    setData(prev => ({
      ...prev,
      weight: [{ ...entry, id: generateId() }, ...prev.weight],
    }));
  }, []);

  const addGlycemic = useCallback((entry: Omit<GlycemicEntry, 'id'>) => {
    setData(prev => ({
      ...prev,
      glycemic: [{ ...entry, id: generateId() }, ...prev.glycemic],
    }));
  }, []);

  const deleteGlucose = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      glucose: prev.glucose.filter(e => e.id !== id),
    }));
  }, []);

  const deleteWeight = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      weight: prev.weight.filter(e => e.id !== id),
    }));
  }, []);

  const deleteGlycemic = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      glycemic: prev.glycemic.filter(e => e.id !== id),
    }));
  }, []);

  return {
    data,
    addGlucose,
    addWeight,
    addGlycemic,
    deleteGlucose,
    deleteWeight,
    deleteGlycemic,
  };
};
