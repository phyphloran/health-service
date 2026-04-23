import type { GlucoseEntry, WeightEntry, ChartDataPoint } from '../types';
import { GLUCOSE_NORMAL_RANGE, GLYCEMIC_INDEX_LEVELS } from '../constants';

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
  });
};

export const formatFullDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

export const getGlucoseStatus = (value: number): 'normal' | 'warning' | 'danger' => {
  if (value >= GLUCOSE_NORMAL_RANGE.min && value <= GLUCOSE_NORMAL_RANGE.max) {
    return 'normal';
  }
  if (value <= GLUCOSE_NORMAL_RANGE.warningMax) {
    return 'warning';
  }
  return 'danger';
};

export const getGlucoseStatusColor = (status: 'normal' | 'warning' | 'danger'): string => {
  const colors = {
    normal: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
  };
  return colors[status];
};

export const getGlycemicLevel = (gi: number): { label: string; color: string } => {
  if (gi <= GLYCEMIC_INDEX_LEVELS.low.max) {
    return { label: GLYCEMIC_INDEX_LEVELS.low.label, color: GLYCEMIC_INDEX_LEVELS.low.color };
  }
  if (gi <= GLYCEMIC_INDEX_LEVELS.medium.max) {
    return { label: GLYCEMIC_INDEX_LEVELS.medium.label, color: GLYCEMIC_INDEX_LEVELS.medium.color };
  }
  return { label: GLYCEMIC_INDEX_LEVELS.high.label, color: GLYCEMIC_INDEX_LEVELS.high.color };
};

export const prepareGlucoseChartData = (entries: GlucoseEntry[]): ChartDataPoint[] => {
  const sorted = [...entries].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  
  return sorted.slice(-14).map(entry => ({
    date: formatDate(entry.date),
    value: entry.value,
    label: `${entry.value} ммоль/л`,
  }));
};

export const prepareWeightChartData = (entries: WeightEntry[]): ChartDataPoint[] => {
  const sorted = [...entries].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  
  return sorted.slice(-14).map(entry => ({
    date: formatDate(entry.date),
    value: entry.value,
    label: `${entry.value} кг`,
  }));
};

export const calculateStats = (values: number[]): { avg: number; min: number; max: number } => {
  if (values.length === 0) {
    return { avg: 0, min: 0, max: 0 };
  }
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const min = Math.min(...values);
  const max = Math.max(...values);
  return { avg: Number(avg.toFixed(1)), min, max };
};

export const getTodayDate = (): string => {
  return new Date().toISOString().split('T')[0];
};

export const getCurrentTime = (): string => {
  return new Date().toTimeString().slice(0, 5);
};

export const formatDateRu = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

export interface CombinedChartPoint {
  date: string;
  glucose?: number;
  weight?: number;
}

export const prepareCombinedChartData = (
  glucoseEntries: GlucoseEntry[],
  weightEntries: WeightEntry[]
): CombinedChartPoint[] => {
  const dateMap = new Map<string, CombinedChartPoint>();

  glucoseEntries.forEach(entry => {
    const existing = dateMap.get(entry.date) || { date: entry.date };
    existing.glucose = entry.value;
    dateMap.set(entry.date, existing);
  });

  weightEntries.forEach(entry => {
    const existing = dateMap.get(entry.date) || { date: entry.date };
    existing.weight = entry.value;
    dateMap.set(entry.date, existing);
  });

  return Array.from(dateMap.values())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-14);
};
