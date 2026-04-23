import { useEffect, useRef, useState } from 'react';
import { ChartDataPoint } from '../../types';
import { useAnimateOnMount } from '../../hooks';
import './Chart.scss';

interface ChartProps {
  data: ChartDataPoint[];
  title: string;
  color?: string;
  gradientId?: string;
  unit?: string;
  height?: number;
  showArea?: boolean;
  delay?: number;
  normalRange?: { min: number; max: number };
}

export const Chart = ({
  data,
  title,
  color = '#6366f1',
  gradientId = 'chart-gradient',
  unit = '',
  height = 200,
  showArea = true,
  delay = 0,
  normalRange,
}: ChartProps) => {
  const isVisible = useAnimateOnMount(delay);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [animationProgress, setAnimationProgress] = useState(0);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (isVisible) {
      const duration = 1000;
      const startTime = Date.now();
      
      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        setAnimationProgress(progress);
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };
      
      requestAnimationFrame(animate);
    }
  }, [isVisible]);

  if (data.length === 0) {
    return (
      <div className={`chart ${isVisible ? 'chart--visible' : ''}`}>
        <h3 className="chart__title">{title}</h3>
        <div className="chart__empty">
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 3V21H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M7 16L12 11L15 14L21 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span>Нет данных для отображения</span>
        </div>
      </div>
    );
  }

  const padding = { top: 20, right: 20, bottom: 40, left: 50 };
  const width = 100;
  const chartHeight = height;
  const chartWidth = width;
  
  const values = data.map(d => d.value);
  const minValue = Math.min(...values) * 0.9;
  const maxValue = Math.max(...values) * 1.1;
  const valueRange = maxValue - minValue || 1;

  const getX = (index: number) => {
    const innerWidth = chartWidth - padding.left - padding.right;
    return padding.left + (index / (data.length - 1 || 1)) * innerWidth;
  };

  const getY = (value: number) => {
    const innerHeight = chartHeight - padding.top - padding.bottom;
    return padding.top + innerHeight - ((value - minValue) / valueRange) * innerHeight;
  };

  const animatedData = data.slice(0, Math.ceil(data.length * animationProgress));
  
  const linePath = animatedData
    .map((point, i) => {
      const x = getX(i);
      const y = getY(point.value);
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');

  const areaPath = animatedData.length > 0
    ? `${linePath} L ${getX(animatedData.length - 1)} ${chartHeight - padding.bottom} L ${padding.left} ${chartHeight - padding.bottom} Z`
    : '';

  const gridLines = 5;
  const gridValues = Array.from({ length: gridLines }, (_, i) => {
    const value = minValue + (valueRange / (gridLines - 1)) * i;
    return { value, y: getY(value) };
  });

  return (
    <div className={`chart ${isVisible ? 'chart--visible' : ''}`}>
      <h3 className="chart__title">{title}</h3>
      <div className="chart__wrapper">
        <svg
          ref={svgRef}
          className="chart__svg"
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.3" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Grid lines */}
          {gridValues.map((grid, i) => (
            <g key={i}>
              <line
                x1={padding.left}
                y1={grid.y}
                x2={chartWidth - padding.right}
                y2={grid.y}
                className="chart__grid-line"
              />
              <text
                x={padding.left - 8}
                y={grid.y}
                className="chart__axis-label"
                textAnchor="end"
                dominantBaseline="middle"
              >
                {grid.value.toFixed(1)}
              </text>
            </g>
          ))}

          {/* Normal range */}
          {normalRange && (
            <rect
              x={padding.left}
              y={getY(normalRange.max)}
              width={chartWidth - padding.left - padding.right}
              height={getY(normalRange.min) - getY(normalRange.max)}
              className="chart__normal-range"
            />
          )}

          {/* Area */}
          {showArea && areaPath && (
            <path
              d={areaPath}
              fill={`url(#${gradientId})`}
              className="chart__area"
            />
          )}

          {/* Line */}
          <path
            d={linePath}
            fill="none"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="chart__line"
            filter="url(#glow)"
          />

          {/* Data points */}
          {animatedData.map((point, i) => (
            <g key={i}>
              <circle
                cx={getX(i)}
                cy={getY(point.value)}
                r={hoveredIndex === i ? 6 : 4}
                fill={color}
                className="chart__point"
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
              />
              {hoveredIndex === i && (
                <g className="chart__tooltip">
                  <rect
                    x={getX(i) - 25}
                    y={getY(point.value) - 35}
                    width="50"
                    height="24"
                    rx="4"
                    fill="rgba(26, 26, 37, 0.95)"
                    stroke={color}
                    strokeWidth="1"
                  />
                  <text
                    x={getX(i)}
                    y={getY(point.value) - 19}
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="3"
                    fontWeight="600"
                  >
                    {point.value} {unit}
                  </text>
                </g>
              )}
            </g>
          ))}

          {/* X-axis labels */}
          {data.map((point, i) => (
            <text
              key={i}
              x={getX(i)}
              y={chartHeight - padding.bottom + 15}
              className="chart__axis-label"
              textAnchor="middle"
            >
              {point.date}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
};
