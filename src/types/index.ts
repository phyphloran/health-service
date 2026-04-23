export interface GlucoseEntry {
  id: string;
  value: number;
  date: string;
  time: string;
  mealType: 'fasting' | 'before_meal' | 'after_meal' | 'bedtime';
  notes?: string;
}

export interface WeightEntry {
  id: string;
  value: number;
  date: string;
  notes?: string;
}

export interface GlycemicEntry {
  id: string;
  foodName: string;
  glycemicIndex: number;
  portion: number;
  date: string;
  time: string;
}

export interface HealthData {
  glucose: GlucoseEntry[];
  weight: WeightEntry[];
  glycemic: GlycemicEntry[];
}

export type MealTypeLabels = {
  [key in GlucoseEntry['mealType']]: string;
};

export interface ChartDataPoint {
  date: string;
  value: number;
  label?: string;
}
