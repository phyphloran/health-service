import { useState } from 'react';
import type { GlucoseEntry, WeightEntry } from '../../types';
import { useAnimateOnMount } from '../../hooks';
import { formatDateRu, getTodayDate } from '../../utils';
import './DataTable.scss';

interface DataTableProps {
  glucoseEntries: GlucoseEntry[];
  weightEntries: WeightEntry[];
  onAddGlucose: (entry: Omit<GlucoseEntry, 'id'>) => void;
  onAddWeight: (entry: Omit<WeightEntry, 'id'>) => void;
  onDeleteGlucose: (id: string) => void;
  onDeleteWeight: (id: string) => void;
  delay?: number;
}

interface CombinedEntry {
  date: string;
  glucose?: number;
  glucoseId?: string;
  weight?: number;
  weightId?: string;
}

export const DataTable = ({
  glucoseEntries,
  weightEntries,
  onAddGlucose,
  onAddWeight,
  onDeleteGlucose,
  onDeleteWeight,
  delay = 0,
}: DataTableProps) => {
  const isVisible = useAnimateOnMount(delay);
  const [newDate, setNewDate] = useState(getTodayDate());
  const [newGlucose, setNewGlucose] = useState('');
  const [newWeight, setNewWeight] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const combinedData: CombinedEntry[] = (() => {
    const dateMap = new Map<string, CombinedEntry>();

    glucoseEntries.forEach(entry => {
      const existing = dateMap.get(entry.date) || { date: entry.date };
      existing.glucose = entry.value;
      existing.glucoseId = entry.id;
      dateMap.set(entry.date, existing);
    });

    weightEntries.forEach(entry => {
      const existing = dateMap.get(entry.date) || { date: entry.date };
      existing.weight = entry.value;
      existing.weightId = entry.id;
      dateMap.set(entry.date, existing);
    });

    return Array.from(dateMap.values()).sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  })();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDate || (!newGlucose && !newWeight)) return;

    setIsAdding(true);

    setTimeout(() => {
      if (newGlucose) {
        onAddGlucose({
          value: parseFloat(newGlucose),
          date: newDate,
          time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
          mealType: 'fasting',
        });
      }

      if (newWeight) {
        onAddWeight({
          value: parseFloat(newWeight),
          date: newDate,
        });
      }

      setNewGlucose('');
      setNewWeight('');
      setIsAdding(false);
    }, 300);
  };

  const handleDelete = (entry: CombinedEntry) => {
    if (entry.glucoseId) onDeleteGlucose(entry.glucoseId);
    if (entry.weightId) onDeleteWeight(entry.weightId);
  };

  return (
    <div className={`data-table ${isVisible ? 'data-table--visible' : ''}`}>
      <div className="data-table__header">
        <h3 className="data-table__title">Ввод данных</h3>
        <p className="data-table__subtitle">Добавьте или просмотрите ваши измерения</p>
      </div>

      <form onSubmit={handleSubmit} className="data-table__form">
        <div className="data-table__input-row">
          <div className="data-table__input-group">
            <label className="data-table__label">Дата</label>
            <input
              type="date"
              value={newDate}
              onChange={e => setNewDate(e.target.value)}
              className="data-table__input"
              required
            />
          </div>

          <div className="data-table__input-group">
            <label className="data-table__label">Глюкоза (ммоль/л)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="30"
              value={newGlucose}
              onChange={e => setNewGlucose(e.target.value)}
              className="data-table__input data-table__input--glucose"
              placeholder="5.5"
            />
          </div>

          <div className="data-table__input-group">
            <label className="data-table__label">Вес (кг)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="500"
              value={newWeight}
              onChange={e => setNewWeight(e.target.value)}
              className="data-table__input data-table__input--weight"
              placeholder="70.0"
            />
          </div>

          <button
            type="submit"
            className="data-table__btn"
            disabled={isAdding || (!newGlucose && !newWeight)}
            aria-label="Добавить запись"
          >
            {isAdding ? (
              <span className="data-table__spinner"></span>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        </div>
      </form>

      <div className="data-table__container">
        <table className="data-table__table">
          <thead>
            <tr>
              <th>Дата</th>
              <th className="data-table__th--glucose">Глюкоза (ммоль/л)</th>
              <th className="data-table__th--weight">Вес (кг)</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {combinedData.length === 0 ? (
              <tr className="data-table__empty-row">
                <td colSpan={4}>
                  <div className="data-table__empty">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <rect x="9" y="3" width="6" height="4" rx="1" stroke="currentColor" strokeWidth="2" />
                    </svg>
                    <span>Нет записей. Добавьте первую запись выше.</span>
                  </div>
                </td>
              </tr>
            ) : (
              combinedData.map((entry, index) => (
                <tr key={entry.date} className="data-table__row" style={{ animationDelay: `${index * 50}ms` }}>
                  <td className="data-table__date" data-label="Дата">
                    {formatDateRu(entry.date)}
                  </td>
                  <td className="data-table__value data-table__value--glucose" data-label="Глюкоза">
                    {entry.glucose !== undefined ? (
                      <span className="data-table__badge data-table__badge--glucose">{entry.glucose}</span>
                    ) : (
                      <span className="data-table__empty-value">—</span>
                    )}
                  </td>
                  <td className="data-table__value data-table__value--weight" data-label="Вес">
                    {entry.weight !== undefined ? (
                      <span className="data-table__badge data-table__badge--weight">{entry.weight}</span>
                    ) : (
                      <span className="data-table__empty-value">—</span>
                    )}
                  </td>
                  <td className="data-table__actions" data-label="Действие">
                    <button
                      type="button"
                      className="data-table__delete"
                      onClick={() => handleDelete(entry)}
                      title="Удалить запись"
                      aria-label={`Удалить запись за ${formatDateRu(entry.date)}`}
                    >
                      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
