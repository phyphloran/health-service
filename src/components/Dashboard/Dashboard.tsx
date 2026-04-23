import { useHealthData } from '../../hooks';
import { prepareGlucoseChartData, prepareWeightChartData, calculateStats } from '../../utils';
import { GLUCOSE_NORMAL_RANGE } from '../../constants';
import { StatCard } from '../StatCard';
import { Chart } from '../Chart';
import { DataForm } from '../DataForm';
import { EntryList } from '../EntryList';
import './Dashboard.scss';

export const Dashboard = () => {
  const {
    data,
    addGlucose,
    addWeight,
    addGlycemic,
    deleteGlucose,
    deleteWeight,
    deleteGlycemic,
  } = useHealthData();

  const glucoseChartData = prepareGlucoseChartData(data.glucose);
  const weightChartData = prepareWeightChartData(data.weight);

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
          <h1 className="dashboard__title">Добро пожаловать в HealthTrack</h1>
          <p className="dashboard__subtitle">
            Отслеживайте уровень глюкозы, вес и гликемический индекс продуктов для контроля вашего здоровья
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
            title="Всего записей"
            value={data.glucose.length + data.weight.length + data.glycemic.length}
            subtitle="за все время"
            icon={
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <rect x="9" y="3" width="6" height="4" rx="1" stroke="currentColor" strokeWidth="2"/>
                <path d="M9 12h6M9 16h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            }
            delay={400}
            color="primary"
          />
        </section>

        <section className="dashboard__content">
          <div className="dashboard__main">
            <Chart
              data={glucoseChartData}
              title="Динамика глюкозы"
              color="#6366f1"
              gradientId="glucose-gradient"
              unit="ммоль/л"
              delay={500}
              normalRange={GLUCOSE_NORMAL_RANGE}
            />
            <Chart
              data={weightChartData}
              title="Динамика веса"
              color="#22d3ee"
              gradientId="weight-gradient"
              unit="кг"
              delay={600}
            />
          </div>
          
          <div className="dashboard__sidebar">
            <DataForm
              onAddGlucose={addGlucose}
              onAddWeight={addWeight}
              onAddGlycemic={addGlycemic}
              delay={700}
            />
            <EntryList
              glucoseEntries={data.glucose}
              weightEntries={data.weight}
              glycemicEntries={data.glycemic}
              onDeleteGlucose={deleteGlucose}
              onDeleteWeight={deleteWeight}
              onDeleteGlycemic={deleteGlycemic}
              delay={800}
            />
          </div>
        </section>
      </div>
    </main>
  );
};
