import { useEffect, useMemo, useState } from 'react';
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

type PointType = 'glucose' | 'weight';

const MOBILE_BREAKPOINT = 640;

const buildSmoothLinePath = (points: Array<{ x: number; y: number }>) => {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x} ${points[0].y}`;

  for (let i = 0; i < points.length - 1; i += 1) {
    const current = points[i];
    const next = points[i + 1];
    const controlX = (current.x + next.x) / 2;
    path += ` C ${controlX} ${current.y}, ${controlX} ${next.y}, ${next.x} ${next.y}`;
  }

  return path;
};

const buildAreaPath = (points: Array<{ x: number; y: number }>, baselineY: number) => {
  if (points.length === 0) return '';

  const linePath = buildSmoothLinePath(points);
  const first = points[0];
  const last = points[points.length - 1];

  return `${linePath} L ${last.x} ${baselineY} L ${first.x} ${baselineY} Z`;
};

export const Chart = ({ data, title, height = 360, delay = 0 }: ChartProps) => {
  const isVisible = useAnimateOnMount(delay);
  const [animationProgress, setAnimationProgress] = useState(0);
  const [hoveredPoint, setHoveredPoint] = useState<{ index: number; type: PointType } | null>(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= MOBILE_BREAKPOINT : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`);
    const updateIsMobile = (event?: MediaQueryListEvent) => {
      setIsMobile(event ? event.matches : mediaQuery.matches);
    };

    updateIsMobile();
    mediaQuery.addEventListener('change', updateIsMobile);

    return () => mediaQuery.removeEventListener('change', updateIsMobile);
  }, []);

  useEffect(() => {
    if (!isVisible || data.length === 0) return;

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
  }, [isVisible, data.length]);

  const chartWidth = isMobile ? 520 : 820;
  const chartHeight = isMobile ? 650 : height;
  const padding = isMobile
    ? { top: 34, right: 64, bottom: 60, left: 52 }
    : { top: 64, right: 72, bottom: 52, left: 72 };

  const innerWidth = chartWidth - padding.left - padding.right;
  const innerHeight = chartHeight - padding.top - padding.bottom;
  const plotBottom = padding.top + innerHeight;

  const { glucoseRange, weightRange, xLabels } = useMemo(
    () => ({
      glucoseRange: { min: 2, max: 12 },
      weightRange: { min: 90, max: 115 },
      xLabels: data.map(item => {
        const parsed = new Date(item.date);
        return parsed.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
      }),
    }),
    [data]
  );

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

  const leftScale = Array.from({ length: 6 }, (_, i) => {
    const value = glucoseRange.min + ((glucoseRange.max - glucoseRange.min) / 5) * i;
    return { value: Math.round(value * 10) / 10, y: getGlucoseY(value) };
  });

  const rightScale = Array.from({ length: 6 }, (_, i) => {
    const value = weightRange.min + ((weightRange.max - weightRange.min) / 5) * i;
    return { value: Math.round(value), y: getWeightY(value) };
  });

  const animatedCount = Math.max(1, Math.ceil(data.length * animationProgress));
  const visibleData = data.slice(0, animatedCount);

  const glucosePoints = visibleData
    .map((item, index) =>
      item.glucose === undefined
        ? null
        : { x: getX(index), y: getGlucoseY(item.glucose), value: item.glucose, index }
    )
    .filter((point): point is NonNullable<typeof point> => point !== null);

  const weightPoints = visibleData
    .map((item, index) =>
      item.weight === undefined
        ? null
        : { x: getX(index), y: getWeightY(item.weight), value: item.weight, index }
    )
    .filter((point): point is NonNullable<typeof point> => point !== null);

  const glucoseLinePath = buildSmoothLinePath(glucosePoints);
  const weightLinePath = buildSmoothLinePath(weightPoints);
  const glucoseAreaPath = buildAreaPath(glucosePoints, plotBottom);
  const weightAreaPath = buildAreaPath(weightPoints, plotBottom);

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
        <div className="chart__heading">
          <h3 className="chart__title">{title}</h3>
          <p className="chart__subtitle">Глюкоза и вес по датам</p>
        </div>
        <div className="chart__legend">
          <div className="chart__legend-item chart__legend-item--glucose">
            <span className="chart__legend-dot"></span>
            <span>глюкоза</span>
          </div>
          <div className="chart__legend-item chart__legend-item--weight">
            <span className="chart__legend-dot"></span>
            <span>вес</span>
          </div>
        </div>
      </div>

      <div className="chart__wrapper">
        <svg className="chart__svg" viewBox={`0 0 ${chartWidth} ${chartHeight}`} preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="chart-surface" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#121426" />
              <stop offset="55%" stopColor="#101226" />
              <stop offset="100%" stopColor="#161031" />
            </linearGradient>
            <linearGradient id="chart-glucose-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(59, 183, 255, 0.58)" />
              <stop offset="100%" stopColor="rgba(59, 183, 255, 0.06)" />
            </linearGradient>
            <linearGradient id="chart-weight-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(26, 237, 129, 0.56)" />
              <stop offset="100%" stopColor="rgba(26, 237, 129, 0.05)" />
            </linearGradient>
            <filter id="chart-blue-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation={isMobile ? 8 : 7} result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="chart-green-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation={isMobile ? 7 : 6} result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect x="8" y="8" width={chartWidth - 16} height={chartHeight - 16} rx={isMobile ? 26 : 28} className="chart__panel" />
          <rect x={padding.left} y={padding.top} width={innerWidth} height={innerHeight} rx={isMobile ? 18 : 22} fill="url(#chart-surface)" />

          <text x={padding.left + 18} y={padding.top - (isMobile ? 10 : 16)} className="chart__section-label">
            Глюкоза
          </text>
          <text x={chartWidth - padding.right - 18} y={padding.top - (isMobile ? 10 : 16)} className="chart__section-label chart__section-label--right">
            Вес
          </text>

          {leftScale.map((tick, index) => (
            <g key={`left-scale-${index}`}>
              <line
                x1={padding.left}
                y1={tick.y}
                x2={padding.left + innerWidth}
                y2={tick.y}
                className="chart__grid-line"
              />
              <text x={padding.left - 18} y={tick.y + 5} className="chart__axis-value chart__axis-value--left">
                {tick.value}
              </text>
            </g>
          ))}

          {xLabels.map((label, index) => (
            <g key={`x-label-${index}`}>
              <line
                x1={getX(index)}
                y1={padding.top}
                x2={getX(index)}
                y2={plotBottom}
                className="chart__grid-line chart__grid-line--vertical"
              />
              <text x={getX(index)} y={chartHeight - 18} className="chart__x-label">
                {label}
              </text>
            </g>
          ))}

          {rightScale.map((tick, index) => (
            <text
              key={`right-scale-${index}`}
              x={padding.left + innerWidth + 12}
              y={tick.y + 5}
              className="chart__axis-value chart__axis-value--right"
            >
              {tick.value}
            </text>
          ))}

          {glucoseAreaPath && <path d={glucoseAreaPath} fill="url(#chart-glucose-fill)" className="chart__area chart__area--glucose" />}
          {weightAreaPath && <path d={weightAreaPath} fill="url(#chart-weight-fill)" className="chart__area chart__area--weight" />}

          {glucoseLinePath && (
            <path
              d={glucoseLinePath}
              className="chart__line chart__line--glucose"
              stroke="#24a6ff"
              filter="url(#chart-blue-glow)"
            />
          )}
          {weightLinePath && (
            <path
              d={weightLinePath}
              className="chart__line chart__line--weight"
              stroke="#21df7b"
              filter="url(#chart-green-glow)"
            />
          )}

          {glucosePoints.map(point => {
            const isHovered = hoveredPoint?.index === point.index && hoveredPoint.type === 'glucose';
            return (
              <g key={`glucose-point-${point.index}`}>
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={isHovered ? (isMobile ? 8 : 6.5) : isMobile ? 5.5 : 4.5}
                  className="chart__point chart__point--glucose"
                  onMouseEnter={() => setHoveredPoint({ index: point.index, type: 'glucose' })}
                  onMouseLeave={() => setHoveredPoint(null)}
                />
                {isHovered && (
                  <g className="chart__tooltip">
                    <rect
                      x={point.x - 56}
                      y={point.y - 42}
                      width="112"
                      height="30"
                      rx="10"
                      className="chart__tooltip-box chart__tooltip-box--glucose"
                    />
                    <text x={point.x} y={point.y - 22} className="chart__tooltip-text">
                      {point.value} ммоль/л
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {weightPoints.map(point => {
            const isHovered = hoveredPoint?.index === point.index && hoveredPoint.type === 'weight';
            return (
              <g key={`weight-point-${point.index}`}>
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={isHovered ? (isMobile ? 8 : 6.5) : isMobile ? 5.5 : 4.5}
                  className="chart__point chart__point--weight"
                  onMouseEnter={() => setHoveredPoint({ index: point.index, type: 'weight' })}
                  onMouseLeave={() => setHoveredPoint(null)}
                />
                {isHovered && (
                  <g className="chart__tooltip">
                    <rect
                      x={point.x - 42}
                      y={point.y - 42}
                      width="84"
                      height="30"
                      rx="10"
                      className="chart__tooltip-box chart__tooltip-box--weight"
                    />
                    <text x={point.x} y={point.y - 22} className="chart__tooltip-text">
                      {point.value} кг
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
