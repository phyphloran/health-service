import { useState } from 'react';
import type { GlucoseEntry, WeightEntry, GlycemicEntry } from '../../types';
import { MEAL_TYPE_LABELS } from '../../constants';
import { getTodayDate, getCurrentTime } from '../../utils';
import { useAnimateOnMount } from '../../hooks';
import './DataForm.scss';

type FormType = 'glucose' | 'weight' | 'glycemic';

interface DataFormProps {
  onAddGlucose: (entry: Omit<GlucoseEntry, 'id'>) => void;
  onAddWeight: (entry: Omit<WeightEntry, 'id'>) => void;
  onAddGlycemic: (entry: Omit<GlycemicEntry, 'id'>) => void;
  delay?: number;
}

export const DataForm = ({ onAddGlucose, onAddWeight, onAddGlycemic, delay = 0 }: DataFormProps) => {
  const isVisible = useAnimateOnMount(delay);
  const [activeForm, setActiveForm] = useState<FormType>('glucose');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Glucose form state
  const [glucoseValue, setGlucoseValue] = useState('');
  const [glucoseDate, setGlucoseDate] = useState(getTodayDate());
  const [glucoseTime, setGlucoseTime] = useState(getCurrentTime());
  const [mealType, setMealType] = useState<GlucoseEntry['mealType']>('fasting');
  const [glucoseNotes, setGlucoseNotes] = useState('');

  // Weight form state
  const [weightValue, setWeightValue] = useState('');
  const [weightDate, setWeightDate] = useState(getTodayDate());
  const [weightNotes, setWeightNotes] = useState('');

  // Glycemic form state
  const [foodName, setFoodName] = useState('');
  const [glycemicIndex, setGlycemicIndex] = useState('');
  const [portion, setPortion] = useState('');
  const [glycemicDate, setGlycemicDate] = useState(getTodayDate());
  const [glycemicTime, setGlycemicTime] = useState(getCurrentTime());

  const showSuccessAnimation = () => {
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2000);
  };

  const handleGlucoseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!glucoseValue) return;

    setIsSubmitting(true);
    setTimeout(() => {
      onAddGlucose({
        value: parseFloat(glucoseValue),
        date: glucoseDate,
        time: glucoseTime,
        mealType,
        notes: glucoseNotes || undefined,
      });
      setGlucoseValue('');
      setGlucoseNotes('');
      setIsSubmitting(false);
      showSuccessAnimation();
    }, 300);
  };

  const handleWeightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!weightValue) return;

    setIsSubmitting(true);
    setTimeout(() => {
      onAddWeight({
        value: parseFloat(weightValue),
        date: weightDate,
        notes: weightNotes || undefined,
      });
      setWeightValue('');
      setWeightNotes('');
      setIsSubmitting(false);
      showSuccessAnimation();
    }, 300);
  };

  const handleGlycemicSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodName || !glycemicIndex || !portion) return;

    setIsSubmitting(true);
    setTimeout(() => {
      onAddGlycemic({
        foodName,
        glycemicIndex: parseInt(glycemicIndex),
        portion: parseFloat(portion),
        date: glycemicDate,
        time: glycemicTime,
      });
      setFoodName('');
      setGlycemicIndex('');
      setPortion('');
      setIsSubmitting(false);
      showSuccessAnimation();
    }, 300);
  };

  const formTabs: { key: FormType; label: string }[] = [
    { key: 'glucose', label: 'Глюкоза' },
    { key: 'weight', label: 'Вес' },
    { key: 'glycemic', label: 'ГИ продуктов' },
  ];

  return (
    <div className={`data-form ${isVisible ? 'data-form--visible' : ''}`}>
      <div className="data-form__tabs">
        {formTabs.map(tab => (
          <button
            key={tab.key}
            className={`data-form__tab ${activeForm === tab.key ? 'data-form__tab--active' : ''}`}
            onClick={() => setActiveForm(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className={`data-form__content ${isSubmitting ? 'data-form__content--submitting' : ''}`}>
        {activeForm === 'glucose' && (
          <form onSubmit={handleGlucoseSubmit} className="data-form__form">
            <div className="data-form__group">
              <label className="data-form__label">Уровень глюкозы (ммоль/л)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="30"
                value={glucoseValue}
                onChange={(e) => setGlucoseValue(e.target.value)}
                className="data-form__input"
                placeholder="5.5"
                required
              />
            </div>
            
            <div className="data-form__row">
              <div className="data-form__group">
                <label className="data-form__label">Дата</label>
                <input
                  type="date"
                  value={glucoseDate}
                  onChange={(e) => setGlucoseDate(e.target.value)}
                  className="data-form__input"
                  required
                />
              </div>
              <div className="data-form__group">
                <label className="data-form__label">Время</label>
                <input
                  type="time"
                  value={glucoseTime}
                  onChange={(e) => setGlucoseTime(e.target.value)}
                  className="data-form__input"
                  required
                />
              </div>
            </div>

            <div className="data-form__group">
              <label className="data-form__label">Тип измерения</label>
              <div className="data-form__select-wrapper">
                <select
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value as GlucoseEntry['mealType'])}
                  className="data-form__select"
                >
                  {Object.entries(MEAL_TYPE_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="data-form__group">
              <label className="data-form__label">Заметки (необязательно)</label>
              <textarea
                value={glucoseNotes}
                onChange={(e) => setGlucoseNotes(e.target.value)}
                className="data-form__textarea"
                placeholder="Добавьте заметку..."
                rows={2}
              />
            </div>

            <button type="submit" className="data-form__submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <span className="data-form__spinner" />
              ) : (
                <>
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Добавить запись
                </>
              )}
            </button>
          </form>
        )}

        {activeForm === 'weight' && (
          <form onSubmit={handleWeightSubmit} className="data-form__form">
            <div className="data-form__group">
              <label className="data-form__label">Вес (кг)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="500"
                value={weightValue}
                onChange={(e) => setWeightValue(e.target.value)}
                className="data-form__input"
                placeholder="70.5"
                required
              />
            </div>

            <div className="data-form__group">
              <label className="data-form__label">Дата</label>
              <input
                type="date"
                value={weightDate}
                onChange={(e) => setWeightDate(e.target.value)}
                className="data-form__input"
                required
              />
            </div>

            <div className="data-form__group">
              <label className="data-form__label">Заметки (необязательно)</label>
              <textarea
                value={weightNotes}
                onChange={(e) => setWeightNotes(e.target.value)}
                className="data-form__textarea"
                placeholder="Добавьте заметку..."
                rows={2}
              />
            </div>

            <button type="submit" className="data-form__submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <span className="data-form__spinner" />
              ) : (
                <>
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Добавить запись
                </>
              )}
            </button>
          </form>
        )}

        {activeForm === 'glycemic' && (
          <form onSubmit={handleGlycemicSubmit} className="data-form__form">
            <div className="data-form__group">
              <label className="data-form__label">Название продукта</label>
              <input
                type="text"
                value={foodName}
                onChange={(e) => setFoodName(e.target.value)}
                className="data-form__input"
                placeholder="Яблоко"
                required
              />
            </div>

            <div className="data-form__row">
              <div className="data-form__group">
                <label className="data-form__label">Гликемический индекс</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={glycemicIndex}
                  onChange={(e) => setGlycemicIndex(e.target.value)}
                  className="data-form__input"
                  placeholder="35"
                  required
                />
              </div>
              <div className="data-form__group">
                <label className="data-form__label">Порция (г)</label>
                <input
                  type="number"
                  min="0"
                  value={portion}
                  onChange={(e) => setPortion(e.target.value)}
                  className="data-form__input"
                  placeholder="100"
                  required
                />
              </div>
            </div>

            <div className="data-form__row">
              <div className="data-form__group">
                <label className="data-form__label">Дата</label>
                <input
                  type="date"
                  value={glycemicDate}
                  onChange={(e) => setGlycemicDate(e.target.value)}
                  className="data-form__input"
                  required
                />
              </div>
              <div className="data-form__group">
                <label className="data-form__label">Время</label>
                <input
                  type="time"
                  value={glycemicTime}
                  onChange={(e) => setGlycemicTime(e.target.value)}
                  className="data-form__input"
                  required
                />
              </div>
            </div>

            <button type="submit" className="data-form__submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <span className="data-form__spinner" />
              ) : (
                <>
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Добавить запись
                </>
              )}
            </button>
          </form>
        )}
      </div>

      {success && (
        <div className="data-form__success">
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Запись добавлена
        </div>
      )}
    </div>
  );
};
