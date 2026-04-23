import { useEffect, useState, useMemo } from 'react';
import { useAnimateOnMount } from '../../hooks';
import './Chart.scss';

interface DataPoint {
  date: string;
  glucose?: number;
  weight?: number;
}

interface ChartProps {
  data: DataPoint[];
  title: string;
  height?: number;
  delay?: number;
}

export const Chart = ({ data, title, height = 350, delay = 0 }: ChartProps) => {
  const isVisible = useAnimateOnMount(delay);
  const [animationProgress, setAnimationProgress] = useState(0);
  const [hoveredPoint, setHoveredPoint] = useState<{ index: number; type: 'glucose' | 'weight' } | null>(null);

  useEffect(() => {
    if (isVisible && data.length > 0) {
      const duration = 1200;
      const startTime = Date.now();

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setAnimationProgress(eased);

        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };

      requestAnimationFrame(animate);
    }
  }, [isVisible, data.length]);

  const padding = { top: 40, right: 60, bottom: 50, left: 60 };
  const chartWidth = 600;
  const chartHeight = height;
  const innerWidth = chartWidth - padding.left - padding.right;
  const innerHeight = chartHeight - padding.top - padding.bottom;

  const { glucoseRange, weightRange, xLabels } = useMemo(() => {
    const glucoseValues = data.map(d => d.glucose).filter((v): v is number => v !== undefined);
    const weightValues = data.map(d => d.weight).filter((v): v is number => v !== undefined);

    const gMin = glucoseValues.length > 0 ? Math.floor(Math.min(...glucoseValues) - 1) : 0;
    const gMax = glucoseValues.length > 0 ? Math.ceil(Math.max(...glucoseValues) + 1) : 10;
    const wMin = weightValues.length > 0 ? Math.floor(Math.min(...weightValues) - 5) : 50;
    const wMax = weightValues.length > 0 ? Math.ceil(Math.max(...weightValues) + 5) : 100;

    return {
      glucoseRange: { min: gMin, max: gMax },
      weightRange: { min: wMin, max: wMax },
      xLabels: data.map(d => {
        const date = new Date(d.date);
        return date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
      }),
    };
  }, [data]);

  const getX = (index: number) => {
    if (data.length === 1) return padding.left + innerWidth / 2;
    return padding.left + (index / (data.length - 1)) * innerWidth;
  };

  const getGlucoseY = (value: number) => {
    const range = glucoseRange.max - glucoseRange.min || 1;
    return padding.top + innerHeight - ((value - glucoseRange.min) / range) * innerHeight;
  };

  const getWeightY = (value: number) => {
    const range = weightRange.max - weightRange.min || 1;
    return padding.top + innerHeight - ((value - weightRange.min) / range) * innerHeight;
  };

  const glucoseGridLines = 6;
  const weightGridLines = 6;

  const glucoseGridValues = Array.from({ length: glucoseGridLines }, (_, i) => {
    const value = glucoseRange.min + ((glucoseRange.max - glucoseRange.min) / (glucoseGridLines - 1)) * i;
    return { value: Math.round(value * 10) / 10, y: getGlucoseY(value) };
  });

  const weightGridValues = Array.from({ length: weightGridLines }, (_, i) => {
    const value = weightRange.min + ((weightRange.max - weightRange.min) / (weightGridLines - 1)) * i;
    return { value: Math.round(value), y: getWeightY(value) };
  });

  const animatedDataCount = Math.ceil(data.length * animationProgress);

  const glucosePath = data
    .slice(0, animatedDataCount)
    .filter(d => d.glucose !== undefined)
    .map((d, i) => {
      const originalIndex = data.findIndex(item => item === d);
      const x = getX(originalIndex);
      const y = getGlucoseY(d.glucose!);
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');

  const weightPath = data
    .slice(0, animatedDataCount)
    .filter(d => d.weight !== undefined)
    .map((d, i) => {
      const originalIndex = data.findIndex(item => item === d);
      const x = getX(originalIndex);
      const y = getWeightY(d.weight!);
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');

  if (data.length === 0) {
    return (
      <div className={`chart ${isVisible ? 'chart--visible' : ''}`}>
        <h3 className="chart__title">{title}</h3>
        <div className="chart__empty">
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 3V21H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M7 16L12 11L15 14L21 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>Добавьте данные для отображения графика</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`chart ${isVisible ? 'chart--visible' : ''}`}>
      <div className="chart__header">
        <h3 className="chart__title">{title}</h3>
        <div className="chart__legend">
          <div className="chart__legend-item chart__legend-item--glucose">
            <span className="chart__legend-dot"></span>
            Глюкоза (ммоль/л)
          </div>
          <div className="chart__legend-item chart__legend-item--weight">
            <span className="chart__legend-dot"></span>
            Вес (кг)
          </div>
        </div>
      </div>

      <div className="chart__wrapper">
        <svg
          className="chart__svg"
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Background */}
          <rect
            x={padding.left}
            y={padding.top}
            width={innerWidth}
            height={innerHeight}
            fill="#1a1a2e"
            rx="4"
          />

          {/* Grid lines */}
          {glucoseGridValues.map((grid, i) => (
            <line
              key={`grid-${i}`}
              x1={padding.left}
              y1={grid.y}
              x2={padding.left + innerWidth}
              y2={grid.y}
              stroke="#2a2a40"
              strokeWidth="1"
            />
          ))}

          {/* Vertical grid lines */}
          {data.map((_, i) => (
            <line
              key={`vgrid-${i}`}
              x1={getX(i)}
              y1={padding.top}
              x2={getX(i)}
              y2={padding.top + innerHeight}
              stroke="#2a2a40"
              strokeWidth="1"
            />
          ))}

          {/* Y-axis left (Glucose) */}
          <line
            x1={padding.left}
            y1={padding.top}
            x2={padding.left}
            y2={padding.top + innerHeight}
            stroke="#4a4a6a"
            strokeWidth="2"
          />
          <text
            x={padding.left - 45}
            y={padding.top + innerHeight / 2}
            fill="#ef4444"
            fontSize="12"
            fontWeight="600"
            textAnchor="middle"
            transform={`rotate(-90, ${padding.left - 45}, ${padding.top + innerHeight / 2})`}
          >
            Y (Глюкоза)
          </text>
          {glucoseGridValues.map((grid, i) => (
            <text
              key={`glabel-${i}`}
              x={padding.left - 10}
              y={grid.y + 4}
              fill="#ef4444"
              fontSize="11"
              textAnchor="end"
              fontWeight="500"
            >
              {grid.value}
            </text>
          ))}

          {/* Y-axis right (Weight) */}
          <line
            x1={padding.left + innerWidth}
            y1={padding.top}
            x2={padding.left + innerWidth}
            y2={padding.top + innerHeight}
            stroke="#4a4a6a"
            strokeWidth="2"
          />
          <text
            x={padding.left + innerWidth + 45}
            y={padding.top + innerHeight / 2}
            fill="#3b82f6"
            fontSize="12"
            fontWeight="600"
            textAnchor="middle"
            transform={`rotate(90, ${padding.left + innerWidth + 45}, ${padding.top + innerHeight / 2})`}
          >
            Y (Вес)
          </text>
          {weightGridValues.map((grid, i) => (
            <text
              key={`wlabel-${i}`}
              x={padding.left + innerWidth + 10}
              y={grid.y + 4}
              fill="#3b82f6"
              fontSize="11"
              textAnchor="start"
              fontWeight="500"
            >
              {grid.value}
            </text>
          ))}

          {/* X-axis */}
          <line
            x1={padding.left}
            y1={padding.top + innerHeight}
            x2={padding.left + innerWidth}
            y2={padding.top + innerHeight}
            stroke="#4a4a6a"
            strokeWidth="2"
          />
          <text
            x={padding.left + innerWidth / 2}
            y={chartHeight - 8}
            fill="#9ca3af"
            fontSize="12"
            fontWeight="600"
            textAnchor="middle"
          >
            X (Дата)
          </text>
          {xLabels.map((label, i) => (
            <text
              key={`xlabel-${i}`}
              x={getX(i)}
              y={padding.top + innerHeight + 20}
              fill="#9ca3af"
              fontSize="10"
              textAnchor="middle"
            >
              {label}
            </text>
          ))}

          {/* Glucose line */}
          {glucosePath && (
            <path
              d={glucosePath}
              fill="none"
              stroke="#ef4444"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="chart__line"
            />
          )}

          {/* Weight line */}
          {weightPath && (
            <path
              d={weightPath}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="chart__line"
            />
          )}

          {/* Glucose points */}
          {data.slice(0, animatedDataCount).map((d, i) => {
            if (d.glucose === undefined) return null;
            const x = getX(i);
            const y = getGlucoseY(d.glucose);
            const isHovered = hoveredPoint?.index === i && hoveredPoint?.type === 'glucose';
            return (
              <g key={`gpoint-${i}`}>
                <circle
                  cx={x}
                  cy={y}
                  r={isHovered ? 8 : 6}
                  fill="#ef4444"
                  stroke="#1a1a2e"
                  strokeWidth="2"
                  className="chart__point"
                  onMouseEnter={() => setHoveredPoint({ index: i, type: 'glucose' })}
                  onMouseLeave={() => setHoveredPoint(null)}
                />
                {isHovered && (
                  <g className="chart__tooltip">
                    <rect
                      x={x - 40}
                      y={y - 35}
                      width="80"
                      height="26"
                      rx="6"
                      fill="#1f1f35"
                      stroke="#ef4444"
                      strokeWidth="1"
                    />
                    <text x={x} y={y - 17} fill="#fff" fontSize="12" fontWeight="600" textAnchor="middle">
                      {d.glucose} ммоль/л
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Weight points */}
          {data.slice(0, animatedDataCount).map((d, i) => {
            if (d.weight === undefined) return null;
            const x = getX(i);
            const y = getWeightY(d.weight);
            const isHovered = hoveredPoint?.index === i && hoveredPoint?.type === 'weight';
            return (
              <g key={`wpoint-${i}`}>
                <circle
                  cx={x}
                  cy={y}
                  r={isHovered ? 8 : 6}
                  fill="#3b82f6"
                  stroke="#1a1a2e"
                  strokeWidth="2"
                  className="chart__point"
                  onMouseEnter={() => setHoveredPoint({ index: i, type: 'weight' })}
                  onMouseLeave={() => setHoveredPoint(null)}
                />
                {isHovered && (
                  <g className="chart__tooltip">
                    <rect
                      x={x - 35}
                      y={y - 35}
                      width="70"
                      height="26"
                      rx="6"
                      fill="#1f1f35"
                      stroke="#3b82f6"
                      strokeWidth="1"
                    />
                    <text x={x} y={y - 17} fill="#fff" fontSize="12" fontWeight="600" textAnchor="middle">
                      {d.weight} кг
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
