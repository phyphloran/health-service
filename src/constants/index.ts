import type { MealTypeLabels } from '../types';

export const MEAL_TYPE_LABELS: MealTypeLabels = {
  fasting: 'Натощак',
  before_meal: 'До еды',
  after_meal: 'После еды',
  bedtime: 'Перед сном',
};

export const GLUCOSE_NORMAL_RANGE = {
  min: 3.9,
  max: 5.5,
  warningMax: 7.0,
};

export const GLYCEMIC_INDEX_LEVELS = {
  low: { max: 55, label: 'Низкий', color: '#10b981' },
  medium: { max: 69, label: 'Средний', color: '#f59e0b' },
  high: { max: 100, label: 'Высокий', color: '#ef4444' },
};

export const STORAGE_KEY = 'healthtrack_data';

export const ANIMATION_DURATION = {
  fast: 200,
  normal: 300,
  slow: 500,
};
