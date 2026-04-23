import type { ReactNode } from 'react';
import { useAnimateOnMount } from '../../hooks';
import './StatCard.scss';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  delay?: number;
  color?: 'primary' | 'success' | 'warning' | 'danger';
}

export const StatCard = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  delay = 0,
  color = 'primary',
}: StatCardProps) => {
  const isVisible = useAnimateOnMount(delay);

  return (
    <div className={`stat-card stat-card--${color} ${isVisible ? 'stat-card--visible' : ''}`}>
      <div className="stat-card__header">
        <div className="stat-card__icon">{icon}</div>
        <span className="stat-card__title">{title}</span>
      </div>
      <div className="stat-card__body">
        <span className="stat-card__value">{value}</span>
        {subtitle && <span className="stat-card__subtitle">{subtitle}</span>}
      </div>
      {trend && (
        <div className={`stat-card__trend ${trend.isPositive ? 'stat-card__trend--positive' : 'stat-card__trend--negative'}`}>
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d={trend.isPositive 
                ? "M7 17L17 7M17 7H7M17 7V17" 
                : "M7 7L17 17M17 17H7M17 17V7"
              }
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{Math.abs(trend.value)}%</span>
        </div>
      )}
      <div className="stat-card__glow" />
    </div>
  );
};
