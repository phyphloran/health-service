import { useState } from 'react';
import type { GlucoseEntry, WeightEntry, GlycemicEntry } from '../../types';
import { MEAL_TYPE_LABELS } from '../../constants';
import { formatFullDate, getGlucoseStatus, getGlucoseStatusColor, getGlycemicLevel } from '../../utils';
import { useAnimateOnMount } from '../../hooks';
import './EntryList.scss';

type EntryType = 'glucose' | 'weight' | 'glycemic';

interface EntryListProps {
  glucoseEntries: GlucoseEntry[];
  weightEntries: WeightEntry[];
  glycemicEntries: GlycemicEntry[];
  onDeleteGlucose: (id: string) => void;
  onDeleteWeight: (id: string) => void;
  onDeleteGlycemic: (id: string) => void;
  delay?: number;
}

export const EntryList = ({
  glucoseEntries,
  weightEntries,
  glycemicEntries,
  onDeleteGlucose,
  onDeleteWeight,
  onDeleteGlycemic,
  delay = 0,
}: EntryListProps) => {
  const isVisible = useAnimateOnMount(delay);
  const [activeTab, setActiveTab] = useState<EntryType>('glucose');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = (id: string, type: EntryType) => {
    setDeletingId(id);
    setTimeout(() => {
      if (type === 'glucose') onDeleteGlucose(id);
      if (type === 'weight') onDeleteWeight(id);
      if (type === 'glycemic') onDeleteGlycemic(id);
      setDeletingId(null);
    }, 300);
  };

  const tabs: { key: EntryType; label: string; count: number }[] = [
    { key: 'glucose', label: 'Глюкоза', count: glucoseEntries.length },
    { key: 'weight', label: 'Вес', count: weightEntries.length },
    { key: 'glycemic', label: 'ГИ', count: glycemicEntries.length },
  ];

  const renderGlucoseEntry = (entry: GlucoseEntry, index: number) => {
    const status = getGlucoseStatus(entry.value);
    const statusColor = getGlucoseStatusColor(status);
    
    return (
      <div
        key={entry.id}
        className={`entry-list__item ${deletingId === entry.id ? 'entry-list__item--deleting' : ''}`}
        style={{ animationDelay: `${index * 50}ms` }}
      >
        <div className="entry-list__item-indicator" style={{ backgroundColor: statusColor }} />
        <div className="entry-list__item-content">
          <div className="entry-list__item-main">
            <span className="entry-list__item-value" style={{ color: statusColor }}>
              {entry.value} <span className="entry-list__item-unit">ммоль/л</span>
            </span>
            <span className="entry-list__item-badge">{MEAL_TYPE_LABELS[entry.mealType]}</span>
          </div>
          <div className="entry-list__item-meta">
            <span>{formatFullDate(entry.date)}</span>
            <span>{entry.time}</span>
          </div>
          {entry.notes && <p className="entry-list__item-notes">{entry.notes}</p>}
        </div>
        <button
          className="entry-list__item-delete"
          onClick={() => handleDelete(entry.id, 'glucose')}
          aria-label="Удалить запись"
        >
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 6H5H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6H19Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
    );
  };

  const renderWeightEntry = (entry: WeightEntry, index: number) => {
    return (
      <div
        key={entry.id}
        className={`entry-list__item ${deletingId === entry.id ? 'entry-list__item--deleting' : ''}`}
        style={{ animationDelay: `${index * 50}ms` }}
      >
        <div className="entry-list__item-indicator entry-list__item-indicator--weight" />
        <div className="entry-list__item-content">
          <div className="entry-list__item-main">
            <span className="entry-list__item-value entry-list__item-value--weight">
              {entry.value} <span className="entry-list__item-unit">кг</span>
            </span>
          </div>
          <div className="entry-list__item-meta">
            <span>{formatFullDate(entry.date)}</span>
          </div>
          {entry.notes && <p className="entry-list__item-notes">{entry.notes}</p>}
        </div>
        <button
          className="entry-list__item-delete"
          onClick={() => handleDelete(entry.id, 'weight')}
          aria-label="Удалить запись"
        >
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 6H5H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6H19Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
    );
  };

  const renderGlycemicEntry = (entry: GlycemicEntry, index: number) => {
    const level = getGlycemicLevel(entry.glycemicIndex);
    
    return (
      <div
        key={entry.id}
        className={`entry-list__item ${deletingId === entry.id ? 'entry-list__item--deleting' : ''}`}
        style={{ animationDelay: `${index * 50}ms` }}
      >
        <div className="entry-list__item-indicator" style={{ backgroundColor: level.color }} />
        <div className="entry-list__item-content">
          <div className="entry-list__item-main">
            <span className="entry-list__item-value" style={{ color: level.color }}>
              {entry.foodName}
            </span>
            <span className="entry-list__item-badge" style={{ backgroundColor: `${level.color}20`, color: level.color }}>
              ГИ: {entry.glycemicIndex} ({level.label})
            </span>
          </div>
          <div className="entry-list__item-meta">
            <span>{entry.portion} г</span>
            <span>{formatFullDate(entry.date)}</span>
            <span>{entry.time}</span>
          </div>
        </div>
        <button
          className="entry-list__item-delete"
          onClick={() => handleDelete(entry.id, 'glycemic')}
          aria-label="Удалить запись"
        >
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 6H5H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6H19Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
    );
  };

  const getActiveEntries = () => {
    if (activeTab === 'glucose') return glucoseEntries;
    if (activeTab === 'weight') return weightEntries;
    return glycemicEntries;
  };

  return (
    <div className={`entry-list ${isVisible ? 'entry-list--visible' : ''}`}>
      <h3 className="entry-list__title">История записей</h3>
      
      <div className="entry-list__tabs">
        {tabs.map(tab => (
          <button
            key={tab.key}
            className={`entry-list__tab ${activeTab === tab.key ? 'entry-list__tab--active' : ''}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
            <span className="entry-list__tab-count">{tab.count}</span>
          </button>
        ))}
      </div>

      <div className="entry-list__content">
        {getActiveEntries().length === 0 ? (
          <div className="entry-list__empty">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 8V12M12 16H12.01M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Записей пока нет</span>
          </div>
        ) : (
          <div className="entry-list__items">
            {activeTab === 'glucose' && glucoseEntries.slice(0, 10).map(renderGlucoseEntry)}
            {activeTab === 'weight' && weightEntries.slice(0, 10).map(renderWeightEntry)}
            {activeTab === 'glycemic' && glycemicEntries.slice(0, 10).map(renderGlycemicEntry)}
          </div>
        )}
      </div>
    </div>
  );
};
