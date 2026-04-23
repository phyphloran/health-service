import { useHealthData } from '../../hooks';
import { prepareCombinedChartData, calculateStats } from '../../utils';
import { GLUCOSE_NORMAL_RANGE } from '../../constants';
import { StatCard } from '../StatCard';
import { Chart } from '../Chart';
import { DataTable } from '../DataTable';
import { GlycemicTable } from '../GlycemicTable';
import './Dashboard.scss';

export const Dashboard = () => {
  const {
    data,
    addGlucose,
    addWeight,
    deleteGlucose,
    deleteWeight,
  } = useHealthData();

  const combinedChartData = prepareCombinedChartData(data.glucose, data.weight);

  const glucoseValues = data.glucose.map(e => e.value);
  const weightValues = data.weight.map(e => e.value);

  const glucoseStats = calculateStats(glucoseValues);
  const weightStats = calculateStats(weightValues);

  const lastGlucose = data.glucose[0];
  const lastWeight = data.weight[0];

  const getGlucoseTrend = () => {
    if (data.glucose.length < 2) return undefined;
    const current = data.glucose[0].value;
    const previous = data.glucose[1].value;
    const change = ((current - previous) / previous) * 100;
    return { value: Math.abs(Number(change.toFixed(1))), isPositive: change < 0 };
  };

  const getWeightTrend = () => {
    if (data.weight.length < 2) return undefined;
    const current = data.weight[0].value;
    const previous = data.weight[1].value;
    const change = ((current - previous) / previous) * 100;
    return { value: Math.abs(Number(change.toFixed(1))), isPositive: change < 0 };
  };

  return (
    <main className="dashboard">
      <div className="dashboard__container">
        <section className="dashboard__hero">
          <h1 className="dashboard__title">HealthTrack</h1>
          <p className="dashboard__subtitle">
            Отслеживайте уровень глюкозы и вес для контроля вашего здоровья
          </p>
        </section>

        <section className="dashboard__stats">
          <StatCard
            title="Последняя глюкоза"
            value={lastGlucose ? `${lastGlucose.value}` : '—'}
            subtitle={lastGlucose ? 'ммоль/л' : 'Нет данных'}
            icon={
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            }
            trend={getGlucoseTrend()}
            delay={100}
            color={lastGlucose && lastGlucose.value > GLUCOSE_NORMAL_RANGE.warningMax ? 'danger' : 'success'}
          />
          <StatCard
            title="Текущий вес"
            value={lastWeight ? `${lastWeight.value}` : '—'}
            subtitle={lastWeight ? 'кг' : 'Нет данных'}
            icon={
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 3v18M3 12h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2"/>
              </svg>
            }
            trend={getWeightTrend()}
            delay={200}
            color="primary"
          />
          <StatCard
            title="Средняя глюкоза"
            value={glucoseStats.avg || '—'}
            subtitle={glucoseStats.avg ? 'ммоль/л' : 'Нет данных'}
            icon={
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 3v18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M7 16l4-4 4 4 5-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            }
            delay={300}
            color="warning"
          />
          <StatCard
            title="Средний вес"
            value={weightStats.avg || '—'}
            subtitle={weightStats.avg ? 'кг' : 'Нет данных'}
            icon={
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="2" y="7" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="2"/>
                <path d="M16 7V5a4 4 0 00-8 0v2" stroke="currentColor" strokeWidth="2"/>
              </svg>
            }
            delay={400}
            color="primary"
          />
        </section>

        <section className="dashboard__chart">
          <Chart
            data={combinedChartData}
            title="Динамика показателей"
            delay={500}
          />
        </section>

        <section className="dashboard__table">
          <DataTable
            glucoseEntries={data.glucose}
            weightEntries={data.weight}
            onAddGlucose={addGlucose}
            onAddWeight={addWeight}
            onDeleteGlucose={deleteGlucose}
            onDeleteWeight={deleteWeight}
            delay={600}
          />
        </section>

        <section className="dashboard__glycemic">
          <GlycemicTable />
        </section>
      </div>
    </main>
  );
};
